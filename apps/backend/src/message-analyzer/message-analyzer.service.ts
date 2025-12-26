/**
 * SocialGym V15 - Message Analyzer Service
 * Lane D: Message Analyzer (PREMIUM GATED)
 *
 * CRITICAL:
 * - Premium entitlement required
 * - Uses existing ScoringService for 5-checklist evaluation
 * - Rate limiting and safety filter required
 */

import { Injectable, ForbiddenException } from '@nestjs/common';
import { ScoringService } from '../scoring/scoring.service';
import { MessageAnalyzerResponse } from '@socialgym/contracts';

@Injectable()
export class MessageAnalyzerService {
  constructor(private readonly scoringService: ScoringService) {}

  /**
   * POST /v1/analyzer/message
   * Analyze a message and provide improvement suggestions (PREMIUM only)
   */
  async analyzeMessage(
    message: string,
    isPremium: boolean,
  ): Promise<MessageAnalyzerResponse> {
    // PREMIUM gating
    if (!isPremium) {
      throw new ForbiddenException({
        ok: false,
        error: {
          code: 'PREMIUM_REQUIRED',
          message: 'Message Analyzer requires Premium subscription',
        },
      });
    }

    // Use existing scoring service
    const evaluation = await this.scoringService.evaluateMessage({
      userMessage: message,
    });

    // Generate improved variants (stub for now)
    const improvedVariants = this.generateImprovedVariants(message, evaluation);

    // Note: explanation generation for future use
    // const _explanation = this.generateExplanation(evaluation);

    return {
      messages: [
        {
          messageId: 'analyzed_message',
          text: message,
          grade: evaluation.grade,
          triggers: [], // STUB: Would include hooks/gates/mood from Lane C
          improvementPrompts: improvedVariants.slice(0, 3), // Max 3 variants
        },
      ],
    };
  }

  /**
   * Generate improved message variants
   * STUB: In production, would use LLM to rewrite based on failed checks
   */
  private generateImprovedVariants(
    originalMessage: string,
    evaluation: any,
  ): string[] {
    const variants: string[] = [];

    // Simple heuristic improvements based on failed checks
    const failedChecks = evaluation.checks.filter((c: any) => !c.passed);

    if (failedChecks.length === 0) {
      return [`${originalMessage} (Already excellent!)`];
    }

    // Generate variants addressing each failed check
    for (const check of failedChecks.slice(0, 3)) {
      if (check.checkId === 'c1') {
        variants.push(`${originalMessage} - Try adding more structure and clarity.`);
      } else if (check.checkId === 'c2') {
        variants.push(`${originalMessage} - Consider acknowledging the other person's feelings.`);
      } else if (check.checkId === 'c3') {
        variants.push(`${originalMessage} - Try asking a question to keep them engaged.`);
      } else if (check.checkId === 'c4') {
        variants.push(`${originalMessage} - Keep it respectful and appropriate.`);
      } else if (check.checkId === 'c5') {
        variants.push(`${originalMessage} - Suggest a next step to move things forward.`);
      }
    }

    return variants;
  }

  // Future method for explanation generation (not currently used in response):
  // private generateExplanation(evaluation: any): string {
  //   const passedCount = evaluation.checksPassed;
  //   const totalChecks = evaluation.checks.length;
  //   if (passedCount === totalChecks) {
  //     return 'Excellent message! All quality checks passed.';
  //   } else if (passedCount >= 3) {
  //     return `Good message. ${passedCount}/${totalChecks} checks passed. See improvements above.`;
  //   } else {
  //     return `This message could be improved. Only ${passedCount}/${totalChecks} checks passed.`;
  //   }
  // }
}
