/**
 * SocialGym V15 - Mission End Controller
 * Lane D: Mission End Summary (read-only)
 */

import { Controller, Get, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../auth/guards/auth.guard';
import { MissionEndService } from './mission-end.service';

@Controller('mission-end')
export class MissionEndController {
  constructor(private readonly missionEndService: MissionEndService) {}

  /**
   * GET /v1/mission-end/:sessionId
   * Returns mission end summary
   */
  @Get(':sessionId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getMissionEndSummary(
    @Param('sessionId') sessionId: string,
    @Request() req: AuthenticatedRequest,
  ) {
    const isPremium = req.user.entitlementTier === 'PREMIUM';
    return this.missionEndService.getMissionEndSummary(sessionId, req.user.id, isPremium);
  }
}
