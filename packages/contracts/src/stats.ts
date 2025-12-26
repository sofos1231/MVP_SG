/**
 * SocialGym V15 Stats & Social Score Contracts
 * LOCKED - Lane D ownership
 * Source: 22_chunks_master.txt Chunks 16-17
 */

import { Grade } from './enums';

/**
 * Stats overview response (GET /v1/stats/me)
 */
export interface StatsOverviewResponse {
  xp: number;
  level: number;
  coins: number;
  gems: number;
  totalMissions: number;
  passedMissions: number;
  socialScore: number | null; // null if < 20 passed missions
  socialScoreGrade: Grade | null;
  premiumTiles?: Record<string, unknown>; // null for FREE users
}

/**
 * Social score response (GET /v1/social-score/me)
 */
export interface SocialScoreResponse {
  socialScore: number | null;
  grade: Grade | null;
  eligibilityProgress: {
    passedCount: number;
    required: number; // always 20
  };
  weeklyLeaderboard: {
    top50: LeaderboardEntry[];
    userRank: number | null;
    userScore: number | null;
    weekEndsAt: string; // ISO 8601 UTC
  };
  rewards: {
    rank1: RewardAmount;
    rank2: RewardAmount;
    rank3: RewardAmount;
  };
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string; // or email if username not available
  score: number;
}

export interface RewardAmount {
  coins: number;
  gems: number;
}

/**
 * Category deep insights response (GET /v1/insights/category/:code/deep)
 */
export interface CategoryDeepInsightsResponse {
  categoryCode: string;
  categoryGrade: Grade | null;
  completionStats: {
    passed: number;
    total: number;
  };
  patterns: PatternInsight[];
  temporalTrends: TrendInsight[];
  topMessages: MessageHighlight[];
  bottomMessages: MessageHighlight[];
}

export interface PatternInsight {
  patternCode: string;
  family: string; // PatternFamily as string
  severityTier: string;
  polarity: 'POS' | 'NEG' | 'NEUTRAL';
  evidenceRefs: Array<{
    messageId?: string;
    hookId?: string;
  }>;
  copyText: string;
}

export interface TrendInsight {
  trendType: string;
  direction: 'UP' | 'DOWN' | 'STABLE';
  windowDesc: string;
  copyText: string;
}

export interface MessageHighlight {
  messageIdx: number;
  text: string;
  categoryCode: string;
  grade?: Grade;
  whySelected: string;
}

/**
 * Message analyzer response (POST /v1/analyzer/message)
 */
export interface MessageAnalyzerResponse {
  messages: AnalyzedMessage[];
}

export interface AnalyzedMessage {
  messageId: string;
  text: string;
  grade: Grade;
  triggers: TriggerInfo[];
  improvementPrompts: string[];
}

export interface TriggerInfo {
  type: 'HOOK' | 'MOOD' | 'GATE';
  id: string;
  polarity: 'POS' | 'NEG' | 'NEUTRAL';
}

/**
 * Reason codes for "not ready" states
 */
export enum StatsReasonCode {
  MISSING_MISSION_OUTCOME_DATA = 'MISSING_MISSION_OUTCOME_DATA',
  CATEGORY_NOT_COMPLETED = 'CATEGORY_NOT_COMPLETED',
  INSUFFICIENT_PASSED_MISSIONS = 'INSUFFICIENT_PASSED_MISSIONS',
  PREMIUM_REQUIRED = 'PREMIUM_REQUIRED',
  SESSION_NOT_ENDED = 'SESSION_NOT_ENDED',
  NO_TRANSCRIPT_DATA = 'NO_TRANSCRIPT_DATA',
}
