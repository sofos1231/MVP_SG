/**
 * SocialGym V15 - Prompt Surfaces Module
 * Lane D: Prompt surfaces engine
 */

import { Module } from '@nestjs/common';
import { PromptSurfacesService } from './prompt-surfaces.service';

@Module({
  providers: [PromptSurfacesService],
  exports: [PromptSurfacesService],
})
export class PromptSurfacesModule {}
