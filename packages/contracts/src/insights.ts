/**
 * SocialGym V15 Insights & Prompt Surfaces Contracts
 * LOCKED - Lane D ownership
 * Source: SocialGym_Insight_Architecture_Spec_V5_RevenueCat_V15.md
 */

import { PromptSurface, InsightType, PatternFamily } from './enums';

/**
 * Evidence references - MANDATORY for all insights
 * Any insight without valid evidenceRefs MUST be dropped server-side
 */
export interface EvidenceRef {
  messageId?: string;
  messageIdx?: number;
  hookId?: string;
  gateId?: string; // INTERNAL ONLY - never exposed to user
  moodEventId?: string;
  trendWindow?: string; // e.g., "last_20_sessions"
}

/**
 * Prompt card render model (server-selected, LLM only rewrites copy)
 */
export interface PromptCard {
  promptId: string;
  surface: PromptSurface;
  slotCode: string; // e.g., "MISSION_END_SUMMARY", "STATS_PATTERN_1"
  tone: 'POS' | 'NEG' | 'NEUTRAL';
  insightType: InsightType;
  copyText: string; // server-selected template or LLM-rewritten copy
  evidenceRefs: EvidenceRef[]; // REQUIRED - if empty, card is dropped
  whyShown: string; // provenance: "hookId:abc" | "patternCode:xyz" | "grade:low"
  badge?: string;
  bgVariant?: string;
  cta?: {
    label: string;
    action: string; // e.g., "VIEW_CATEGORY_INSIGHTS", "UPGRADE_PREMIUM"
  };
}

export { PromptCard as RenderCard }; // Alias for backward compatibility

/**
 * Render model returned by prompt surfaces engine
 */
export interface PromptSurfaceRenderModel {
  surface: PromptSurface;
  promptCards: PromptCard[];
  budgetsApplied: {
    total: number;
    byType: Partial<Record<InsightType, number>>;
  };
  entitlementTier: 'FREE' | 'PREMIUM';
  locale?: string;
}

export { PromptSurfaceRenderModel as RenderModel }; // Alias for backward compatibility

/**
 * Pattern signal (server-computed, deterministic)
 */
export interface PatternSignal {
  patternCode: string;
  family: PatternFamily;
  severityTier: 'LOW' | 'MEDIUM' | 'HIGH';
  polarity: 'POS' | 'NEG' | 'NEUTRAL';
  evidenceRefs: EvidenceRef[];
  strength: number; // for deterministic ordering
}

/**
 * Hook trigger (from Lane C or stubbed)
 */
export interface HookTrigger {
  hookId: string;
  polarity: 'POS' | 'NEG';
  strength: number;
  messageIdx: number;
}

/**
 * Gate evaluation result (from Lane C/B or stubbed)
 */
export interface GateEvaluation {
  gateId: string; // INTERNAL ONLY
  passed: boolean;
  progress: number; // 0..1
  nearMiss?: boolean; // for hint generation
}

/**
 * Mood delta event (from Lane C or stubbed)
 */
export interface MoodDelta {
  eventId: string;
  messageIdx: number;
  delta: number; // -1..+1
  moodAfter: number; // 0..100
}

/**
 * Temporal trend (Lane D computes)
 */
export interface TemporalTrend {
  trendType: string; // e.g., "GRADE_IMPROVING", "SESSIONS_PER_WEEK_UP"
  direction: 'UP' | 'DOWN' | 'STABLE';
  windowDesc: string; // e.g., "last_20_sessions"
  evidenceRefs: EvidenceRef[];
}
