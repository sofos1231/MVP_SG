import { Module } from '@nestjs/common';
import { BillingModule } from '../billing/billing.module';
import { PrismaModule } from '../common/prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { SessionsController } from './sessions.controller';
import { SessionsService } from './sessions.service';

/**
 * SG_LOCK: SESSIONS_MODULE_V15
 * Chunk 5: Mission sessions module
 * ENVIRONMENT_CONTRACT_V1: Provides mission session management + cooldown enforcement
 */

@Module({
  imports: [PrismaModule, AuthModule, BillingModule],
  controllers: [SessionsController],
  providers: [SessionsService],
  exports: [SessionsService],
})
export class SessionsModule {}
