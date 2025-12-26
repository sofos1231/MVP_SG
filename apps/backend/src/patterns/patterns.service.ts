import { Injectable } from '@nestjs/common';
import { Grade, PatternFamily } from '@socialgym/contracts';
import { DetectPatternsInput, PatternsDetected, PatternDetected, RaritySelection } from './dto/patterns-detected.dto';

function norm(s: string): string {
  return (s || '').trim().replace(/\s+/g, ' ');
}

function isShortSpam(msg: string): boolean {
  const m = norm(msg);
  return m.length > 0 && m.length <= 6;
}

function countApologies(turns: { userMessage: string }[]): number {
  const joined = turns.map((t) => (t.userMessage || '').toLowerCase()).join(' ');
  const matches = joined.match(/\bsorry\b/g);
  return matches ? matches.length : 0;
}

function gradeToScore(g?: Grade): number {
  switch (g) {
    case Grade.S_PLUS: return 100;
    case Grade.S: return 85;
    case Grade.A: return 70;
    case Grade.B: return 55;
    case Grade.C: return 35;
    case Grade.D: return 15;
    default: return 0;
  }
}

@Injectable()
export class PatternsService {
  // per-turn rarity (Lane B can call every turn)
  selectRarity(evaluation: { grade: Grade }): RaritySelection {
    if (evaluation.grade === Grade.S_PLUS) {
      return { rarityTier: 'S_PLUS', microFeedbackCode: 'GOLD_GLOW', shouldOfferTapReward: true };
    }
    if (evaluation.grade === Grade.S) {
      return { rarityTier: 'S', microFeedbackCode: 'BLUE_GLOW', shouldOfferTapReward: false };
    }
    return { rarityTier: 'NONE', microFeedbackCode: 'NONE', shouldOfferTapReward: false };
  }

  // mission-end patterns (Lane B calls on end)
  async detectPatterns(input: DetectPatternsInput): Promise<PatternsDetected> {
    const turns = [...input.turns].sort((a, b) => a.turnIndex - b.turnIndex);
    const patterns: PatternDetected[] = [];

    // 1) MOMENTUM_KILLER: short spam / consecutive low quality
    const shortSpamTurns = turns.filter((t) => isShortSpam(t.userMessage));
    if (shortSpamTurns.length >= 2) {
      patterns.push({
        patternCode: 'MOMENTUM_KILLER_SHORT_SPAM',
        family: PatternFamily.MOMENTUM_KILLER,
        severityTier: 'HIGH',
        polarity: 'NEG',
        evidenceRefs: shortSpamTurns.slice(0, 3).map((t) => ({ turnIndex: t.turnIndex })),
      });
    } else {
      const lowStreak = this.maxConsecutiveLow(turns);
      if (lowStreak >= 2) {
        patterns.push({
          patternCode: 'MOMENTUM_KILLER_LOW_STREAK',
          family: PatternFamily.MOMENTUM_KILLER,
          severityTier: lowStreak >= 3 ? 'HIGH' : 'MEDIUM',
          polarity: 'NEG',
          evidenceRefs: this.lowStreakEvidence(turns),
        });
      }
    }

    // 2) ATTRACTION_LEAK: over-apologizing
    const apologyCount = countApologies(turns);
    if (apologyCount >= 2) {
      patterns.push({
        patternCode: 'ATTRACTION_LEAK_OVER_APOLOGY',
        family: PatternFamily.ATTRACTION_LEAK,
        severityTier: apologyCount >= 3 ? 'HIGH' : 'MEDIUM',
        polarity: 'NEG',
        evidenceRefs: this.findEvidenceByWord(turns, 'sorry'),
      });
    }

    // 3) STRENGTH_PATTERN: good opener
    const first = turns[0];
    if (first) {
      const g = first.grade ?? this.deriveGradeFallback(first);
      const isGood = g === Grade.S_PLUS || g === Grade.S || g === Grade.A;
      const hasQuestion = first.userMessage.includes('?');
      if (isGood && hasQuestion) {
        patterns.push({
          patternCode: 'STRENGTH_PATTERN_GOOD_OPENER',
          family: PatternFamily.STRENGTH_PATTERN,
          severityTier: 'LOW',
          polarity: 'POS',
          evidenceRefs: [{ turnIndex: first.turnIndex }],
        });
      }
    }

    // 4) STRENGTH_PATTERN: consistent quality
    const aPlusRatio = this.ratioAtLeast(turns, Grade.A);
    if (turns.length >= 4 && aPlusRatio >= 0.7) {
      patterns.push({
        patternCode: 'STRENGTH_PATTERN_CONSISTENT_QUALITY',
        family: PatternFamily.STRENGTH_PATTERN,
        severityTier: aPlusRatio >= 0.85 ? 'MEDIUM' : 'LOW',
        polarity: 'POS',
        evidenceRefs: [{ turnIndex: turns[0].turnIndex }, { turnIndex: turns[turns.length - 1].turnIndex }],
      });
    }

    // 5) RECOVERY_ABILITY: bounce back (low -> high in last 2 turns)
    if (turns.length >= 3) {
      const prev2 = turns[turns.length - 3];
      const prev1 = turns[turns.length - 2];
      const last = turns[turns.length - 1];

      const s2 = prev2.numericScore ?? gradeToScore(prev2.grade);
      const s1 = prev1.numericScore ?? gradeToScore(prev1.grade);
      const s0 = last.numericScore ?? gradeToScore(last.grade);

      const improved = (s1 <= 35 || s2 <= 35) && s0 >= 70;
      const moodUp = (input.missionState.moodHistory || []).length >= 2;

      if (improved && moodUp) {
        patterns.push({
          patternCode: 'RECOVERY_ABILITY_BOUNCE_BACK',
          family: PatternFamily.RECOVERY_ABILITY,
          severityTier: 'MEDIUM',
          polarity: 'POS',
          evidenceRefs: [{ turnIndex: prev1.turnIndex }, { turnIndex: last.turnIndex }],
        });
      }
    }

    // deterministic ordering
    patterns.sort((a, b) => a.patternCode.localeCompare(b.patternCode));

    return { patterns };
  }

