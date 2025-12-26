/**
 * SocialGym V15 - Stats Controller
 * Lane D: Stats endpoints
 */

import { Controller, Get, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../auth/guards/auth.guard';
import { StatsService } from './stats.service';

@Controller('stats')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  /**
   * GET /v1/stats/me
   * Returns user stats overview
   */
  @Get('me')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getStatsOverview(@Request() req: AuthenticatedRequest) {
    const isPremium = req.user.entitlementTier === 'PREMIUM';
    return this.statsService.getStatsOverview(req.user.id, isPremium);
  }
}
