/**
 * SocialGym V15 - Category Deep Insights Controller
 * Lane D: Category Deep Insights endpoints
 */

import { Controller, Get, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../auth/guards/auth.guard';
import { CategoryDeepInsightsService } from './category-deep-insights.service';

@Controller('insights/category')
export class CategoryDeepInsightsController {
  constructor(private readonly categoryDeepInsightsService: CategoryDeepInsightsService) {}

  /**
   * GET /v1/insights/category/:categoryCode/deep
   * Returns category deep insights (PREMIUM + category completed)
   */
  @Get(':categoryCode/deep')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getCategoryDeepInsights(
    @Param('categoryCode') categoryCode: string,
    @Request() req: AuthenticatedRequest,
  ) {
    const isPremium = req.user.entitlementTier === 'PREMIUM';
    return this.categoryDeepInsightsService.getCategoryDeepInsights(
      categoryCode,
      req.user.id,
      isPremium,
    );
  }
}
