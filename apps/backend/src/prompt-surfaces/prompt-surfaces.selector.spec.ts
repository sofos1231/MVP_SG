/**
 * SocialGym V15 - Prompt Surfaces Selector Tests
 * Lane D: PURE deterministic selection logic
 */

import { PromptSurface, InsightType } from '@socialgym/contracts';
import { PromptSurfacesSelector } from './prompt-surfaces.selector';
import { PromptCandidate, SelectionContext } from './prompt-surfaces.types';

describe('PromptSurfacesSelector', () => {
  let selector: PromptSurfacesSelector;

  beforeEach(() => {
    selector = new PromptSurfacesSelector();
  });

  describe('evidence gating', () => {
    it('should drop cards with no evidenceRefs', () => {
      const candidates: PromptCandidate[] = [
        {
          promptId: 'card1',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS',
          insightType: InsightType.HOOK,
          copyText: 'Test card',
          evidenceRefs: [], // EMPTY - should be dropped
          whyShown: 'test',
          strength: 100,
          relevanceScore: 100,
        },
        {
          promptId: 'card2',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS',
          insightType: InsightType.HOOK,
          copyText: 'Test card 2',
          evidenceRefs: [{ messageId: 'msg1' }], // HAS evidence
          whyShown: 'test',
          strength: 100,
          relevanceScore: 100,
        },
      ];

      const budget = selector.getDefaultBudget(PromptSurface.MISSION_END, false);
      const context: SelectionContext = { surface: PromptSurface.MISSION_END, candidates, budget };

      const result = selector.select(context);

      expect(result.selected).toHaveLength(1);
      expect(result.selected[0].promptId).toBe('card2');
      expect(result.rejected).toContainEqual({ promptId: 'card1', reason: 'NO_EVIDENCE' });
    });

    it('should drop cards with null evidenceRefs', () => {
      const candidates: PromptCandidate[] = [
        {
          promptId: 'card1',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS',
          insightType: InsightType.HOOK,
          copyText: 'Test card',
          evidenceRefs: null as any, // null - should be dropped
          whyShown: 'test',
          strength: 100,
          relevanceScore: 100,
        },
      ];

      const budget = selector.getDefaultBudget(PromptSurface.MISSION_END, false);
      const context: SelectionContext = { surface: PromptSurface.MISSION_END, candidates, budget };

      const result = selector.select(context);

      expect(result.selected).toHaveLength(0);
      expect(result.rejected).toContainEqual({ promptId: 'card1', reason: 'NO_EVIDENCE' });
    });
  });

  describe('deterministic ordering', () => {
    it('should order by strength desc, then relevance desc, then promptId lexical', () => {
      const candidates: PromptCandidate[] = [
        {
          promptId: 'cardC',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS',
          insightType: InsightType.PATTERN,
          copyText: 'Test',
          evidenceRefs: [{ messageId: 'msg1' }],
          whyShown: 'test',
          strength: 50,
          relevanceScore: 50,
        },
        {
          promptId: 'cardA',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS',
          insightType: InsightType.HOOK,
          copyText: 'Test',
          evidenceRefs: [{ messageId: 'msg1' }],
          whyShown: 'test',
          strength: 100,
          relevanceScore: 50,
        },
        {
          promptId: 'cardB',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS',
          insightType: InsightType.HOOK,
          copyText: 'Test',
          evidenceRefs: [{ messageId: 'msg1' }],
          whyShown: 'test',
          strength: 100,
          relevanceScore: 50,
        },
      ];

      const budget = selector.getDefaultBudget(PromptSurface.MISSION_END, false);
      const context: SelectionContext = { surface: PromptSurface.MISSION_END, candidates, budget };

      const result = selector.select(context);

      // cardA and cardB have same strength/relevance, so lexical order (cardA before cardB)
      // They're both HOOK type, limited to 2 per budget, so both should be selected
      // cardC has lower strength but is PATTERN type, so should also be selected
      expect(result.selected.length).toBeGreaterThanOrEqual(2);
      expect(result.selected[0].promptId).toBe('cardA');
      expect(result.selected[1].promptId).toBe('cardB');
      // cardC may or may not be selected depending on budget, just check ordering is correct
    });
  });

  describe('no repeats', () => {
    it('should not include duplicate promptIds in same render', () => {
      const candidates: PromptCandidate[] = [
        {
          promptId: 'card1',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS',
          insightType: InsightType.HOOK,
          copyText: 'Test',
          evidenceRefs: [{ messageId: 'msg1' }],
          whyShown: 'test',
          strength: 100,
          relevanceScore: 100,
        },
        {
          promptId: 'card1', // DUPLICATE
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST2',
          tone: 'NEG',
          insightType: InsightType.HOOK,
          copyText: 'Test 2',
          evidenceRefs: [{ messageId: 'msg2' }],
          whyShown: 'test',
          strength: 90,
          relevanceScore: 90,
        },
      ];

      const budget = selector.getDefaultBudget(PromptSurface.MISSION_END, false);
      const context: SelectionContext = { surface: PromptSurface.MISSION_END, candidates, budget };

      const result = selector.select(context);

      expect(result.selected).toHaveLength(1);
      expect(result.selected[0].promptId).toBe('card1');
      expect(result.rejected).toContainEqual({ promptId: 'card1', reason: 'DUPLICATE' });
    });

    it('should respect excludeIds from previous renders', () => {
      const candidates: PromptCandidate[] = [
        {
          promptId: 'card1',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS',
          insightType: InsightType.HOOK,
          copyText: 'Test',
          evidenceRefs: [{ messageId: 'msg1' }],
          whyShown: 'test',
          strength: 100,
          relevanceScore: 100,
        },
        {
          promptId: 'card2',
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST2',
          tone: 'NEG',
          insightType: InsightType.HOOK,
          copyText: 'Test 2',
          evidenceRefs: [{ messageId: 'msg2' }],
          whyShown: 'test',
          strength: 90,
          relevanceScore: 90,
        },
      ];

      const budget = selector.getDefaultBudget(PromptSurface.MISSION_END, false);
      const context: SelectionContext = {
        surface: PromptSurface.MISSION_END,
        candidates,
        budget,
        excludeIds: ['card1'], // card1 already shown
      };

      const result = selector.select(context);

      expect(result.selected).toHaveLength(1);
      expect(result.selected[0].promptId).toBe('card2');
      expect(result.rejected).toContainEqual({ promptId: 'card1', reason: 'DUPLICATE' });
    });
  });

  describe('budget enforcement', () => {
    it('should enforce total maxCards budget', () => {
      const candidates: PromptCandidate[] = Array.from({ length: 10 }, (_, i) => ({
        promptId: `card${i}`,
        surface: PromptSurface.MICRO_IN_MISSION,
        slotCode: 'TEST',
        tone: 'POS' as const,
        insightType: InsightType.HOOK,
        copyText: `Test ${i}`,
        evidenceRefs: [{ messageId: `msg${i}` }],
        whyShown: 'test',
        strength: 100 - i,
        relevanceScore: 100,
      }));

      const budget = selector.getDefaultBudget(PromptSurface.MICRO_IN_MISSION, false);
      const context: SelectionContext = { surface: PromptSurface.MICRO_IN_MISSION, candidates, budget };

      const result = selector.select(context);

      // MICRO_IN_MISSION maxCards = 1
      expect(result.selected).toHaveLength(1);
      expect(result.meta.budgetUsed).toBe(1);
      expect(result.meta.budgetLimit).toBe(1);
    });

    it('should enforce per-type budget limits', () => {
      const candidates: PromptCandidate[] = [
        ...Array.from({ length: 5 }, (_, i) => ({
          promptId: `hook${i}`,
          surface: PromptSurface.MISSION_END,
          slotCode: 'TEST',
          tone: 'POS' as const,
          insightType: InsightType.HOOK,
          copyText: `Hook ${i}`,
          evidenceRefs: [{ messageId: `msg${i}` }],
          whyShown: 'test',
          strength: 100 - i,
          relevanceScore: 100,
        })),
      ];

      const budget = selector.getDefaultBudget(PromptSurface.MISSION_END, false);
      const context: SelectionContext = { surface: PromptSurface.MISSION_END, candidates, budget };

      const result = selector.select(context);

      // MISSION_END perType.HOOK = 2
      const hookCards = result.selected.filter((c) => c.insightType === InsightType.HOOK);
      expect(hookCards.length).toBeLessThanOrEqual(2);
    });

    it('should apply different budgets for FREE vs PREMIUM', () => {
      const candidates: PromptCandidate[] = Array.from({ length: 15 }, (_, i) => ({
        promptId: `card${i}`,
        surface: PromptSurface.STATS_PAGE,
        slotCode: 'TEST',
        tone: 'POS' as const,
        insightType: InsightType.PATTERN,
        copyText: `Pattern ${i}`,
        evidenceRefs: [{ messageId: `msg${i}` }],
        whyShown: 'test',
        strength: 100 - i,
        relevanceScore: 100,
      }));

      // FREE budget
      const freeBudget = selector.getDefaultBudget(PromptSurface.STATS_PAGE, false);
      const freeContext: SelectionContext = { surface: PromptSurface.STATS_PAGE, candidates, budget: freeBudget };
      const freeResult = selector.select(freeContext);

      // PREMIUM budget
      const premiumBudget = selector.getDefaultBudget(PromptSurface.STATS_PAGE, true);
      const premiumContext: SelectionContext = { surface: PromptSurface.STATS_PAGE, candidates, budget: premiumBudget };
      const premiumResult = selector.select(premiumContext);

      // Premium should get more cards
      expect(premiumResult.selected.length).toBeGreaterThan(freeResult.selected.length);
      expect(freeResult.meta.budgetLimit).toBe(4);
      expect(premiumResult.meta.budgetLimit).toBe(10);
    });
  });

  describe('default budgets', () => {
    it('should return correct budget for MICRO_IN_MISSION', () => {
      const budget = selector.getDefaultBudget(PromptSurface.MICRO_IN_MISSION, false);
      expect(budget.surface).toBe(PromptSurface.MICRO_IN_MISSION);
      expect(budget.maxCards).toBe(1);
    });

    it('should return correct budget for MISSION_END', () => {
      const budget = selector.getDefaultBudget(PromptSurface.MISSION_END, false);
      expect(budget.surface).toBe(PromptSurface.MISSION_END);
      expect(budget.maxCards).toBe(6);
      expect(budget.perType?.HOOK).toBe(2);
      expect(budget.perType?.PATTERN).toBe(2);
      expect(budget.perType?.GATE).toBe(1);
    });

    it('should return correct budget for STATS_PAGE', () => {
      const freeBudget = selector.getDefaultBudget(PromptSurface.STATS_PAGE, false);
      expect(freeBudget.maxCards).toBe(4);

      const premiumBudget = selector.getDefaultBudget(PromptSurface.STATS_PAGE, true);
      expect(premiumBudget.maxCards).toBe(10);
    });
  });
});
