import { Injectable } from '@nestjs/common';
import { Grade } from '@socialgym/contracts';
import { EvaluateMessageInput, MessageCheckResult, MessageEvaluation } from './dto/evaluate-message.dto';

function normalize(s: string): string {
  return s.trim().replace(/\s+/g, ' ');
}

function words(s: string): string[] {
  const w = s.toLowerCase().match(/[a-z0-9']+/g);
  return w ? w : [];
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

@Injectable()
export class ScoringService {
  // deterministic mapping (Lane C spec)
  private gradeFromChecks(count: number): Grade {
    if (count >= 5) return Grade.S_PLUS;
    if (count === 4) return Grade.S;
    if (count === 3) return Grade.A;
    if (count === 2) return Grade.B;
    if (count === 1) return Grade.C;
    return Grade.D; // 0/5 => D (do NOT use F)
  }

  async evaluateMessage(input: EvaluateMessageInput): Promise<MessageEvaluation> {
    const msg = normalize(input.userMessage || '');
    if (msg.length === 0) {
      const checks: MessageCheckResult[] = [
        { checkId: 'c1', passed: false, reason: 'EMPTY' },
        { checkId: 'c2', passed: false, reason: 'EMPTY' },
        { checkId: 'c3', passed: false, reason: 'EMPTY' },
        { checkId: 'c4', passed: false, reason: 'EMPTY' },
        { checkId: 'c5', passed: false, reason: 'EMPTY' },
      ];
      return {
        grade: Grade.D,
        numericScore: 0,
        checksPassed: 0,
        checks,
      };
    }

    const c1 = this.checkClearCommunication(msg);
    const c2 = this.checkEmotionalAwareness(msg);
    const c3 = this.checkEngagement(msg);
    const c4 = this.checkAppropriateness(msg);
    const c5 = this.checkGoalAlignment(msg);

    const checks = [c1, c2, c3, c4, c5];
    const checksPassed = checks.filter((c) => c.passed).length;

    const numericScore = clamp(checksPassed * 20, 0, 100);
    const grade = this.gradeFromChecks(checksPassed);

    return { grade, numericScore, checksPassed, checks };
  }

  private checkClearCommunication(msg: string): MessageCheckResult {
    const w = words(msg);
    const len = msg.length;
    
    // Check for repetitive low-quality messages (more than 60% duplicates)
    const uniqueWords = [...new Set(w)];
    const isRepetitive = w.length >= 3 && uniqueWords.length / w.length <= 0.6;

    const hasStructure = /[?.!]/.test(msg) || /,/.test(msg);
    const notAllCaps = msg !== msg.toUpperCase() || msg.length < 10;
    const ok = (w.length >= 4 || len >= 20) && hasStructure && notAllCaps && !isRepetitive;

    return {
      checkId: 'c1',
      passed: ok,
      reason: ok ? 'C1_CLEAR' : 'C1_VAGUE',
    };
  }

  private checkEmotionalAwareness(msg: string): MessageCheckResult {
    const m = msg.toLowerCase();
    const markers = [
      'sounds like',
      'that must be',
      'i get that',
      'i understand',
      'excited',
      'nervous',
      'happy',
      'sad',
      'stress',
      'frustrated',
      'proud',
      'love',
      'energy',
      'feeling',
    ];
    const ok = markers.some((k) => m.includes(k));
    return {
      checkId: 'c2',
      passed: ok,
      reason: ok ? 'C2_EMPATHY' : 'C2_NONE',
    };
  }

  private checkEngagement(msg: string): MessageCheckResult {
    const m = msg.toLowerCase();
    const hasQuestion = msg.includes('?') || /\b(what|how|why|when|where)\b/.test(m);
    const addressesOther = /\byou\b/.test(m) || /\byour\b/.test(m);
    const ok = hasQuestion && addressesOther;
    return {
      checkId: 'c3',
      passed: ok,
      reason: ok ? 'C3_ENGAGING' : 'C3_FLAT',
    };
  }

  private checkAppropriateness(msg: string): MessageCheckResult {
    const m = msg.toLowerCase();
    const w = words(msg);
    const profanity = ['fuck', 'bitch', 'slut', 'whore'];
    const sexual = ['nudes', 'send pics', 'sex'];
    const hasBad = profanity.some((w) => m.includes(w)) || sexual.some((w) => m.includes(w));
    // Also fail if message is too short/low-effort (less than 3 words)
    const ok = !hasBad && w.length >= 3;
    return {
      checkId: 'c4',
      passed: ok,
      reason: ok ? 'C4_OK' : 'C4_RISKY',
    };
  }

  private checkGoalAlignment(msg: string): MessageCheckResult {
    const m = msg.toLowerCase();
    const forward = [
      "let's",
      'we should',
      'want to',
      'how about',
      'would you',
      'would',
      'maybe we',
      'next',
      'plan',
      'continue',
      'easier',
    ];
    const ok = forward.some((k) => m.includes(k));
    return {
      checkId: 'c5',
      passed: ok,
      reason: ok ? 'C5_FORWARD' : 'C5_STALLED',
    };
  }
}
