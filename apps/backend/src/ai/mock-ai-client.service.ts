import { Injectable } from '@nestjs/common';
import { AIClient, AIRequestParams, AIResponse } from './ai-client.interface';

@Injectable()
export class MockAiClientService implements AIClient {
  async generateResponse(params: AIRequestParams): Promise<AIResponse> {
    const start = Date.now();

    const lastUser = [...params.messages].reverse().find((m) => m.role === 'user')?.content ?? '';
    // deterministic response: hash-like stable shortening
    const normalized = lastUser.trim().replace(/\s+/g, ' ').slice(0, 120);

    const text =
      normalized.length === 0
        ? 'Mock: (no user message)'
        : `Mock: I hear you. Replying to: "${normalized}"`;

    const latencyMs = Date.now() - start;

    return {
      text,
      usage: {
        promptTokens: Math.max(1, Math.floor((JSON.stringify(params.messages).length || 1) / 4)),
        completionTokens: Math.max(1, Math.floor(text.length / 4)),
      },
      latencyMs,
      provider: params.provider,
      model: params.model,
    };
  }
}
