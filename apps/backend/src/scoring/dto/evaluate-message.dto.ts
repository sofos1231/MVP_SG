import { Grade } from '@socialgym/contracts';

export interface EvaluateMessageContext {
  missionId?: string;
  categoryCode?: string;
  difficulty?: string;
  aiResponse?: string; // provided by Lane B, but scoring must not depend on it
}

export interface EvaluateMessageInput {
  userMessage: string;
  context?: EvaluateMessageContext;
}

export interface MessageCheckResult {
  checkId: 'c1' | 'c2' | 'c3' | 'c4' | 'c5';
  passed: boolean;
  reason: string; // deterministic short token for prompts (Lane D will render)
}

export interface MessageEvaluation {
  grade: Grade; // must be one of S_PLUS,S,A,B,C,D for this lane mapping
  numericScore: number; // 0..100
  checksPassed: number; // 0..5
  checks: MessageCheckResult[];
}
