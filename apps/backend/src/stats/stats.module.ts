/**
 * SocialGym V15 - Stats Module
 * Lane D: Stats endpoints
 */

import { Module } from '@nestjs/common';
import { StatsController } from './stats.controller';
import { StatsService } from './stats.service';
import { PrismaModule } from '../common/prisma/prisma.module';
import { PromptSurfacesModule } from '../prompt-surfaces/prompt-surfaces.module';

@Module({
  imports: [PrismaModule, PromptSurfacesModule],
  controllers: [StatsController],
  providers: [StatsService],
  exports: [StatsService],
})
export class StatsModule {}
