/**
 * SocialGym V15 - Prompt Surfaces Types
 * Lane D: Prompt surfaces engine internal types
 */

import { PromptSurface, InsightType } from '@socialgym/contracts';
import { EvidenceRef, PromptCard } from '@socialgym/contracts';

/**
 * Candidate prompt before selection
 */
export interface PromptCandidate {
  promptId: string;
  surface: PromptSurface;
  slotCode: string;
  tone: 'POS' | 'NEG' | 'NEUTRAL';
  insightType: InsightType;
  copyText: string;
  evidenceRefs: EvidenceRef[];
  whyShown: string;
  strength: number; // for ordering (0-100)
  relevanceScore: number; // for ordering (0-100)
  badge?: string;
  bgVariant?: string;
  cta?: {
    label: string;
    action: string;
  };
}

/**
 * Budget configuration per surface
 */
export interface SurfaceBudget {
  surface: PromptSurface;
  maxCards: number;
  /** Max cards per insight type */
  perType?: Partial<Record<InsightType, number>>;
  /** Entitlement affects budgets */
  isPremium: boolean;
}

/**
 * Selection context (inputs for deterministic selection)
 */
export interface SelectionContext {
  surface: PromptSurface;
  candidates: PromptCandidate[];
  budget: SurfaceBudget;
  /** Already shown promptIds (to avoid repeats in same render) */
  excludeIds?: string[];
}

/**
 * Selection result
 */
export interface SelectionResult {
  selected: PromptCard[];
  rejected: {
    promptId: string;
    reason: 'NO_EVIDENCE' | 'BUDGET_EXCEEDED' | 'DUPLICATE' | 'LOW_PRIORITY';
  }[];
  meta: {
    totalCandidates: number;
    totalSelected: number;
    budgetUsed: number;
    budgetLimit: number;
  };
}
