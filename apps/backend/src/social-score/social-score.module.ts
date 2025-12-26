/**
 * SocialGym V15 - Social Score Module
 * Lane D: Social Score + Weekly Leaderboard
 */

import { Module } from '@nestjs/common';
import { SocialScoreController, LeaderboardController } from './social-score.controller';
import { SocialScoreService } from './social-score.service';
import { PrismaModule } from '../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SocialScoreController, LeaderboardController],
  providers: [SocialScoreService],
  exports: [SocialScoreService],
})
export class SocialScoreModule {}
