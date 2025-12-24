import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * SG_LOCK: PRISMA_SERVICE_V15
 * Chunk 3: Database foundation service
 * ENVIRONMENT_CONTRACT_V1: Single Prisma client instance with lifecycle hooks
 *
 * Purpose:
 * - Provides a singleton Prisma client for the entire app
 * - Handles connection on module init
 * - Graceful shutdown on module destroy
 */

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  /**
   * Connect to database when module initializes
   */
  async onModuleInit() {
    await this.$connect();
  }

  /**
   * Disconnect from database when module destroys (graceful shutdown)
   */
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
