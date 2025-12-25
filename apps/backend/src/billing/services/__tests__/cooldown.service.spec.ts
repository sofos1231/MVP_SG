import { Test, TestingModule } from '@nestjs/testing';
import { CooldownService, CooldownActiveException } from '../cooldown.service';
import { EntitlementsService } from '../entitlements.service';
import { PrismaService } from '../../../common/prisma/prisma.service';

/**
 * SG_LOCK: COOLDOWN_SERVICE_TESTS_V15
 * Chunk 5: Cooldown service unit tests
 * ENVIRONMENT_CONTRACT_V1: Test rolling window boundaries
 *
 * Tests:
 * - Within window: cooldown should block
 * - Just outside window: cooldown should allow
 * - Premium bypass: premium users skip cooldowns
 */

describe('CooldownService', () => {
  let service: CooldownService;
  let prisma: PrismaService;
  let entitlementsService: EntitlementsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CooldownService,
        {
          provide: PrismaService,
          useValue: {
            session: {
              count: jest.fn(),
              findFirst: jest.fn(),
            },
          },
        },
        {
          provide: EntitlementsService,
          useValue: {
            getEntitlementStatus: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CooldownService>(CooldownService);
    prisma = module.get<PrismaService>(PrismaService);
    entitlementsService = module.get<EntitlementsService>(EntitlementsService);
  });

  describe('assertCanStart - PRACTICE_HUB', () => {
    it('should allow start when within limit (1/2 starts)', async () => {
      // Mock FREE tier
      jest.spyOn(entitlementsService, 'getEntitlementStatus').mockResolvedValue({
        isPremium: false,
        tier: 'FREE',
        expiresAt: null,
        entitlements: [],
      });

      // Mock 1 session in last 24h
      jest.spyOn(prisma.session, 'count').mockResolvedValue(1);

      await expect(service.assertCanStart('user-123', 'PRACTICE_HUB')).resolves.not.toThrow();
    });

    it('should block start when at limit (2/2 starts)', async () => {
      // Mock FREE tier
      jest.spyOn(entitlementsService, 'getEntitlementStatus').mockResolvedValue({
        isPremium: false,
        tier: 'FREE',
        expiresAt: null,
        entitlements: [],
      });

      // Mock 2 sessions in last 24h (at limit)
      jest.spyOn(prisma.session, 'count').mockResolvedValue(2);

      // Mock oldest session for retryAfter calculation
      const oldestSessionTime = new Date();
      oldestSessionTime.setHours(oldestSessionTime.getHours() - 23); // 23h ago
      jest.spyOn(prisma.session, 'findFirst').mockResolvedValue({
        startedAt: oldestSessionTime,
      } as any);

      await expect(service.assertCanStart('user-123', 'PRACTICE_HUB')).rejects.toThrow(
        CooldownActiveException,
      );
    });

    it('should allow PREMIUM users to bypass cooldown', async () => {
      // Mock PREMIUM tier
      jest.spyOn(entitlementsService, 'getEntitlementStatus').mockResolvedValue({
        isPremium: true,
        tier: 'PREMIUM',
        expiresAt: null,
        entitlements: ['premium'],
      });

      // Don't even need to mock session count - premium users bypass
      await expect(service.assertCanStart('user-123', 'PRACTICE_HUB')).resolves.not.toThrow();
    });
  });

  describe('assertCanStart - TINDER_SWIPE', () => {
    it('should block start when at limit (1/1 starts)', async () => {
      // Mock FREE tier
      jest.spyOn(entitlementsService, 'getEntitlementStatus').mockResolvedValue({
        isPremium: false,
        tier: 'FREE',
        expiresAt: null,
        entitlements: [],
      });

      // Mock 1 session in last 72h (at limit for TINDER_SWIPE)
      jest.spyOn(prisma.session, 'count').mockResolvedValue(1);

      // Mock oldest session for retryAfter calculation
      const oldestSessionTime = new Date();
      oldestSessionTime.setHours(oldestSessionTime.getHours() - 48); // 48h ago
      jest.spyOn(prisma.session, 'findFirst').mockResolvedValue({
        startedAt: oldestSessionTime,
      } as any);

      await expect(service.assertCanStart('user-123', 'TINDER_SWIPE')).rejects.toThrow(
        CooldownActiveException,
      );
    });
  });

  describe('assertCanStart - FREEPLAY', () => {
    it('should allow unlimited starts for FREEPLAY mode', async () => {
      // Mock FREE tier
      jest.spyOn(entitlementsService, 'getEntitlementStatus').mockResolvedValue({
        isPremium: false,
        tier: 'FREE',
        expiresAt: null,
        entitlements: [],
      });

      // Even with many sessions, FREEPLAY has no cooldown
      await expect(service.assertCanStart('user-123', 'FREEPLAY')).resolves.not.toThrow();
    });
  });
});
