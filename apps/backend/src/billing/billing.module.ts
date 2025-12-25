import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../common/prisma/prisma.module';
import { EntitlementsService } from './services/entitlements.service';
import { CooldownService } from './services/cooldown.service';
import { BillingController } from './controllers/billing.controller';
import { EntitlementsController } from './controllers/entitlements.controller';
import { RevenueCatController } from './controllers/revenuecat.controller';

/**
 * SG_LOCK: BILLING_MODULE_V15
 * Chunk 5: Billing, entitlements, and cooldown management
 * ENVIRONMENT_CONTRACT_V1: Provides server-authoritative premium status + cooldown enforcement
 *
 * Exports:
 * - EntitlementsService: Premium status derivation + RevenueCat sync
 * - CooldownService: Mission start cooldown enforcement
 *
 * Controllers:
 * - BillingController: /v1/billing/me, /v1/billing/refresh
 * - EntitlementsController: /v1/entitlements, /v1/entitlements/status, /v1/entitlements/refresh
 * - RevenueCatController: /v1/billing/revenuecat/sync, /v1/billing/revenuecat/webhook, /v1/billing/rc/webhook
 *
 * FIX: Explicitly import ConfigModule to ensure ConfigService is available for RevenueCatController
 */

@Module({
  imports: [PrismaModule, ConfigModule, AuthModule],
  providers: [EntitlementsService, CooldownService],
  controllers: [BillingController, EntitlementsController, RevenueCatController],
  exports: [EntitlementsService, CooldownService],
})
export class BillingModule {}
