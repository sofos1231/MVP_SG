/**
 * SocialGym V15 - Social Score Controller
 * Lane D: Social Score + Weekly Leaderboard endpoints
 */

import { Controller, Get, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../auth/guards/auth.guard';
import { SocialScoreService } from './social-score.service';

@Controller('social-score')
export class SocialScoreController {
  constructor(private readonly socialScoreService: SocialScoreService) {}

  /**
   * GET /v1/social-score/me
   * Returns social score + weekly leaderboard
   */
  @Get('me')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getSocialScore(@Request() req: AuthenticatedRequest) {
    return this.socialScoreService.getSocialScore(req.user.id);
  }
}

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly socialScoreService: SocialScoreService) {}

  /**
   * GET /v1/leaderboard/weekly
   * Returns weekly leaderboard top 50
   */
  @Get('weekly')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getWeeklyLeaderboard() {
    return this.socialScoreService.getWeeklyLeaderboard();
  }
}
