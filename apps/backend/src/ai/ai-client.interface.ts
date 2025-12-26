import { PromptSurface } from '@socialgym/contracts';

export type AIProvider = 'OPENAI' | 'ANTHROPIC';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIRequestParams {
  provider: AIProvider;
  model: string;
  messages: AIMessage[];
  temperature?: number;
  maxTokens?: number;

  // plumbing only — no prompt selection logic here
  surface?: PromptSurface;
  requestId?: string;
  metadata?: Record<string, string | number | boolean | null>;
}

export interface AIUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface AIResponse {
  text: string;
  usage: AIUsage;
  latencyMs: number;
  provider: AIProvider;
  model: string;
}

export interface AIClient {
  generateResponse(params: AIRequestParams): Promise<AIResponse>;
}
