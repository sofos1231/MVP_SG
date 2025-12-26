/**
 * SocialGym V15 - Mission End Service
 * Lane D: Mission End Summary (READ-ONLY builder)
 *
 * CRITICAL:
 * - DO NOT implement session end mutation (Lane B owns that)
 * - Only read endpoint for retrieving mission end summary
 * - Enforce prompt mix policy: SUMMARY + reinforcement + improvement + PATTERN + GATE_HINT on fail
 * - NEVER reveal gate names/codes
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { PromptSurface, InsightType, StatsReasonCode } from '@socialgym/contracts';
import { PromptSurfacesService } from '../prompt-surfaces/prompt-surfaces.service';
import { PromptCandidate } from '../prompt-surfaces/prompt-surfaces.types';

export interface MissionEndSummaryResponse {
  sessionId: string;
  status: string;
  missionOutcome?: 'PASSED' | 'FAILED' | 'ABORTED';
  missionGrade?: string;
  missionScore?: number;
  insights: {
    surface: PromptSurface;
    promptCards: Array<{
      promptId: string;
      insightType: InsightType;
      tone: string;
      copyText: string;
      evidenceRefs: any[];
      whyShown: string;
    }>;
  };
  topMessage?: {
    messageIdx: number;
    text: string;
    grade: string;
    whyPicked: string;
  };
  bottomMessage?: {
    messageIdx: number;
    text: string;
    grade: string;
    whyPicked: string;
  };
  reasonCodes?: StatsReasonCode[];
}

@Injectable()
export class MissionEndService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly promptSurfaces: PromptSurfacesService,
  ) {}

  /**
   * GET /v1/mission-end/:sessionId
   * Returns mission end summary (read-only)
   */
  async getMissionEndSummary(
    sessionId: string,
    userId: string,
    isPremium: boolean,
  ): Promise<MissionEndSummaryResponse> {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
      include: {
        turns: {
          orderBy: { turnIndex: 'asc' },
        },
      },
    });

    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }

    if (session.userId !== userId) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }

    // Check if session is completed
    if (session.status !== 'completed') {
      return {
        sessionId,
        status: session.status,
        reasonCodes: [StatsReasonCode.SESSION_NOT_ENDED],
        insights: {
          surface: PromptSurface.MISSION_END,
          promptCards: [],
        },
      };
    }

    // DEPENDENCY: Session.missionOutcome + missionNumericScore fields missing (Lane B)
    // For now, we can only use existing session data
    const turns = session.turns;

    // Find top/bottom message (simple heuristic using existing grade/score)
    const topMessage = this.findTopMessage(turns);
    const bottomMessage = this.findBottomMessage(turns);

    // Generate MISSION_END insights (stub candidates for now)
    const candidates: PromptCandidate[] = this.generateMissionEndCandidates();
    const insights = await this.promptSurfaces.renderSurface(
      PromptSurface.MISSION_END,
      candidates,
      isPremium,
    );

    return {
      sessionId,
      status: session.status,
      insights: {
        surface: insights.surface,
        promptCards: insights.promptCards.map((card) => ({
          promptId: card.promptId,
          insightType: card.insightType,
          tone: card.tone,
          copyText: card.copyText,
          evidenceRefs: card.evidenceRefs,
          whyShown: card.whyShown,
        })),
      },
      topMessage,
      bottomMessage,
      reasonCodes: [StatsReasonCode.MISSING_MISSION_OUTCOME_DATA], // Lane B dependency
    };
  }

  private findTopMessage(turns: any[]) {
    if (turns.length === 0) return undefined;

    // Simple heuristic: highest grade/score
    const scoredTurns = turns.filter((t) => t.grade && t.score !== null);
    if (scoredTurns.length === 0) return undefined;

    const top = scoredTurns.reduce((best, turn) =>
      (turn.score || 0) > (best.score || 0) ? turn : best,
    );

    return {
      messageIdx: top.turnIndex,
      text: top.userMessage,
      grade: top.grade || 'UNKNOWN',
      whyPicked: 'Highest score in mission',
    };
  }

  private findBottomMessage(turns: any[]) {
    if (turns.length === 0) return undefined;

    const scoredTurns = turns.filter((t) => t.grade && t.score !== null);
    if (scoredTurns.length === 0) return undefined;

    const bottom = scoredTurns.reduce((worst, turn) =>
      (turn.score || 0) < (worst.score || 0) ? turn : worst,
    );

    return {
      messageIdx: bottom.turnIndex,
      text: bottom.userMessage,
      grade: bottom.grade || 'UNKNOWN',
      whyPicked: 'Lowest score in mission',
    };
  }

  private generateMissionEndCandidates(): PromptCandidate[] {
    // STUB: In production, this would:
    // 1. Query hooks/gates/patterns from Lane C
    // 2. Build SUMMARY + reinforcement + improvement + PATTERN + GATE_HINT cards
    // For now, return minimal candidates to demonstrate structure

    const candidates: PromptCandidate[] = [];

    // SUMMARY card (always included)
    candidates.push({
      promptId: 'mission_summary_1',
      surface: PromptSurface.MISSION_END,
      slotCode: 'SUMMARY',
      tone: 'NEUTRAL',
      insightType: InsightType.HOOK, // arbitrary for now
      copyText: 'Mission completed. Awaiting detailed outcome data from Lane B.',
      evidenceRefs: [{ trendWindow: 'mission_end' }],
      whyShown: 'SUMMARY_REQUIRED',
      strength: 100,
      relevanceScore: 100,
    });

    return candidates;
  }
}
