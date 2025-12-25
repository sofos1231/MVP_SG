import { Controller, Get, Inject } from '@nestjs/common';
import { CatalogService } from './catalog.service';
import { CatalogPracticeDataDto } from './dto/catalog-practice-response.dto';

/**
 * SocialGym V15 - Chunk 06
 * Catalog Controller - Public endpoints for practice hub catalog
 * GET /v1/catalog/practice - Returns categories, missions, and defaults
 */
@Controller('catalog')
export class CatalogController {
  constructor(@Inject(CatalogService) private readonly catalogService: CatalogService) {}

  /**
   * GET /v1/catalog/practice
   * Returns practice hub catalog data (categories, missions, defaults)
   * Auth: Not required (public catalog for onboarding)
   * Per Mermaid END_TO_END_TRACE_V6 T1
   */
  @Get('practice')
  async getPracticeCatalog(): Promise<CatalogPracticeDataDto> {
    return await this.catalogService.getPracticeCatalog();
  }
}
