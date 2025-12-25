import { Test, TestingModule } from '@nestjs/testing';
import { EntitlementsService, PaywallRequiredException } from '../entitlements.service';
import { PrismaService } from '../../../common/prisma/prisma.service';

/**
 * SG_LOCK: ENTITLEMENTS_SERVICE_TESTS_V15
 * Chunk 5: Entitlements service unit tests
 * ENVIRONMENT_CONTRACT_V1: Test premium derivation logic
 *
 * Tests:
 * - Premium with null expiry (lifetime)
 * - Premium with future expiry (active)
 * - Premium with past expiry (expired -> FREE)
 * - FREE tier (no premium)
 */

describe('EntitlementsService', () => {
  let service: EntitlementsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntitlementsService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            userEntitlementEvent: {
              findUnique: jest.fn(),
              create: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<EntitlementsService>(EntitlementsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('getEntitlementStatus', () => {
    it('should return PREMIUM for user with PREMIUM tier and null expiry (lifetime)', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: 'user-123',
        entitlementTier: 'PREMIUM',
        premiumUntilUtc: null, // Lifetime premium
      } as any);

      const status = await service.getEntitlementStatus('user-123');

      expect(status.isPremium).toBe(true);
      expect(status.tier).toBe('PREMIUM');
      expect(status.expiresAt).toBeNull();
      expect(status.entitlements).toEqual(['premium']);
    });

    it('should return PREMIUM for user with PREMIUM tier and future expiry', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 30); // 30 days from now

      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: 'user-123',
        entitlementTier: 'PREMIUM',
        premiumUntilUtc: futureDate,
      } as any);

      const status = await service.getEntitlementStatus('user-123');

      expect(status.isPremium).toBe(true);
      expect(status.tier).toBe('PREMIUM');
      expect(status.expiresAt).toEqual(futureDate);
      expect(status.entitlements).toEqual(['premium']);
    });

    it('should return FREE for user with PREMIUM tier but past expiry (expired)', async () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1); // 1 day ago (expired)

      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: 'user-123',
        entitlementTier: 'PREMIUM',
        premiumUntilUtc: pastDate,
      } as any);

      const status = await service.getEntitlementStatus('user-123');

      expect(status.isPremium).toBe(false);
      expect(status.tier).toBe('FREE');
      expect(status.expiresAt).toBeNull();
      expect(status.entitlements).toEqual([]);
    });

    it('should return FREE for user with FREE tier', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: 'user-123',
        entitlementTier: 'FREE',
        premiumUntilUtc: null,
      } as any);

      const status = await service.getEntitlementStatus('user-123');

      expect(status.isPremium).toBe(false);
      expect(status.tier).toBe('FREE');
      expect(status.expiresAt).toBeNull();
      expect(status.entitlements).toEqual([]);
    });
  });

  describe('assertPremium', () => {
    it('should throw PaywallRequiredException for FREE user', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: 'user-123',
        entitlementTier: 'FREE',
        premiumUntilUtc: null,
      } as any);

      await expect(service.assertPremium('user-123')).rejects.toThrow(PaywallRequiredException);
    });

    it('should not throw for PREMIUM user', async () => {
      jest.spyOn(prisma.user, 'findUnique').mockResolvedValue({
        id: 'user-123',
        entitlementTier: 'PREMIUM',
        premiumUntilUtc: null,
      } as any);

      await expect(service.assertPremium('user-123')).resolves.not.toThrow();
    });
  });
});
