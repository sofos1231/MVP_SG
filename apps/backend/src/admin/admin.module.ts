import { Module } from '@nestjs/common';
import { MetaController } from './meta.controller';
import { MetaService } from './meta.service';
import { PrismaModule } from '../common/prisma/prisma.module';

/**
 * SocialGym V15 - Chunk 06
 * Admin Module - Handles admin endpoints including meta configurations
 */
@Module({
  imports: [PrismaModule],
  controllers: [MetaController],
  providers: [MetaService],
  exports: [MetaService],
})
export class AdminModule {}
