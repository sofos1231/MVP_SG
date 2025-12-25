import { Controller, Get, Post, HttpCode, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../../auth/guards/auth.guard';
import { EntitlementsService } from '../services/entitlements.service';

/**
 * SG_LOCK: ENTITLEMENTS_CONTROLLER_V15
 * Chunk 5: Entitlements management endpoints
 * ENVIRONMENT_CONTRACT_V1: All responses use canonical envelopes (via ResponseInterceptor)
 *
 * Endpoints:
 * - GET /v1/entitlements → Get all active entitlements
 * - GET /v1/entitlements/status → Get current entitlement status (simplified)
 * - POST /v1/entitlements/refresh → Trigger re-evaluation of entitlements
 */

@Controller('entitlements')
export class EntitlementsController {
  constructor(private readonly entitlementsService: EntitlementsService) {
    console.log('[EntitlementsController] Constructor:', {
      hasService: !!entitlementsService,
      serviceType: typeof entitlementsService,
      serviceName: entitlementsService?.constructor?.name,
    });
  }

  /**
   * GET /v1/entitlements
   * Get all active entitlements for current user
   * Returns: { entitlements: [{ key, active, expiresAt }] }
   */
  @Get()
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getEntitlements(@Request() req: AuthenticatedRequest) {
    const status = await this.entitlementsService.getEntitlementStatus(req.user.id);

    const entitlements = status.entitlements.map((key) => ({
      key,
      active: true,
      expiresAt: status.expiresAt ? status.expiresAt.toISOString() : null,
    }));

    return { entitlements };
  }

  /**
   * GET /v1/entitlements/status
   * Get current entitlement status (simplified)
   * Returns: { isPremium, expiresAt }
   */
  @Get('status')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async getStatus(@Request() req: AuthenticatedRequest) {
    const status = await this.entitlementsService.getEntitlementStatus(req.user.id);

    return {
      isPremium: status.isPremium,
      expiresAt: status.expiresAt ? status.expiresAt.toISOString() : null,
    };
  }

  /**
   * POST /v1/entitlements/refresh
   * Trigger re-evaluation of entitlements
   * Returns: { isPremium, expiresAt }
   */
  @Post('refresh')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async refresh(@Request() req: AuthenticatedRequest) {
    const status = await this.entitlementsService.getEntitlementStatus(req.user.id);

    return {
      isPremium: status.isPremium,
      expiresAt: status.expiresAt ? status.expiresAt.toISOString() : null,
    };
  }
}
