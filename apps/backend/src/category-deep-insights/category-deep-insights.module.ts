/**
 * SocialGym V15 - Category Deep Insights Module
 * Lane D: Category Deep Insights
 */

import { Module } from '@nestjs/common';
import { CategoryDeepInsightsController } from './category-deep-insights.controller';
import { CategoryDeepInsightsService } from './category-deep-insights.service';
import { PrismaModule } from '../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CategoryDeepInsightsController],
  providers: [CategoryDeepInsightsService],
  exports: [CategoryDeepInsightsService],
})
export class CategoryDeepInsightsModule {}
