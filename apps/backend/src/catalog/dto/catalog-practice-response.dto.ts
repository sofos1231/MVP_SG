/**
 * SocialGym V15 - Chunk 06
 * DTO for GET /v1/catalog/practice response
 * LOCKED - Matches canonical contract from Mermaid END_TO_END_TRACE_V6 T1
 */

export interface MetaDto {
  metaRevision: string; // bigint as string numeric
  versionHash: string; // 'rev_' + metaRevision
}

export interface CategoryDto {
  code: string;
  name: string;
  description: string;
  difficulty: string; // EASY | MEDIUM | HARD | ELITE
  displayOrder: number;
}

export interface MissionDto {
  id: string;
  categoryCode: string;
  title: string;
  description: string;
  difficulty: string; // EASY | MEDIUM | HARD | ELITE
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

export interface DefaultsDto {
  personas: PersonaDto[];
  locations: LocationDto[];
  objectives: ObjectiveDto[];
  aiStyles: AiStyleDto[];
}

export interface CatalogPracticeDataDto {
  meta: MetaDto;
  categories: CategoryDto[];
  missions: MissionDto[];
  defaults: DefaultsDto;
}
