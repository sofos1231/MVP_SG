import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../auth/guards/auth.guard';
import { CooldownService } from '../billing/services/cooldown.service';
import { SessionsService } from './sessions.service';
import { StartSessionDto } from './dto/start-session.dto';

/**
 * SG_LOCK: SESSIONS_CONTROLLER_V15
 * Chunk 5: Mission session endpoints
 * ENVIRONMENT_CONTRACT_V1: All responses use canonical envelopes (via ResponseInterceptor)
 *
 * Endpoints:
 * - POST /v1/sessions/start → Start mission session (with cooldown enforcement)
 */

@Controller('sessions')
export class SessionsController {
  constructor(
    private readonly sessionsService: SessionsService,
    private readonly cooldownService: CooldownService,
  ) {}

  /**
   * POST /v1/sessions/start
   * Start a new mission session
   *
   * Server-authoritative cooldown enforcement:
   * - FREE users: PRACTICE_HUB (2/24h), TINDER_SWIPE (1/72h)
   * - PREMIUM users: unlimited
   * - Returns COOLDOWN_ACTIVE or PAYWALL_REQUIRED on deny
   *
   * Returns: { sessionId, mode }
   */
  @Post('start')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async startSession(
    @Request() req: AuthenticatedRequest,
    @Body() dto: StartSessionDto,
  ) {
    // CRITICAL: Server-authoritative cooldown check
    // Throws CooldownActiveException or PaywallRequiredException if blocked
    await this.cooldownService.assertCanStart(req.user.id, dto.mode);

    // Create session record
    const result = await this.sessionsService.createSession(req.user.id, dto.mode);

    return result;
  }
}
