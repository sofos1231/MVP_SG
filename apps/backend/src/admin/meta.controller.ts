import { Controller, Get, Inject } from '@nestjs/common';
import { MetaService } from './meta.service';
import { AdminMetaDataDto } from './dto/admin-meta-response.dto';

/**
 * SocialGym V15 - Chunk 06
 * Meta Controller - Admin endpoints for content meta configurations
 * GET /v1/admin/meta - Returns all admin meta data
 */
@Controller('admin')
export class MetaController {
  constructor(@Inject(MetaService) private readonly metaService: MetaService) {}

  /**
   * GET /v1/admin/meta
   * Returns all admin meta configurations
   * Auth: Required (future - admin role check)
   * Per Mermaid L4 ADMIN_META
   */
  @Get('meta')
  async getAdminMeta(): Promise<AdminMetaDataDto> {
    return await this.metaService.getAdminMeta();
  }
}
