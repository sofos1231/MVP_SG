import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

/**
 * SG_LOCK: PRISMA_MODULE_V15
 * Chunk 3: Global Prisma module
 * ENVIRONMENT_CONTRACT_V1: Prisma service available globally
 *
 * Note: @Global() makes PrismaService available to all modules without explicit import
 */

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
