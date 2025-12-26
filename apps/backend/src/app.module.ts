import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { BillingModule } from './billing/billing.module';
import { SessionsModule } from './sessions/sessions.module';
import { CatalogModule } from './catalog/catalog.module';
import { AdminModule } from './admin/admin.module';
import { AppConfigModule } from './config/config.module';
import { PrismaModule } from './common/prisma/prisma.module';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
// Lane D modules
import { StatsModule } from './stats/stats.module';
import { SocialScoreModule } from './social-score/social-score.module';
import { MissionEndModule } from './mission-end/mission-end.module';
import { CategoryDeepInsightsModule } from './category-deep-insights/category-deep-insights.module';
import { MessageAnalyzerModule } from './message-analyzer/message-analyzer.module';

@Module({
  imports: [
    AppConfigModule,
    PrismaModule,
    HealthModule,
    AuthModule,
    BillingModule,
    SessionsModule,
    CatalogModule,
    AdminModule,
    // Lane D: Stats & Insights
    StatsModule,
    SocialScoreModule,
    MissionEndModule,
    CategoryDeepInsightsModule,
    MessageAnalyzerModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
  }
}
