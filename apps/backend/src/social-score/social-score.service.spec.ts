/**
 * SocialGym V15 - Social Score Service Tests
 * Lane D: Social Score + Weekly Leaderboard
 */

import { Test, TestingModule } from '@nestjs/testing';
import { SocialScoreService } from './social-score.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { StatsReasonCode } from '@socialgym/contracts';

describe('SocialScoreService', () => {
  let service: SocialScoreService;

  const mockPrismaService = {
    userStats: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SocialScoreService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<SocialScoreService>(SocialScoreService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getSocialScore', () => {
    it('should return null socialScore when user has no stats', async () => {
      mockPrismaService.userStats.findUnique.mockResolvedValue(null);

      const result = await service.getSocialScore('user1');

      expect(result.socialScore).toBeNull();
      expect(result.grade).toBeNull();
      expect(result.eligibilityProgress.passedCount).toBe(0);
      expect(result.eligibilityProgress.required).toBe(20);
    });

    it('should return null socialScore when passedMissions < 20', async () => {
      const mockStats = {
        id: 'stats1',
        userId: 'user1',
        totalMissions: 15,
        passedMissions: 15,
        totalXp: 1500,
        level: 7,
        coins: 750,
        gems: 75,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.getSocialScore('user1');

      expect(result.socialScore).toBeNull();
      expect(result.grade).toBeNull();
      expect(result.eligibilityProgress.passedCount).toBe(15);
      expect(result.eligibilityProgress.required).toBe(20);
    });

    it('should return null socialScore when passedMissions >= 20 but mission outcome data missing (Lane B dependency)', async () => {
      const mockStats = {
        id: 'stats1',
        userId: 'user1',
        totalMissions: 25,
        passedMissions: 22,
        totalXp: 2500,
        level: 10,
        coins: 1250,
        gems: 125,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.getSocialScore('user1');

      // Even with >= 20 passed missions, score is null due to missing mission outcome data
      expect(result.socialScore).toBeNull();
      expect(result.grade).toBeNull();
      expect(result.eligibilityProgress.passedCount).toBe(22);
      expect(result.eligibilityProgress.required).toBe(20);
    });

    it('should include weekly leaderboard structure', async () => {
      const mockStats = {
        id: 'stats1',
        userId: 'user1',
        totalMissions: 10,
        passedMissions: 5,
        totalXp: 1000,
        level: 5,
        coins: 500,
        gems: 50,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.getSocialScore('user1');

      expect(result.weeklyLeaderboard).toHaveProperty('top50');
      expect(result.weeklyLeaderboard).toHaveProperty('userRank');
      expect(result.weeklyLeaderboard).toHaveProperty('userScore');
      expect(result.weeklyLeaderboard).toHaveProperty('weekEndsAt');
      expect(Array.isArray(result.weeklyLeaderboard.top50)).toBe(true);
    });

    it('should include reward amounts', async () => {
      const mockStats = {
        id: 'stats1',
        userId: 'user1',
        totalMissions: 10,
        passedMissions: 5,
        totalXp: 1000,
        level: 5,
        coins: 500,
        gems: 50,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.getSocialScore('user1');

      expect(result.rewards.rank1).toEqual({ coins: 1000, gems: 50 });
      expect(result.rewards.rank2).toEqual({ coins: 500, gems: 25 });
      expect(result.rewards.rank3).toEqual({ coins: 250, gems: 10 });
    });
  });

  describe('getWeeklyLeaderboard', () => {
    it('should return empty leaderboard with reason code (Lane B dependency)', async () => {
      const result = await service.getWeeklyLeaderboard();

      expect(result.top50).toEqual([]);
      expect(result.userRank).toBeNull();
      expect(result.userScore).toBeNull();
      expect(result.weekEndsAt).toBeDefined();
      expect(result.reasonCodes).toContain(StatsReasonCode.MISSING_MISSION_OUTCOME_DATA);
    });
  });
});
