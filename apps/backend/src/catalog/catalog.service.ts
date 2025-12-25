import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  CatalogPracticeDataDto,
  MetaDto,
  CategoryDto,
  MissionDto,
  PersonaDto,
  LocationDto,
  ObjectiveDto,
  AiStyleDto,
  DefaultsDto,
} from './dto/catalog-practice-response.dto';

/**
 * SocialGym V15 - Chunk 06
 * Catalog Service - Handles fetching practice hub catalog data
 */
@Injectable()
export class CatalogService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /**
   * Get practice hub catalog (categories, missions, defaults)
   * Used by GET /v1/catalog/practice
   */
  async getPracticeCatalog(): Promise<CatalogPracticeDataDto> {
    // Get or create meta revision state
    let metaState = await this.prisma.adminMetaState.findUnique({
      where: { id: 'singleton' },
    });

    if (!metaState) {
      // Initialize meta state if not exists
      metaState = await this.prisma.adminMetaState.create({
        data: {
          id: 'singleton',
          metaRevision: BigInt(1),
        },
      });
    }

    // Fetch all entities in parallel
    const [categories, missions, personas, locations, objectives, aiStyles] =
      await Promise.all([
        this.prisma.category.findMany({
          orderBy: { displayOrder: 'asc' },
        }),
        this.prisma.missionTemplate.findMany({
          orderBy: [{ categoryCode: 'asc' }, { displayOrder: 'asc' }],
        }),
        this.prisma.persona.findMany({
          orderBy: { displayOrder: 'asc' },
        }),
        this.prisma.location.findMany({
          orderBy: { displayOrder: 'asc' },
        }),
        this.prisma.objective.findMany({
          orderBy: { displayOrder: 'asc' },
        }),
        this.prisma.aiStyle.findMany({
          orderBy: { displayOrder: 'asc' },
        }),
      ]);

    // Map to DTOs
    const categoryDtos: CategoryDto[] = categories.map((cat) => ({
      code: cat.code,
      name: cat.name,
      description: cat.description,
      difficulty: cat.difficulty,
      displayOrder: cat.displayOrder,
    }));

    const missionDtos: MissionDto[] = missions.map((mission) => ({
      id: mission.id,
      categoryCode: mission.categoryCode,
      title: mission.title,
      description: mission.description,
      difficulty: mission.difficulty,
      displayOrder: mission.displayOrder,
    }));

    const personaDtos: PersonaDto[] = personas.map((persona) => ({
      code: persona.code,
      name: persona.name,
      description: persona.description,
      displayOrder: persona.displayOrder,
    }));

    const locationDtos: LocationDto[] = locations.map((loc) => ({
      code: loc.code,
      name: loc.name,
      description: loc.description,
      displayOrder: loc.displayOrder,
    }));

    const objectiveDtos: ObjectiveDto[] = objectives.map((obj) => ({
      code: obj.code,
      name: obj.name,
      description: obj.description,
      displayOrder: obj.displayOrder,
    }));

    const aiStyleDtos: AiStyleDto[] = aiStyles.map((style) => ({
      code: style.code,
      name: style.name,
      description: style.description,
      displayOrder: style.displayOrder,
    }));

    const defaults: DefaultsDto = {
      personas: personaDtos,
      locations: locationDtos,
      objectives: objectiveDtos,
      aiStyles: aiStyleDtos,
    };

    const metaRevisionStr = metaState.metaRevision.toString();
    const versionHash = `rev_${metaRevisionStr}`;

    const meta: MetaDto = {
      metaRevision: metaRevisionStr,
      versionHash,
    };

    return {
      meta,
      categories: categoryDtos,
      missions: missionDtos,
      defaults,
    };
  }
}
