/**
 * SocialGym V15 - Chunk 06
 * DTO for GET /v1/admin/meta response
 * LOCKED - Matches canonical contract from Mermaid L4 ADMIN_META
 */

export interface MetaDto {
  metaRevision: string; // bigint as string numeric
  versionHash: string; // 'rev_' + metaRevision
}

export interface CategoryDto {
  code: string;
  name: string;
  description: string;
  difficulty: string;
  displayOrder: number;
}

export interface CategoryDefaultDto {
  categoryCode: string;
  defaultPersonaCode: string | null;
  defaultLocationCode: string | null;
  defaultDifficultyCode: string | null;
  defaultObjectiveCode: string | null;
}

export interface MissionTemplateDto {
  id: string;
  categoryCode: string;
  title: string;
  description: string;
  difficulty: string;
  objectiveCode: string | null;
  displayOrder: number;
}

export interface PersonaDto {
  code: string;
  name: string;
  description: string;
  displayOrder: number;
}

export interface LocationDto {
  code: string;
  name: string;
  description: string;
  displayOrder: number;
}

export interface ObjectiveDto {
  code: string;
  name: string;
  description: string;
  displayOrder: number;
}

export interface AiStyleDto {
  code: string;
  name: string;
  description: string;
  displayOrder: number;
}

export interface RulesetDto {
  code: string;
  name: string;
  rulesJson: object; // Parsed JSON
}

export interface AdminMetaDataDto {
  meta: MetaDto;
  categories: CategoryDto[];
  categoryDefaults: CategoryDefaultDto[];
  missionTemplates: MissionTemplateDto[];
  personas: PersonaDto[];
  locations: LocationDto[];
  objectives: ObjectiveDto[];
  aiStyles: AiStyleDto[];
  rulesets: RulesetDto[];
  // Note: scoringProfiles, microFeedbackProfiles, insightPacks,
  // promptTemplates, tinderProfiles will be added in future chunks
}
