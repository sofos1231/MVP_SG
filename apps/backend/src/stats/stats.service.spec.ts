/**
 * SocialGym V15 - Stats Service Tests
 * Lane D: Stats Home + Overview
 */

import { Test, TestingModule } from '@nestjs/testing';
import { StatsService } from './stats.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { PromptSurfacesService } from '../prompt-surfaces/prompt-surfaces.service';

describe('StatsService', () => {
  let service: StatsService;

  const mockPrismaService = {
    userStats: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  const mockPromptSurfacesService = {
    renderSurface: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StatsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: PromptSurfacesService, useValue: mockPromptSurfacesService },
      ],
    }).compile();

    service = module.get<StatsService>(StatsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getStatsOverview', () => {
    it('should return stats overview for existing user', async () => {
      const mockStats = {
        id: 'stats1',
        userId: 'user1',
        totalMissions: 10,
        passedMissions: 8,
        totalXp: 1000,
        level: 5,
        coins: 500,
        gems: 50,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.getStatsOverview('user1', false);

      expect(result).toEqual({
        xp: 1000,
        level: 5,
        coins: 500,
        gems: 50,
        totalMissions: 10,
        passedMissions: 8,
        socialScore: null, // < 20 passed missions
        socialScoreGrade: null,
        premiumTiles: undefined,
      });
    });

    it('should create stats if missing and return default values', async () => {
      mockPrismaService.userStats.findUnique.mockResolvedValue(null);
      const newStats = {
        id: 'stats1',
        userId: 'user1',
        totalMissions: 0,
        passedMissions: 0,
        totalXp: 0,
        level: 1,
        coins: 0,
        gems: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockPrismaService.userStats.create.mockResolvedValue(newStats);

      const result = await service.getStatsOverview('user1', false);

      expect(result).toEqual({
        xp: 0,
        level: 1,
        coins: 0,
        gems: 0,
        totalMissions: 0,
        passedMissions: 0,
        socialScore: null,
        socialScoreGrade: null,
        premiumTiles: undefined,
      });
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

      const result = await service.getStatsOverview('user1', false);

      expect(result.socialScore).toBeNull();
      expect(result.socialScoreGrade).toBeNull();
    });

    it('should include premiumTiles for premium users', async () => {
      const mockStats = {
        id: 'stats1',
        userId: 'user1',
        totalMissions: 10,
        passedMissions: 8,
        totalXp: 1000,
        level: 5,
        coins: 500,
        gems: 50,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.userStats.findUnique.mockResolvedValue(mockStats);

      const result = await service.getStatsOverview('user1', true);

      expect(result.premiumTiles).toEqual({});
    });
  });
});
