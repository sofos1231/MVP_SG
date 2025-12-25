import { Injectable, Inject } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import {
  AdminMetaDataDto,
  MetaDto,
  CategoryDto,
  CategoryDefaultDto,
  MissionTemplateDto,
  PersonaDto,
  LocationDto,
  ObjectiveDto,
  AiStyleDto,
  RulesetDto,
} from './dto/admin-meta-response.dto';

/**
 * SocialGym V15 - Chunk 06
 * Meta Service - Handles admin meta configuration data
 */
@Injectable()
export class MetaService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  /**
   * Get all admin meta configurations
   * Used by GET /v1/admin/meta
   */
  async getAdminMeta(): Promise<AdminMetaDataDto> {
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
    const [
      categories,
      categoryDefaults,
      missionTemplates,
      personas,
      locations,
      objectives,
      aiStyles,
      rulesets,
    ] = await Promise.all([
      this.prisma.category.findMany({
        orderBy: { displayOrder: 'asc' },
      }),
      this.prisma.categoryDefault.findMany(),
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
      this.prisma.ruleset.findMany({
        orderBy: { code: 'asc' },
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

    const categoryDefaultDtos: CategoryDefaultDto[] = categoryDefaults.map(
      (def) => ({
        categoryCode: def.categoryCode,
        defaultPersonaCode: def.defaultPersonaCode,
        defaultLocationCode: def.defaultLocationCode,
        defaultDifficultyCode: def.defaultDifficultyCode,
        defaultObjectiveCode: def.defaultObjectiveCode,
      }),
    );

    const missionTemplateDtos: MissionTemplateDto[] = missionTemplates.map(
      (mission) => ({
        id: mission.id,
        categoryCode: mission.categoryCode,
        title: mission.title,
        description: mission.description,
        difficulty: mission.difficulty,
        objectiveCode: mission.objectiveCode,
        displayOrder: mission.displayOrder,
      }),
    );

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

    const rulesetDtos: RulesetDto[] = rulesets.map((ruleset) => ({
      code: ruleset.code,
      name: ruleset.name,
      rulesJson: JSON.parse(ruleset.rulesJson),
    }));

    const metaRevisionStr = metaState.metaRevision.toString();
    const versionHash = `rev_${metaRevisionStr}`;

    const meta: MetaDto = {
      metaRevision: metaRevisionStr,
      versionHash,
    };

    return {
      meta,
      categories: categoryDtos,
      categoryDefaults: categoryDefaultDtos,
      missionTemplates: missionTemplateDtos,
      personas: personaDtos,
      locations: locationDtos,
      objectives: objectiveDtos,
      aiStyles: aiStyleDtos,
      rulesets: rulesetDtos,
    };
  }
}
