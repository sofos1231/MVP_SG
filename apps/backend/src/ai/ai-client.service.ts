import { Injectable, Logger } from '@nestjs/common';
import { AIClient, AIProvider, AIRequestParams, AIResponse } from './ai-client.interface';
import { MockAiClientService } from './mock-ai-client.service';

type CircuitState = {
  failures: number;
  openUntilMs: number;
};

function sleep(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}

function nowMs(): number {
  return Date.now();
}

function clampStr(s: string, max: number): string {
  if (s.length <= max) return s;
  return s.slice(0, max);
}

@Injectable()
export class AiClientService implements AIClient {
  private readonly logger = new Logger(AiClientService.name);

  private circuit: CircuitState = { failures: 0, openUntilMs: 0 };

  // policy (deterministic)
  private readonly timeoutMs = 10_000;
  private readonly maxAttempts = 3;
  private readonly baseBackoffMs = 200;
  private readonly circuitOpenMs = 30_000;
  private readonly circuitFailureThreshold = 3;

  constructor(private readonly mock: MockAiClientService) {}

  async generateResponse(params: AIRequestParams): Promise<AIResponse> {
    const useReal = (process.env.USE_REAL_AI || 'false').toLowerCase() === 'true';
    if (!useReal) return this.mock.generateResponse(params);

    // Circuit breaker (best-effort)
    if (this.circuit.openUntilMs > nowMs()) {
      const err = new Error('AI circuit is open');
      (err as any).code = 'AI_CIRCUIT_OPEN';
      throw err;
    }

    const start = nowMs();
    const provider = params.provider;

    try {
      const res = await this.withRetries(() => this.callProvider(provider, params));
      const latencyMs = nowMs() - start;

      // reset circuit on success
      this.circuit.failures = 0;
      this.circuit.openUntilMs = 0;

      return { ...res, latencyMs };
    } catch (e: any) {
      this.onFailure(e);
      throw e;
    }
  }

  private onFailure(e: any) {
    this.circuit.failures += 1;
    if (this.circuit.failures >= this.circuitFailureThreshold) {
      this.circuit.openUntilMs = nowMs() + this.circuitOpenMs;
    }
    const msg = typeof e?.message === 'string' ? e.message : String(e);
    this.logger.warn(`AI failure: ${msg} (failures=${this.circuit.failures})`);
  }

  private async withRetries<T>(fn: () => Promise<T>): Promise<T> {
    let lastErr: unknown = null;
    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (err: any) {
        lastErr = err;

        const retryable =
          err?.name === 'AbortError' ||
          err?.code === 'ETIMEDOUT' ||
          err?.code === 'ECONNRESET' ||
          err?.status >= 500;

        if (!retryable || attempt === this.maxAttempts) throw err;

        const backoff = this.baseBackoffMs * Math.pow(2, attempt - 1);
        await sleep(backoff);
      }
    }
    throw lastErr;
  }

  private async callProvider(provider: AIProvider, params: AIRequestParams): Promise<AIResponse> {
    if (provider === 'OPENAI') return this.callOpenAi(params);
    return this.callAnthropic(params);
  }

  private async callOpenAi(params: AIRequestParams): Promise<AIResponse> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error('Missing OPENAI_API_KEY');

    const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    const body = {
      model: params.model,
      messages: params.messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: params.temperature ?? 0.7,
      max_tokens: params.maxTokens ?? 256,
    };

    const started = nowMs();
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const status = resp.status;
      const json: any = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        const err = new Error(`OpenAI error (${status})`);
        (err as any).status = status;
        (err as any).details = json;
        throw err;
      }

      const text = String(json?.choices?.[0]?.message?.content ?? '').trim();
      const usage = json?.usage ?? {};
      const latencyMs = nowMs() - started;

      // logging (truncate for safety)
      this.logger.log(
        `OPENAI ok model=${params.model} latencyMs=${latencyMs} usage=${JSON.stringify({
          promptTokens: usage.prompt_tokens,
          completionTokens: usage.completion_tokens,
          totalTokens: usage.total_tokens,
        })} reqId=${params.requestId ?? 'n/a'} preview="${clampStr(text, 80)}"`,
      );

      return {
        text,
        usage: {
          promptTokens: usage.prompt_tokens,
          completionTokens: usage.completion_tokens,
          totalTokens: usage.total_tokens,
        },
        latencyMs,
        provider: 'OPENAI',
        model: params.model,
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  private async callAnthropic(params: AIRequestParams): Promise<AIResponse> {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error('Missing ANTHROPIC_API_KEY');

    const baseUrl = process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1';
    const url = `${baseUrl.replace(/\/+$/, '')}/messages`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    // Anthropics wants system separately; we keep plumbing minimal
    const system = params.messages.find((m) => m.role === 'system')?.content ?? '';
    const messages = params.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role, content: m.content }));

    const body = {
      model: params.model,
      system,
      messages,
      temperature: params.temperature ?? 0.7,
      max_tokens: params.maxTokens ?? 256,
    };

    const started = nowMs();
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': process.env.ANTHROPIC_VERSION || '2023-06-01',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      const status = resp.status;
      const json: any = await resp.json().catch(() => ({}));

      if (!resp.ok) {
        const err = new Error(`Anthropic error (${status})`);
        (err as any).status = status;
        (err as any).details = json;
        throw err;
      }

      // json.content is usually array; take first text segment
      const content0 = Array.isArray(json?.content) ? json.content[0] : null;
      const text = String(content0?.text ?? json?.completion ?? '').trim();

      const usage = json?.usage ?? {};
      const latencyMs = nowMs() - started;

      this.logger.log(
        `ANTHROPIC ok model=${params.model} latencyMs=${latencyMs} usage=${JSON.stringify({
          promptTokens: usage.input_tokens,
          completionTokens: usage.output_tokens,
          totalTokens: (usage.input_tokens ?? 0) + (usage.output_tokens ?? 0),
        })} reqId=${params.requestId ?? 'n/a'} preview="${clampStr(text, 80)}"`,
      );

      return {
        text,
        usage: {
          promptTokens: usage.input_tokens,
          completionTokens: usage.output_tokens,
          totalTokens: (usage.input_tokens ?? 0) + (usage.output_tokens ?? 0),
        },
        latencyMs,
        provider: 'ANTHROPIC',
        model: params.model,
      };
    } finally {
      clearTimeout(timeout);
    }
  }
}
