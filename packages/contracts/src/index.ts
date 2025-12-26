/**
 * SocialGym V15 Contracts Package
 * Canonical types, enums, and API contracts
 * LOCKED - Changes require spec update
 */

// Enums
export * from './enums';

// Error codes
export * from './error-codes';

// API envelopes
export * from './envelopes';

// Lane D: Insights & Stats contracts (export all types)
export * from './insights';
export * from './stats';

// Re-export key types explicitly for clarity
export type {
  EvidenceRef,
  PromptCard,
  PromptSurfaceRenderModel as RenderModel,
  PatternSignal,
  HookTrigger,
  GateEvaluation,
  MoodDelta,
  TemporalTrend,
} from './insights';

export type {
  StatsOverviewResponse,
  SocialScoreResponse,
  LeaderboardEntry,
  RewardAmount,
  CategoryDeepInsightsResponse,
  PatternInsight,
  TrendInsight,
  MessageHighlight,
  MessageAnalyzerResponse,
  AnalyzedMessage,
  TriggerInfo,
} from './stats';

export { StatsReasonCode } from './stats';
