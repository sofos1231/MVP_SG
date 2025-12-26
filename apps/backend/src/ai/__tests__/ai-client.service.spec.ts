import { AiClientService } from '../ai-client.service';
import { MockAiClientService } from '../mock-ai-client.service';

describe('AiClientService (Lane C Step 1)', () => {
  it('uses mock mode by default and returns deterministic response fast', async () => {
    delete process.env.USE_REAL_AI;

    const svc = new AiClientService(new MockAiClientService());
    const res1 = await svc.generateResponse({
      provider: 'OPENAI',
      model: 'mock-model',
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'Hello there    how are you?' },
      ],
      temperature: 0.7,
      maxTokens: 64,
    });

    const res2 = await svc.generateResponse({
      provider: 'OPENAI',
      model: 'mock-model',
      messages: [
        { role: 'system', content: 'You are a helpful assistant.' },
        { role: 'user', content: 'Hello there how are you?' },
      ],
      temperature: 0.7,
      maxTokens: 64,
    });

    expect(res1.text).toEqual(res2.text);
    expect(typeof res1.latencyMs).toBe('number');
    expect(res1.latencyMs).toBeLessThan(300);
    expect(res1.usage.promptTokens).toBeDefined();
    expect(res1.usage.completionTokens).toBeDefined();
  });

  it('when USE_REAL_AI=true but missing keys → throws (no silent fallback)', async () => {
    process.env.USE_REAL_AI = 'true';
    delete process.env.OPENAI_API_KEY;

    const svc = new AiClientService(new MockAiClientService());

    await expect(
      svc.generateResponse({
        provider: 'OPENAI',
        model: 'gpt-4.1-mini',
        messages: [{ role: 'user', content: 'test' }],
      }),
    ).rejects.toThrow(/OPENAI_API_KEY/);
  });
});
