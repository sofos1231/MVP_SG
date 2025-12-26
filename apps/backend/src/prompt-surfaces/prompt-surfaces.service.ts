/**
 * SocialGym V15 - Prompt Surfaces Service
 * Lane D: Prompt surface selection and rendering
 */

import { Injectable } from '@nestjs/common';
import { PromptSurface, RenderModel, InsightType } from '@socialgym/contracts';
import { PromptSurfacesSelector } from './prompt-surfaces.selector';
import { PromptCandidate, SelectionContext } from './prompt-surfaces.types';

@Injectable()
export class PromptSurfacesService {
  private readonly selector = new PromptSurfacesSelector();

  /**
   * Render prompts for a surface
   * @param surface Target surface
   * @param candidates Available prompt candidates (from mission/stats context)
   * @param isPremium User's entitlement tier
   * @param excludeIds Already shown promptIds (optional)
   */
  async renderSurface(
    surface: PromptSurface,
    candidates: PromptCandidate[],
    isPremium: boolean,
    excludeIds?: string[],
  ): Promise<RenderModel> {
    const budget = this.selector.getDefaultBudget(surface, isPremium);

    const context: SelectionContext = {
      surface,
      candidates,
      budget,
      excludeIds,
    };

    const result = this.selector.select(context);

    return {
      surface,
      promptCards: result.selected,
      budgetsApplied: {
        total: result.meta.totalSelected,
        byType: this.countByType(result.selected),
      },
      entitlementTier: isPremium ? 'PREMIUM' : 'FREE',
    };
  }

  /**
   * Generate paywall CTA card for premium-only surfaces
   */
  getPaywallCard(surface: PromptSurface, reason: string): RenderModel {
    return {
      surface,
      promptCards: [
        {
          promptId: `paywall_${surface}`,
          surface,
          slotCode: 'PAYWALL',
          tone: 'NEUTRAL',
          insightType: InsightType.HOOK, // arbitrary
          copyText: `Upgrade to Premium to unlock ${reason}`,
          evidenceRefs: [{ trendWindow: 'paywall' }], // dummy evidence
          whyShown: 'PREMIUM_REQUIRED',
          cta: {
            label: 'Upgrade to Premium',
            action: 'UPGRADE_PREMIUM',
          },
        },
      ],
      budgetsApplied: {
        total: 1,
        byType: { [InsightType.HOOK]: 1 },
      },
      entitlementTier: 'FREE',
    };
  }

  private countByType(cards: Array<{ insightType: InsightType }>): Partial<Record<InsightType, number>> {
    const counts: Partial<Record<InsightType, number>> = {};
    for (const card of cards) {
      counts[card.insightType] = (counts[card.insightType] || 0) + 1;
    }
    return counts;
  }
}