  private deriveGradeFallback(t: { numericScore?: number; checksPassed?: number }): Grade {
    if (typeof t.checksPassed === 'number') {
      if (t.checksPassed >= 5) return Grade.S_PLUS;
      if (t.checksPassed === 4) return Grade.S;
      if (t.checksPassed === 3) return Grade.A;
      if (t.checksPassed === 2) return Grade.B;
      if (t.checksPassed === 1) return Grade.C;
      return Grade.D;
    }
    const s = t.numericScore ?? 0;
    if (s >= 95) return Grade.S_PLUS;
    if (s >= 80) return Grade.S;
    if (s >= 65) return Grade.A;
    if (s >= 50) return Grade.B;
    if (s >= 30) return Grade.C;
    return Grade.D;
  }

  private ratioAtLeast(turns: any[], minGrade: Grade): number {
    const minScore = gradeToScore(minGrade);
    const ok = turns.filter((t) => (t.numericScore ?? gradeToScore(t.grade)) >= minScore).length;
    return turns.length === 0 ? 0 : ok / turns.length;
  }

  private maxConsecutiveLow(turns: any[]): number {
    let best = 0;
    let cur = 0;
    for (const t of turns) {
      const score = t.numericScore ?? gradeToScore(t.grade);
      if (score <= 35) {
        cur += 1;
        best = Math.max(best, cur);
      } else {
        cur = 0;
      }
    }
    return best;
  }

  private lowStreakEvidence(turns: any[]): any[] {
    const ev: any[] = [];
    for (const t of turns) {
      const score = t.numericScore ?? gradeToScore(t.grade);
      if (score <= 35) ev.push({ turnIndex: t.turnIndex });
    }
    return ev.slice(0, 3);
  }

  private findEvidenceByWord(turns: any[], word: string): any[] {
    const w = word.toLowerCase();
    return turns
      .filter((t) => (t.userMessage || '').toLowerCase().includes(w))
      .slice(0, 3)
      .map((t) => ({ turnIndex: t.turnIndex }));
  }
}
