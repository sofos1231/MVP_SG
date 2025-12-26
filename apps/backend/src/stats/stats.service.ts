/**
 * SocialGym V15 - Stats Service
 * Lane D: Stats Home + Overview
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { StatsOverviewResponse } from '@socialgym/contracts';
import { Grade, PromptSurface } from '@socialgym/contracts';
import { PromptSurfacesService } from '../prompt-surfaces/prompt-surfaces.service';
import { PromptCandidate } from '../prompt-surfaces/prompt-surfaces.types';

@Injectable()
export class StatsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly promptSurfaces: PromptSurfacesService,
  ) {}

  /**
   * GET /v1/stats/me
   * Returns user stats overview + STATS_PAGE insights
   */
  async getStatsOverview(userId: string, isPremium: boolean): Promise<StatsOverviewResponse> {
    const stats = await this.prisma.userStats.findUnique({
      where: { userId },
    });

    if (!stats) {
      // Initialize stats if missing (defensive)
      const newStats = await this.prisma.userStats.create({
        data: {
          userId,
          totalMissions: 0,
          passedMissions: 0,
          totalXp: 0,
          level: 1,
          coins: 0,
          gems: 0,
        },
      });

      return {
        xp: newStats.totalXp,
        level: newStats.level,
        coins: newStats.coins,
        gems: newStats.gems,
        totalMissions: newStats.totalMissions,
        passedMissions: newStats.passedMissions,
        socialScore: null,
        socialScoreGrade: null,
        premiumTiles: isPremium ? {} : undefined,
      };
    }

    // Compute social score (20 passed missions eligibility)
    const { socialScore, socialScoreGrade } = await this.computeSocialScore(userId);

    return {
      xp: stats.totalXp,
      level: stats.level,
      coins: stats.coins,
      gems: stats.gems,
      totalMissions: stats.totalMissions,
      passedMissions: stats.passedMissions,
      socialScore,
      socialScoreGrade,
      premiumTiles: isPremium ? {} : undefined,
    };
  }

  /**
   * Compute social score from last 20 PASSED missions
   * DEPENDENCY: requires Session.missionOutcome + missionNumericScore persistence (Lane B)
   */
  private async computeSocialScore(
    userId: string,
  ): Promise<{ socialScore: number | null; socialScoreGrade: Grade | null }> {
    // CRITICAL: This requires Lane B to add missionOutcome + missionNumericScore fields
    // For now, check if we have enough passed missions from UserStats
    const stats = await this.prisma.userStats.findUnique({
      where: { userId },
    });

    if (!stats || stats.passedMissions < 20) {
      return { socialScore: null, socialScoreGrade: null };
    }

    // DEPENDENCY REQUEST: Need Session.missionOutcome ENUM ('PASSED', 'FAILED', 'ABORTED')
    // DEPENDENCY REQUEST: Need Session.missionNumericScore FLOAT (0-100)
    // Until Lane B adds these fields, we return null with reason code
    // For now, we can't compute without mission-level scores
    return { socialScore: null, socialScoreGrade: null };
  }

  /**
   * Generate stub STATS_PAGE insights
   * In production, this would query hooks/patterns/trends from Lane C data
   */
  async getStatsPageInsights(_userId: string, isPremium: boolean) {
    // STUB: In production, this would:
    // 1. Query last N sessions
    // 2. Extract hook triggers, pattern signals, trends
    // 3. Build PromptCandidate[] from detected insights
    // For now, return empty candidates (graceful degradation)
    const candidates: PromptCandidate[] = [];

    return this.promptSurfaces.renderSurface(
      PromptSurface.STATS_PAGE,
      candidates,
      isPremium,
    );
  }
}
