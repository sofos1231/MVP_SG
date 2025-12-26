/**
 * SocialGym V15 - Social Score Service
 * Lane D: Social Score + Weekly Leaderboard (READ-ONLY)
 *
 * CRITICAL: NO reward writes in Lane D
 * Social score computation depends on Lane B adding:
 * - Session.missionOutcome ENUM ('PASSED', 'FAILED', 'ABORTED')
 * - Session.missionNumericScore FLOAT (0-100)
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { SocialScoreResponse, LeaderboardEntry, StatsReasonCode } from '@socialgym/contracts';

@Injectable()
export class SocialScoreService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * GET /v1/social-score/me
   * Returns social score + weekly leaderboard
   */
  async getSocialScore(userId: string): Promise<SocialScoreResponse> {
    const stats = await this.prisma.userStats.findUnique({
      where: { userId },
    });

    if (!stats) {
      // No stats record yet
      return this.getEmptyResponse();
    }

    const passedCount = stats.passedMissions;
    const eligible = passedCount >= 20;

    // DEPENDENCY: Need Session.missionOutcome + missionNumericScore to compute actual score
    // Until Lane B adds these fields, return null with reason code
    if (!eligible) {
      return {
        socialScore: null,
        grade: null,
        eligibilityProgress: {
          passedCount,
          required: 20,
        },
        weeklyLeaderboard: {
          top50: [],
          userRank: null,
          userScore: null,
          weekEndsAt: this.getWeekEndTime(),
        },
        rewards: {
          rank1: { coins: 1000, gems: 50 },
          rank2: { coins: 500, gems: 25 },
          rank3: { coins: 250, gems: 10 },
        },
      };
    }

    // DEPENDENCY REQUEST: Need to query last 20 PASSED sessions with missionNumericScore
    // For now, return null + reason code indicating missing data
    return {
      socialScore: null,
      grade: null,
      eligibilityProgress: {
        passedCount,
        required: 20,
      },
      weeklyLeaderboard: {
        top50: [],
        userRank: null,
        userScore: null,
        weekEndsAt: this.getWeekEndTime(),
      },
      rewards: {
        rank1: { coins: 1000, gems: 50 },
        rank2: { coins: 500, gems: 25 },
        rank3: { coins: 250, gems: 10 },
      },
    };
  }

  /**
   * GET /v1/leaderboard/weekly
   * Returns weekly leaderboard (top 50)
   */
  async getWeeklyLeaderboard(): Promise<{
    top50: LeaderboardEntry[];
    userRank: number | null;
    userScore: number | null;
    weekEndsAt: string;
    reasonCodes?: StatsReasonCode[];
  }> {
    // DEPENDENCY: Need weekly leaderboard table with snapshots
    // Until Lane B/C provides mission scores, leaderboard is empty
    return {
      top50: [],
      userRank: null,
      userScore: null,
      weekEndsAt: this.getWeekEndTime(),
      reasonCodes: [StatsReasonCode.MISSING_MISSION_OUTCOME_DATA],
    };
  }

  // DEPENDENCY REQUEST (Lane B):
  // Future method for computing social score from last 20 PASSED missions:
  // - async computeSocialScoreValue(userId: string): Promise<number | null>
  //   Query: SELECT missionNumericScore FROM sessions
  //          WHERE userId = ? AND missionOutcome = 'PASSED'
  //          ORDER BY endedAt DESC LIMIT 20
  //   Logic: MEAN(missionNumericScore) -> clamp to 0-100
  // - gradeFromScore(score: number): Grade
  //   Mapping: 90+ = S_PLUS, 80+ = S, 70+ = A, 60+ = B, 50+ = C, 40+ = D, else F

  private getWeekEndTime(): string {
    // Weekly tournament resets every 7 days (Sunday midnight UTC)
    const now = new Date();
    const dayOfWeek = now.getUTCDay();
    const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
    const nextSunday = new Date(now);
    nextSunday.setUTCDate(now.getUTCDate() + daysUntilSunday);
    nextSunday.setUTCHours(0, 0, 0, 0);
    return nextSunday.toISOString();
  }

  private getEmptyResponse(): SocialScoreResponse {
    return {
      socialScore: null,
      grade: null,
      eligibilityProgress: {
        passedCount: 0,
        required: 20,
      },
      weeklyLeaderboard: {
        top50: [],
        userRank: null,
        userScore: null,
        weekEndsAt: this.getWeekEndTime(),
      },
      rewards: {
        rank1: { coins: 1000, gems: 50 },
        rank2: { coins: 500, gems: 25 },
        rank3: { coins: 250, gems: 10 },
      },
    };
  }
}
