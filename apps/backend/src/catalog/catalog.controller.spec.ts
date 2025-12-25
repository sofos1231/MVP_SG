import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { CatalogController } from './catalog.controller';
import { CatalogService } from './catalog.service';
import { PrismaService } from '../common/prisma/prisma.service';
import { ResponseInterceptor } from '../common/interceptors/response.interceptor';

/**
 * SocialGym V15 - Chunk 06
 * Catalog Controller E2E Tests
 * Tests HTTP envelope shape with ResponseInterceptor
 */
describe('CatalogController (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CatalogController],
      providers: [CatalogService, PrismaService],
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
    await prisma.adminMetaState.deleteMany();
    await app.close();
  });

  describe('GET /catalog/practice', () => {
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

      await prisma.missionTemplate.create({
        data: {
          categoryCode: 'test_cat',
          title: 'Test Mission',
          description: 'Test mission description',
          difficulty: 'EASY',
          displayOrder: 1,
        },
      });

      await prisma.persona.create({
        data: {
          code: 'test_persona',
          name: 'Test Persona',
          description: 'Test persona description',
          displayOrder: 1,
        },
      });

      // Act & Assert: HTTP request
      const response = await request(app.getHttpServer())
        .get('/catalog/practice')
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
      expect(Array.isArray(body.data.missions)).toBe(true);
      expect(body.data.defaults).toBeDefined();
      expect(Array.isArray(body.data.defaults.personas)).toBe(true);
      expect(Array.isArray(body.data.defaults.locations)).toBe(true);
      expect(Array.isArray(body.data.defaults.objectives)).toBe(true);
      expect(Array.isArray(body.data.defaults.aiStyles)).toBe(true);

      // Assert: Data content
      expect(body.data.categories.length).toBe(1);
      expect(body.data.categories[0].code).toBe('test_cat');
      expect(body.data.missions.length).toBe(1);
      expect(body.data.defaults.personas.length).toBe(1);
    });

    it('should return HTTP 200 with empty arrays when no seed data exists (empty state test)', async () => {
      // Act & Assert: Call without any data in DB
      const response = await request(app.getHttpServer())
        .get('/catalog/practice')
        .expect(200);

      const body = response.body;

      // Assert: Canonical envelope
      expect(body.ok).toBe(true);
      expect(body.data).toBeDefined();

      // Assert: data.meta exists with metaRevision = '1'
      expect(body.data.meta).toBeDefined();
      expect(body.data.meta.metaRevision).toBe('1');
      expect(body.data.meta.versionHash).toBe('rev_1');

      // Assert: Empty arrays (not 404)
      expect(body.data.categories).toEqual([]);
      expect(body.data.missions).toEqual([]);
      expect(body.data.defaults.personas).toEqual([]);
      expect(body.data.defaults.locations).toEqual([]);
      expect(body.data.defaults.objectives).toEqual([]);
      expect(body.data.defaults.aiStyles).toEqual([]);
    });
  });
});
