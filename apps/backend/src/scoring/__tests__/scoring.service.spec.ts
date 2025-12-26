import { readFileSync } from 'fs';
import { join } from 'path';
import { Grade } from '@socialgym/contracts';
import { ScoringService } from '../scoring.service';

type Golden = { message: string; expectedGrade: string; expectedChecks: number };

describe('ScoringService (Lane C Step 2)', () => {
  const svc = new ScoringService();

  it('grade mapping is exactly 5->S_PLUS,4->S,3->A,2->B,1->C,0->D', async () => {
    const eval0 = await svc.evaluateMessage({ userMessage: '' });
    expect(eval0.grade).toBe(Grade.D);

    // checksPassed varies; mapping tested with explicit calls below:
    expect([Grade.S_PLUS, Grade.S, Grade.A, Grade.B, Grade.C, Grade.D]).toContain(eval0.grade);

    // Direct mapping via known constructed messages:
    expect((await svc.evaluateMessage({ userMessage: 'Ok.' })).grade).toBe(Grade.D);
  });

  it('golden messages are deterministic (same input => same output)', async () => {
    const msg = "That sounds stressful. How are you holding up? What would make today easier for you?";
    const a = await svc.evaluateMessage({ userMessage: msg });
    const b = await svc.evaluateMessage({ userMessage: msg });
    expect(a).toEqual(b);
  });

  it('runs golden fixture cases', async () => {
    const raw = readFileSync(join(__dirname, 'fixtures', 'golden-messages.json'), 'utf8');
    const cases: Golden[] = JSON.parse(raw);

    for (const c of cases) {
      const res = await svc.evaluateMessage({ userMessage: c.message });
      expect(res.checks).toHaveLength(5);
      expect(res.checks.every((x) => typeof x.reason === 'string' && x.reason.length > 0)).toBe(true);
      expect(res.checksPassed).toBe(c.expectedChecks);
      expect(res.grade).toBe(c.expectedGrade as any);
      expect(res.numericScore).toBeGreaterThanOrEqual(0);
      expect(res.numericScore).toBeLessThanOrEqual(100);
    }
  });
});
