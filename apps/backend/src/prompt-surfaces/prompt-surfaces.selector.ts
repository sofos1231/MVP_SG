/**
 * SocialGym V15 - Prompt Surfaces Selector
 * Lane D: PURE deterministic selection logic (unit-testable)
 *
 * RULES:
 * - Drop any card with empty evidenceRefs[]
 * - No repeats of promptId within same render
 * - Ordering: highest strength/most recent relevance; tiebreaker promptId lexical
 * - Budget enforcement per surface
 */

import { PromptSurface, InsightType } from '@socialgym/contracts';
import { PromptCard } from '@socialgym/contracts';
import { PromptCandidate, SelectionContext, SelectionResult, SurfaceBudget } from './prompt-surfaces.types';

export class PromptSurfacesSelector {
  /**
   * PURE function: select prompts deterministically
   */
  select(ctx: SelectionContext): SelectionResult {
    const selected: PromptCard[] = [];
    const rejected: SelectionResult['rejected'] = [];
    const usedIds = new Set<string>(ctx.excludeIds || []);
    const typeCount: Partial<Record<InsightType, number>> = {};

    // Step 1: Filter out cards with no evidence (CRITICAL)
    const withEvidence = ctx.candidates.filter((c) => {
      if (!c.evidenceRefs || c.evidenceRefs.length === 0) {
        rejected.push({ promptId: c.promptId, reason: 'NO_EVIDENCE' });
        return false;
      }
      return true;
    });

    // Step 2: Sort deterministically (high strength/relevance first, then lexical promptId)
    const sorted = withEvidence.sort((a, b) => {
      // Primary: strength desc
      if (a.strength !== b.strength) {
        return b.strength - a.strength;
      }
      // Secondary: relevance desc
      if (a.relevanceScore !== b.relevanceScore) {
        return b.relevanceScore - a.relevanceScore;
      }
      // Tiebreaker: promptId lexical
      return a.promptId.localeCompare(b.promptId);
    });

    // Step 3: Select up to budget, enforcing no-repeats + per-type limits
    for (const candidate of sorted) {
      // Check if budget exhausted
      if (selected.length >= ctx.budget.maxCards) {
        rejected.push({ promptId: candidate.promptId, reason: 'BUDGET_EXCEEDED' });
        continue;
      }

      // Check duplicate
      if (usedIds.has(candidate.promptId)) {
        rejected.push({ promptId: candidate.promptId, reason: 'DUPLICATE' });
        continue;
      }

      // Check per-type limit
      const currentTypeCount = typeCount[candidate.insightType] || 0;
      const typeLimit = ctx.budget.perType?.[candidate.insightType];
      if (typeLimit !== undefined && currentTypeCount >= typeLimit) {
        rejected.push({ promptId: candidate.promptId, reason: 'BUDGET_EXCEEDED' });
        continue;
      }

      // Accept card
      selected.push(this.toPromptCard(candidate));
      usedIds.add(candidate.promptId);
      typeCount[candidate.insightType] = currentTypeCount + 1;
    }

    // Step 4: Remaining candidates rejected as low priority
    const rejectedIds = new Set(rejected.map((r) => r.promptId));
    for (const candidate of sorted) {
      if (!usedIds.has(candidate.promptId) && !rejectedIds.has(candidate.promptId)) {
        rejected.push({ promptId: candidate.promptId, reason: 'LOW_PRIORITY' });
      }
    }

    return {
      selected,
      rejected,
      meta: {
        totalCandidates: ctx.candidates.length,
        totalSelected: selected.length,
        budgetUsed: selected.length,
        budgetLimit: ctx.budget.maxCards,
      },
    };
  }

  /**
   * Get default budget for a surface
   */
  getDefaultBudget(surface: PromptSurface, isPremium: boolean): SurfaceBudget {
    switch (surface) {
      case PromptSurface.MICRO_IN_MISSION:
        return {
          surface,
          maxCards: 1, // 0-1 cards per user message (rare events only)
          isPremium,
        };

      case PromptSurface.MISSION_END:
        return {
          surface,
          maxCards: 6, // Header, Score, Top+Bottom, Gate, Mood, Tips
          isPremium,
          perType: {
            HOOK: 2,
            PATTERN: 2,
            GATE: 1, // Only on fail/near-miss
          },
        };

      case PromptSurface.STATS_PAGE:
        return {
          surface,
          maxCards: isPremium ? 10 : 4, // Premium sees more
          isPremium,
          perType: isPremium
            ? {
                PATTERN: 4,
                TEMPORAL_TREND: 3,
                HOOK: 2,
                MESSAGE_PICK: 1,
              }
            : {
                PATTERN: 2,
                TEMPORAL_TREND: 1,
                HOOK: 1,
              },
        };

      default:
        return {
          surface,
          maxCards: 0,
          isPremium,
        };
    }
  }

  private toPromptCard(candidate: PromptCandidate): PromptCard {
    return {
      promptId: candidate.promptId,
      surface: candidate.surface,
      slotCode: candidate.slotCode,
      tone: candidate.tone,
      insightType: candidate.insightType,
      copyText: candidate.copyText,
      evidenceRefs: candidate.evidenceRefs,
      whyShown: candidate.whyShown,
      badge: candidate.badge,
      bgVariant: candidate.bgVariant,
      cta: candidate.cta,
    };
  }
}
