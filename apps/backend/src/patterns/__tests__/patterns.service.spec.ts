import { readFileSync } from 'fs';
import { join } from 'path';
import { Grade, PatternFamily } from '@socialgym/contracts';
import { PatternsService } from '../patterns.service';

type Golden = {
  scenario: string;
  turns: Array<{ turnIndex: number; userMessage: string; grade: string }>;
  expectedFamilies: string[];
};

describe('PatternsService (Lane C Step 4)', () => {
  const svc = new PatternsService();

  it('rarity selection triggers only for S/S_PLUS', () => {
    expect(svc.selectRarity({ grade: Grade.S_PLUS }).microFeedbackCode).toBe('GOLD_GLOW');
    expect(svc.selectRarity({ grade: Grade.S }).microFeedbackCode).toBe('BLUE_GLOW');
    expect(svc.selectRarity({ grade: Grade.A }).microFeedbackCode).toBe('NONE');
  });

  it('golden sessions produce expected pattern families deterministically', async () => {
    const raw = readFileSync(join(__dirname, 'fixtures', 'golden-sessions.json'), 'utf8');
    const cases: Golden[] = JSON.parse(raw);

    for (const c of cases) {
      const res1 = await svc.detectPatterns({
        sessionId: 's',
        turns: c.turns.map((t) => ({
          turnIndex: t.turnIndex,
          userMessage: t.userMessage,
          grade: t.grade as any,
        })),
        missionState: {
          mood: 0,
          tension: 30,
          progressPct: 50,
          status: 'active',
          moodHistory: [
            { turnIndex: 0, mood: 0 },
            { turnIndex: 1, mood: -5 },
            { turnIndex: 2, mood: 2 },
          ],
        },
      });

      const res2 = await svc.detectPatterns({
        sessionId: 's',
        turns: c.turns.map((t) => ({
          turnIndex: t.turnIndex,
          userMessage: t.userMessage,
          grade: t.grade as any,
        })),
        missionState: {
          mood: 0,
          tension: 30,
          progressPct: 50,
          status: 'active',
          moodHistory: [
            { turnIndex: 0, mood: 0 },
            { turnIndex: 1, mood: -5 },
            { turnIndex: 2, mood: 2 },
          ],
        },
      });

      expect(res1).toEqual(res2);

      const families = new Set(res1.patterns.map((p) => p.family));
      for (const fam of c.expectedFamilies) {
        expect(families.has(fam as PatternFamily)).toBe(true);
      }
    }
  });

  it('patterns output order is deterministic (sorted by patternCode)', async () => {
    const res = await svc.detectPatterns({
      sessionId: 's',
      turns: [
        { turnIndex: 0, userMessage: 'Hi', grade: Grade.D },
        { turnIndex: 1, userMessage: 'Hi', grade: Grade.D },
        { turnIndex: 2, userMessage: 'Sorry sorry', grade: Grade.C },
      ],
      missionState: { mood: 0, tension: 30, progressPct: 10, status: 'active', moodHistory: [] },
    });

    const codes = res.patterns.map((p) => p.patternCode);
    const sorted = [...codes].sort((a, b) => a.localeCompare(b));
    expect(codes).toEqual(sorted);
  });
});
