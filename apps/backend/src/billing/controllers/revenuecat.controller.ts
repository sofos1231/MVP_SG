import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Request, Headers, UnauthorizedException, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthGuard, AuthenticatedRequest } from '../../auth/guards/auth.guard';
import { EntitlementsService } from '../services/entitlements.service';
import { SyncRevenueCatDto } from '../dto/sync-revenuecat.dto';
import { RevenueCatWebhookDto } from '../dto/revenuecat-webhook.dto';

/**
 * SG_LOCK: REVENUECAT_CONTROLLER_V15
 * Chunk 5: RevenueCat integration endpoints
 * ENVIRONMENT_CONTRACT_V1: All responses use canonical envelopes (via ResponseInterceptor)
 *
 * Endpoints:
 * - POST /v1/billing/revenuecat/sync → Sync RevenueCat state from client SDK
 * - POST /v1/billing/revenuecat/webhook → RevenueCat webhook handler (with auth verification)
 * - POST /v1/billing/rc/webhook → RevenueCat webhook handler (alias)
 */

@Controller('billing')
export class RevenueCatController {
  constructor(
    private readonly entitlementsService: EntitlementsService,
    @Inject(ConfigService) private readonly configService: ConfigService,
  ) {}

  /**
   * POST /v1/billing/revenuecat/sync
   * Sync RevenueCat entitlement state from client SDK
   * Returns: { synced, isPremium, expiresAt }
   */
  @Post('revenuecat/sync')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async syncRevenueCat(
    @Request() req: AuthenticatedRequest,
    @Body() dto: SyncRevenueCatDto,
  ) {
    const status = await this.entitlementsService.syncRevenueCatEntitlements(
      req.user.id,
      dto.appUserId,
      dto.entitlements,
    );

    return {
      synced: true,
      isPremium: status.isPremium,
      expiresAt: status.expiresAt ? status.expiresAt.toISOString() : null,
    };
  }

  /**
   * POST /v1/billing/revenuecat/webhook
   * RevenueCat webhook handler (canonical path)
   * Returns: { received: true }
   *
   * Security: Validates Authorization header against REVENUECAT_WEBHOOK_SECRET
   * RevenueCat sends: Authorization: Bearer <secret>
   */
  @Post('revenuecat/webhook')
  @HttpCode(HttpStatus.OK)
  async handleRevenueCatWebhook(
    @Headers('authorization') authHeader: string,
    @Body() dto: RevenueCatWebhookDto,
  ) {
    // Verify webhook authorization
    this.verifyWebhookAuth(authHeader);

    await this.entitlementsService.processRevenueCatWebhook(dto.event);

    return { received: true };
  }

  /**
   * POST /v1/billing/rc/webhook
   * RevenueCat webhook handler (alias)
   * Returns: { received: true }
   */
  @Post('rc/webhook')
  @HttpCode(HttpStatus.OK)
  async handleRevenueCatWebhookAlias(
    @Headers('authorization') authHeader: string,
    @Body() dto: RevenueCatWebhookDto,
  ) {
    return this.handleRevenueCatWebhook(authHeader, dto);
  }

  /**
   * Verify webhook Authorization header
   * RevenueCat sends: Authorization: Bearer <secret>
   * We verify it matches REVENUECAT_WEBHOOK_SECRET from env
   *
   * Security rules:
   * - If secret not configured: reject all webhooks (fail-secure)
   * - Missing header: 401
   * - Invalid format: 401
   * - Wrong secret: 401
   * - All rejections prevent DB mutations
   */
  private verifyWebhookAuth(authHeader: string): void {
    const webhookSecret = this.configService.get<string>('REVENUECAT_WEBHOOK_SECRET');

    if (!webhookSecret) {
      // If not configured, reject all webhooks (fail-secure)
      throw new UnauthorizedException('Webhook authentication not configured');
    }

    if (!authHeader) {
      throw new UnauthorizedException('Missing Authorization header');
    }

    // RevenueCat sends: Authorization: Bearer <secret>
    const [type, token] = authHeader.split(' ');

    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Invalid Authorization header format');
    }

    if (token !== webhookSecret) {
      throw new UnauthorizedException('Invalid webhook secret');
    }
  }
}
