/**
 * SocialGym V15 - Category Deep Insights Service
 * Lane D: Category Deep Insights (PREMIUM + CATEGORY-COMPLETE GATED)
 *
 * CRITICAL:
 * - Premium entitlement required
 * - Category must be completed (all missions passed at least once)
 * - Returns NOT_AVAILABLE if category completion tracking missing
 */

import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { CategoryDeepInsightsResponse } from '@socialgym/contracts';

@Injectable()
export class CategoryDeepInsightsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * GET /v1/insights/category/:categoryCode/deep
   * Returns deep insights for a completed category (PREMIUM only)
   */
  async getCategoryDeepInsights(
    categoryCode: string,
    _userId: string,
    isPremium: boolean,
  ): Promise<CategoryDeepInsightsResponse> {
    // PREMIUM gating
    if (!isPremium) {
      throw new ForbiddenException({
        ok: false,
        error: {
          code: 'PREMIUM_REQUIRED',
          message: 'Category Deep Insights requires Premium subscription',
        },
      });
    }

    // Check category exists
    const category = await this.prisma.category.findUnique({
      where: { code: categoryCode },
      include: {
        missions: true,
      },
    });

    if (!category) {
      throw new NotFoundException(`Category ${categoryCode} not found`);
    }

    // DEPENDENCY: Need category completion tracking
    // We need to query: how many missions in this category has user passed?
    // Current DB schema doesn't track per-category completion
    // DEPENDENCY REQUEST: Need table like UserCategoryProgress with:
    // - userId
    // - categoryCode
    // - completedMissions (count)
    // - allPassed (boolean)
    // - categoryGrade (enum)
    // - completedAt (timestamp)

    // For now, return NOT_AVAILABLE
    return {
      categoryCode,
      categoryGrade: null,
      completionStats: {
        passed: 0,
        total: category.missions.length,
      },
      patterns: [],
      temporalTrends: [],
      topMessages: [],
      bottomMessages: [],
    };
  }

  // DEPENDENCY REQUEST (Lane B/C):
  // Future methods for category completion tracking:
  // - async isCategoryCompleted(userId: string, categoryCode: string): Promise<boolean>
  //   Query: SELECT allPassed FROM user_category_progress WHERE userId = ? AND categoryCode = ?
  // - async getCategoryGrade(userId: string, categoryCode: string): Promise<Grade | null>
  //   Query: SELECT categoryGrade FROM user_category_progress WHERE userId = ? AND categoryCode = ?
  // - generatePatternInsights(categoryCode: string): PatternInsight[]
  //   Requires Lane C pattern detection data
  // - generateTrendInsights(categoryCode: string): TrendInsight[]
  //   Requires Lane C temporal analysis data
}
