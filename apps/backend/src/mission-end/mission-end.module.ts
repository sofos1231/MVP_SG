/**
 * SocialGym V15 - Mission End Module
 * Lane D: Mission End Summary
 */

import { Module } from '@nestjs/common';
import { MissionEndController } from './mission-end.controller';
import { MissionEndService } from './mission-end.service';
import { PrismaModule } from '../common/prisma/prisma.module';
import { PromptSurfacesModule } from '../prompt-surfaces/prompt-surfaces.module';

@Module({
  imports: [PrismaModule, PromptSurfacesModule],
  controllers: [MissionEndController],
  providers: [MissionEndService],
  exports: [MissionEndService],
})
export class MissionEndModule {}
