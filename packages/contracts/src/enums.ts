/**
 * SocialGym V15 Canonical Enums
 * LOCKED - DO NOT RENAME
 * Source: 22_chunks_master.txt + SocialGym specs
 */

/**
 * Game modes (EXACTLY 3)
 * PRACTICE_HUB: Main progression mode with rewards
 * FREEPLAY: NO_REWARDS practice mode
 * TINDER_SWIPE: NO_REWARDS swipe mode
 */
export enum GameMode {
  PRACTICE_HUB = 'PRACTICE_HUB',
  FREEPLAY = 'FREEPLAY',
  TINDER_SWIPE = 'TINDER_SWIPE',
}

/**
 * Prompt surfaces (EXACTLY 3)
 * MICRO_IN_MISSION: In-mission instant feedback
 * MISSION_END: Post-mission summary prompts
 * STATS_PAGE: Stats screen insights (includes Category Deep Insights view)
 */
export enum PromptSurface {
  MICRO_IN_MISSION = 'MICRO_IN_MISSION',
  MISSION_END = 'MISSION_END',
  STATS_PAGE = 'STATS_PAGE',
}

/**
 * Mission/Message grade tiers
 */
export enum Grade {
  S_PLUS = 'S_PLUS',
  S = 'S',
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
  F = 'F',
}

/**
 * Mission difficulty levels
 */
export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  ELITE = 'ELITE',
}

/**
 * Entitlement states (RevenueCat authoritative)
 * FREE: Default state, has quotas
 * PREMIUM: Active subscription, unlimited access
 */
export enum EntitlementState {
  FREE = 'FREE',
  PREMIUM = 'PREMIUM',
}

/**
 * Insight entity families
 */
export enum InsightType {
  SUMMARY = 'SUMMARY',
  HOOK = 'HOOK',
  GATE = 'GATE',
  GATE_SET = 'GATE_SET',
  GATE_HINT = 'GATE_HINT',
  PATTERN = 'PATTERN',
  TEMPORAL_TREND = 'TEMPORAL_TREND',
  MESSAGE_PICK = 'MESSAGE_PICK',
}

/**
 * Pattern families
 */
export enum PatternFamily {
  MOMENTUM_KILLER = 'MOMENTUM_KILLER',
  ATTRACTION_LEAK = 'ATTRACTION_LEAK',
  STRENGTH_PATTERN = 'STRENGTH_PATTERN',
  RECOVERY_ABILITY = 'RECOVERY_ABILITY',
}
