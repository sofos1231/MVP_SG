import { Grade } from '@socialgym/contracts';
import { DynamicsService } from '../dynamics.service';

describe('DynamicsService (Lane C Step 3)', () => {
  const svc = new DynamicsService();

  it('progressPct is monotonic and increases per turn', async () => {
    const s0 = await svc.updateDynamics({
      sessionId: 's',
      turnIndex: 0,
      aiResponse: 'x',
      messageEvaluation: { grade: Grade.B, numericScore: 40, checksPassed: 2, checks: [] as any },
    });

    const s1 = await svc.updateDynamics({
      sessionId: 's',
      turnIndex: 1,
      aiResponse: 'x',
      prevState: s0,
      messageEvaluation: { grade: Grade.C, numericScore: 20, checksPassed: 1, checks: [] as any },
    });

    expect(s1.progressPct).toBeGreaterThanOrEqual(s0.progressPct);
    expect(s1.moodHistory?.length).toBe(2);
  });

  it('cold/low quality decreases mood; high quality increases mood', async () => {
    const low = await svc.updateDynamics({
      sessionId: 's',
      turnIndex: 0,
      aiResponse: 'x',
      messageEvaluation: { grade: Grade.D, numericScore: 0, checksPassed: 0, checks: [] as any },
    });

    const high = await svc.updateDynamics({
      sessionId: 's',
      turnIndex: 1,
      aiResponse: 'x',
      prevState: low,
      messageEvaluation: { grade: Grade.S_PLUS, numericScore: 100, checksPassed: 5, checks: [] as any },
    });

    expect(low.mood).toBeLessThanOrEqual(0);
    expect(high.mood).toBeGreaterThan(low.mood);
    expect(high.tension).toBeLessThanOrEqual(low.tension);
  });
});
