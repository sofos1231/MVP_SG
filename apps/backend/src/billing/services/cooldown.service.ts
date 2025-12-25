import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { EntitlementsService } from './entitlements.service';

/**
 * SG_LOCK: COOLDOWN_SERVICE_V15
 * Chunk 5: Mission start cooldown enforcement
 * ENVIRONMENT_CONTRACT_V1: Server-authoritative cooldown checks
 *
 * Cooldown Rules (FREE tier only):
 * - PRACTICE_HUB: max 2 mission starts per rolling 24 hours
 * - TINDER_SWIPE: max 1 mission start per rolling 72 hours
 * - FREEPLAY: no cooldown (unlimited)
 *
 * PREMIUM tier: unlimited starts (no cooldowns)
 *
 * Implementation:
 * - Uses Session.startedAt to count mission starts in rolling window
 * - assertCanStart() throws CooldownActiveException if limit reached
 * - Returns retryAfterSec for client display
 */

export type MissionMode = 'PRACTICE_HUB' | 'TINDER_SWIPE' | 'FREEPLAY';

export interface CooldownConfig {
  maxStarts: number; // Max starts in window (FREE tier)
  windowHours: number; // Rolling window duration in hours
}

const COOLDOWN_CONFIGS: Record<MissionMode, CooldownConfig | null> = {
  PRACTICE_HUB: { maxStarts: 2, windowHours: 24 },
  TINDER_SWIPE: { maxStarts: 1, windowHours: 72 },
  FREEPLAY: null, // No cooldown
};

@Injectable()
export class CooldownService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly entitlementsService: EntitlementsService,
  ) {}

  /**
   * Assert that user can start a mission in the given mode
   * Throws CooldownActiveException if cooldown limit reached (FREE tier only)
   * PREMIUM users bypass all cooldowns
   */
  async assertCanStart(userId: string, mode: MissionMode): Promise<void> {
    // Check if user is premium
    const entitlementStatus = await this.entitlementsService.getEntitlementStatus(userId);

    if (entitlementStatus.isPremium) {
      // Premium users bypass cooldowns
      return;
    }

    // FREE tier: enforce cooldowns
    const config = COOLDOWN_CONFIGS[mode];

    if (!config) {
      // No cooldown for this mode (e.g., FREEPLAY)
      return;
    }

    // Calculate window start time
    const windowStart = new Date();
    windowStart.setHours(windowStart.getHours() - config.windowHours);

    // Count mission starts in rolling window
    const startCount = await this.prisma.session.count({
      where: {
        userId,
        mode,
        startedAt: {
          gte: windowStart,
        },
      },
    });

    if (startCount >= config.maxStarts) {
      // Cooldown limit reached
      const retryAfterSec = await this.calculateRetryAfter(userId, mode, config);

      throw new CooldownActiveException(mode, retryAfterSec);
    }
  }

  /**
   * Calculate seconds until cooldown expires
   * Finds oldest session in window and calculates time until it exits window
   */
  private async calculateRetryAfter(
    userId: string,
    mode: MissionMode,
    config: CooldownConfig,
  ): Promise<number> {
    const windowStart = new Date();
    windowStart.setHours(windowStart.getHours() - config.windowHours);

    // Find oldest session in window
    const oldestSession = await this.prisma.session.findFirst({
      where: {
        userId,
        mode,
        startedAt: {
          gte: windowStart,
        },
      },
      orderBy: {
        startedAt: 'asc',
      },
      select: {
        startedAt: true,
      },
    });

    if (!oldestSession) {
      return 0;
    }

    // Calculate when oldest session will exit the window
    const expiryTime = new Date(oldestSession.startedAt);
    expiryTime.setHours(expiryTime.getHours() + config.windowHours);

    const now = new Date();
    const retryAfterMs = expiryTime.getTime() - now.getTime();

    return Math.max(0, Math.floor(retryAfterMs / 1000)); // Convert to seconds
  }

  /**
   * Get cooldown status for a user and mode
   * Returns current usage and time until next available start
   */
  async getCooldownStatus(userId: string, mode: MissionMode): Promise<{
    cooldownActive: boolean;
    currentStarts: number;
    maxStarts: number;
    retryAfterSec: number;
    isPremium: boolean;
  }> {
    // Check if user is premium
    const entitlementStatus = await this.entitlementsService.getEntitlementStatus(userId);

    if (entitlementStatus.isPremium) {
      // Premium users have no cooldowns
      return {
        cooldownActive: false,
        currentStarts: 0,
        maxStarts: Infinity,
        retryAfterSec: 0,
        isPremium: true,
      };
    }

    const config = COOLDOWN_CONFIGS[mode];

    if (!config) {
      // No cooldown for this mode
      return {
        cooldownActive: false,
        currentStarts: 0,
        maxStarts: Infinity,
        retryAfterSec: 0,
        isPremium: false,
      };
    }

    // Calculate window start time
    const windowStart = new Date();
    windowStart.setHours(windowStart.getHours() - config.windowHours);

    // Count mission starts in rolling window
    const currentStarts = await this.prisma.session.count({
      where: {
        userId,
        mode,
        startedAt: {
          gte: windowStart,
        },
      },
    });

    const cooldownActive = currentStarts >= config.maxStarts;
    const retryAfterSec = cooldownActive
      ? await this.calculateRetryAfter(userId, mode, config)
      : 0;

    return {
      cooldownActive,
      currentStarts,
      maxStarts: config.maxStarts,
      retryAfterSec,
      isPremium: false,
    };
  }
}

/**
 * Custom exception for cooldown enforcement
 */
export class CooldownActiveException extends BadRequestException {
  constructor(mode: MissionMode, retryAfterSec: number) {
    const modeLabel = mode === 'PRACTICE_HUB' ? 'Practice Hub' : 'Tinder Swipe';
    const message = `You've reached the free limit for ${modeLabel}. Upgrade to Premium for unlimited access.`;

    super({
      code: 'COOLDOWN_ACTIVE',
      message,
      retryAfterSec,
      paywallReason: `${mode}_COOLDOWN`,
      sku: 'premium_monthly',
    });
  }
}
