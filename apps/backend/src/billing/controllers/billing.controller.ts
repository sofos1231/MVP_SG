import { Controller, Get, Post, HttpCode, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../../auth/guards/auth.guard';
import { EntitlementsService } from '../services/entitlements.service';

/**
 * SG_LOCK: BILLING_CONTROLLER_V15
 * Chunk 5: Billing and premium status endpoints
 * ENVIRONMENT_CONTRACT_V1: All responses use canonical envelopes (via ResponseInterceptor)
 *
 * Endpoints:
 * - GET /v1/billing/me → Get current user's billing/premium status
 * - POST /v1/billing/refresh → Trigger re-evaluation of billing status
 */

@Controller('billing')
export class BillingController {
  constructor(private readonly entitlementsService: EntitlementsService) {
    console.log('[BillingController] Constructor:', {
      hasService: !!entitlementsService,
      serviceType: typeof entitlementsService,
      serviceName: entitlementsService?.constructor?.name,
    });
  }

  /**
   * GET /v1/billing/me
   * Get current user's billing and premium status
   * Returns: { userId, isPremium, tier, expiresAt, entitlements }
   */
  @Get('me')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getMe(@Request() req: AuthenticatedRequest) {
    const status = await this.entitlementsService.getEntitlementStatus(req.user.id);

    return {
      userId: req.user.id,
      isPremium: status.isPremium,
      tier: status.tier,
      expiresAt: status.expiresAt ? status.expiresAt.toISOString() : null,
      entitlements: status.entitlements,
    };
  }

  /**
   * POST /v1/billing/refresh
   * Trigger re-evaluation of billing status
   * Returns: { userId, isPremium, tier, expiresAt }
   */
  @Post('refresh')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async refresh(@Request() req: AuthenticatedRequest) {
    const status = await this.entitlementsService.getEntitlementStatus(req.user.id);

    return {
      userId: req.user.id,
      isPremium: status.isPremium,
      tier: status.tier,
      expiresAt: status.expiresAt ? status.expiresAt.toISOString() : null,
    };
  }
}
