import { Injectable, BadRequestException, Inject } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * SG_LOCK: ENTITLEMENTS_SERVICE_V15
 * Chunk 5: RevenueCat entitlement management  
 * ENVIRONMENT_CONTRACT_V1: Server-authoritative premium status derivation
 *
 * Responsibilities:
 * - Derive isPremium from User.entitlementTier + User.premiumUntilUtc
 * - Entitlement key is locked to "premium"
 * - Sync RevenueCat state to User model
 * - Provide helpers for guards (assertPremium, getEntitlementStatus)
 *
 * Premium Rules:
 * - entitlementTier === "PREMIUM" AND (premiumUntilUtc === null OR premiumUntilUtc > now)
 * - FREE tier: entitlementTier === "FREE" OR premiumUntilUtc < now
 */

export interface EntitlementStatus {
  isPremium: boolean;
  tier: 'FREE' | 'PREMIUM';
  expiresAt: Date | null; // null = lifetime or FREE
  entitlements: string[]; // ["premium"] or []
}

@Injectable()
export class EntitlementsService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /**
   * Get entitlement status for a user
   * AUTHORITATIVE: Derives premium from stored state
   */
  async getEntitlementStatus(userId: string): Promise<EntitlementStatus> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        entitlementTier: true,
        premiumUntilUtc: true,
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const now = new Date();
    const isPremium = this.derivePremiumStatus(user.entitlementTier, user.premiumUntilUtc, now);
    const tier: 'FREE' | 'PREMIUM' = isPremium ? 'PREMIUM' : 'FREE';
    const entitlements = isPremium ? ['premium'] : [];

    return {
      isPremium,
      tier,
      expiresAt: isPremium && user.premiumUntilUtc ? user.premiumUntilUtc : null,
      entitlements,
    };
  }

  /**
   * Derive premium status from stored fields
   * LOCKED LOGIC:
   * - PREMIUM tier + (null expiry OR future expiry) = premium
   * - Otherwise = free
   */
  private derivePremiumStatus(
    entitlementTier: string,
    premiumUntilUtc: Date | null,
    now: Date,
  ): boolean {
    if (entitlementTier !== 'PREMIUM') {
      return false;
    }

    // Null expiry = lifetime premium
    if (premiumUntilUtc === null) {
      return true;
    }

    // Check if premium has expired
    return premiumUntilUtc > now;
  }

  /**
   * Assert that user has premium entitlement
   * Throws PaywallRequiredException if not premium
   */
  async assertPremium(userId: string): Promise<void> {
    const status = await this.getEntitlementStatus(userId);

    if (!status.isPremium) {
      throw new PaywallRequiredException('This feature requires Premium');
    }
  }

  /**
   * Sync RevenueCat entitlement state from client SDK
   * Updates User.entitlementTier and User.premiumUntilUtc
   */
  async syncRevenueCatEntitlements(
    userId: string,
    _appUserId: string,
    entitlements: Record<string, { expiresDate: string | null; productIdentifier: string }>,
  ): Promise<EntitlementStatus> {
    // Extract "premium" entitlement
    const premiumEntitlement = entitlements['premium'];

    if (!premiumEntitlement) {
      // No premium entitlement -> set FREE
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          entitlementTier: 'FREE',
          premiumUntilUtc: null,
        },
      });
    } else {
      // Has premium entitlement -> set PREMIUM + expiry
      const expiresAt = premiumEntitlement.expiresDate
        ? new Date(premiumEntitlement.expiresDate)
        : null;

      await this.prisma.user.update({
        where: { id: userId },
        data: {
          entitlementTier: 'PREMIUM',
          premiumUntilUtc: expiresAt,
        },
      });
    }

    // Return updated status
    return this.getEntitlementStatus(userId);
  }

  /**
   * Process RevenueCat webhook event
   * Updates User entitlement based on webhook event
   */
  async processRevenueCatWebhook(event: {
    id: string;
    type: string;
    app_user_id: string;
    product_id: string;
    entitlement_ids: string[];
    period_type: string;
    purchased_at_ms: number;
    expiration_at_ms: number | null;
  }): Promise<void> {
    // Find user by email (assuming app_user_id is email)
    // NOTE: RevenueCat app_user_id mapping depends on auth setup
    const user = await this.prisma.user.findUnique({
      where: { email: event.app_user_id },
    });

    if (!user) {
      // User not found - log and return (webhook for unknown user)
      console.warn(`[EntitlementsService] Webhook for unknown user: ${event.app_user_id}`);
      return;
    }

    // Check if event already processed (idempotency)
    const existingEvent = await this.prisma.userEntitlementEvent.findUnique({
      where: { rcEventId: event.id },
    });

    if (existingEvent) {
      // Event already processed
      return;
    }

    // Store event for audit trail
    await this.prisma.userEntitlementEvent.create({
      data: {
        userId: user.id,
        rcEventId: event.id,
        rcEventType: event.type,
        appUserId: event.app_user_id,
        productId: event.product_id,
        entitlement: 'premium', // Locked entitlement key
        expiresAtUtc: event.expiration_at_ms ? new Date(event.expiration_at_ms) : null,
      },
    });

    // Update user entitlement based on event type
    const hasPremiumEntitlement = event.entitlement_ids.includes('premium');

    if (hasPremiumEntitlement) {
      // Grant premium
      const expiresAt = event.expiration_at_ms ? new Date(event.expiration_at_ms) : null;

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          entitlementTier: 'PREMIUM',
          premiumUntilUtc: expiresAt,
        },
      });
    } else {
      // Revoke premium (cancellation/expiration)
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          entitlementTier: 'FREE',
          premiumUntilUtc: null,
        },
      });
    }
  }
}

/**
 * Custom exception for paywall triggers
 */
export class PaywallRequiredException extends BadRequestException {
  constructor(message: string = 'Premium feature requires upgrade') {
    super({
      code: 'PAYWALL_REQUIRED',
      message,
      paywallReason: 'FEATURE_GATED',
      sku: 'premium_monthly',
    });
  }
}
