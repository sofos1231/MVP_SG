import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { MetaController } from './meta.controller';
import { MetaService } from './meta.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { ResponseInterceptor } from '../common/interceptors/response.interceptor';

/**
 * SocialGym V15 - Chunk 06
 * Admin Meta Controller E2E Tests
 * Tests HTTP envelope shape with ResponseInterceptor
 */
describe('MetaController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MetaController],
      providers: [MetaService, PrismaService],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalInterceptors(new ResponseInterceptor());
    await app.init();

    prisma = module.get<PrismaService>(PrismaService);

    // Cleanup: ensure clean state before each test
    await prisma.missionTemplate.deleteMany();
    await prisma.categoryDefault.deleteMany();
    await prisma.category.deleteMany();
    await prisma.persona.deleteMany();
    await prisma.location.deleteMany();
    await prisma.objective.deleteMany();
    await prisma.aiStyle.deleteMany();
    await prisma.ruleset.deleteMany();
    await prisma.adminMetaState.deleteMany();
  });

  afterEach(async () => {
    // Cleanup: delete all test data
    await prisma.missionTemplate.deleteMany();
    await prisma.categoryDefault.deleteMany();
    await prisma.category.deleteMany();
    await prisma.persona.deleteMany();
    await prisma.location.deleteMany();
    await prisma.objective.deleteMany();
    await prisma.aiStyle.deleteMany();
    await prisma.ruleset.deleteMany();
    await prisma.adminMetaState.deleteMany();
    await app.close();
  });

  describe('GET /admin/meta', () => {
    it('should return HTTP 200 with canonical envelope and data.meta (positive test)', async () => {
      // Arrange: Create test data
      await prisma.category.create({
        data: {
          code: 'test_cat',
          name: 'Test Category',
          description: 'Test description',
          difficulty: 'EASY',
          displayOrder: 1,
        },
      });

      await prisma.ruleset.create({
        data: {
          code: 'test_ruleset',
          name: 'Test Ruleset',
          rulesJson: JSON.stringify({ test: 'data' }),
        },
      });

      // Act & Assert: HTTP request
      const response = await request(app.getHttpServer())
        .get('/admin/meta')
        .expect(200);

      const body = response.body;

      // Assert: Canonical envelope structure
      expect(body.ok).toBe(true);
      expect(body.data).toBeDefined();
      expect(body.meta).toBeDefined();
      expect(body.meta.timestamp).toBeDefined();

      // Assert: data.meta exists and has correct shape
      expect(body.data.meta).toBeDefined();
      expect(body.data.meta.metaRevision).toBeDefined();
      expect(body.data.meta.versionHash).toBeDefined();
      expect(body.data.meta.versionHash).toBe(`rev_${body.data.meta.metaRevision}`);

      // Assert: All collections are arrays
      expect(Array.isArray(body.data.categories)).toBe(true);
      expect(Array.isArray(body.data.categoryDefaults)).toBe(true);
      expect(Array.isArray(body.data.missionTemplates)).toBe(true);
      expect(Array.isArray(body.data.personas)).toBe(true);
      expect(Array.isArray(body.data.locations)).toBe(true);
      expect(Array.isArray(body.data.objectives)).toBe(true);
      expect(Array.isArray(body.data.aiStyles)).toBe(true);
      expect(Array.isArray(body.data.rulesets)).toBe(true);

      // Assert: Data content
      expect(body.data.categories.length).toBe(1);
      expect(body.data.rulesets.length).toBe(1);
      expect(body.data.rulesets[0].rulesJson).toEqual({ test: 'data' });
    });

    it('should return HTTP 200 with empty arrays when no seed data exists (empty state test)', async () => {
      // Act & Assert: Call without any data in DB
      const response = await request(app.getHttpServer())
        .get('/admin/meta')
        .expect(200);

      const body = response.body;

      // Assert: Canonical envelope
      expect(body.ok).toBe(true);
      expect(body.data).toBeDefined();

      // Assert: data.meta exists with metaRevision = '1'
      expect(body.data.meta).toBeDefined();
      expect(body.data.meta.metaRevision).toBe('1');
      expect(body.data.meta.versionHash).toBe('rev_1');

      // Assert: Empty arrays
      expect(body.data.categories).toEqual([]);
      expect(body.data.categoryDefaults).toEqual([]);
      expect(body.data.missionTemplates).toEqual([]);
      expect(body.data.personas).toEqual([]);
      expect(body.data.locations).toEqual([]);
      expect(body.data.objectives).toEqual([]);
      expect(body.data.aiStyles).toEqual([]);
      expect(body.data.rulesets).toEqual([]);
    });
  });
});
