/**
 * SocialGym V15 - Message Analyzer Module
 * Lane D: Message Analyzer
 */

import { Module } from '@nestjs/common';
import { MessageAnalyzerController } from './message-analyzer.controller';
import { MessageAnalyzerService } from './message-analyzer.service';
import { ScoringModule } from '../scoring/scoring.module';

@Module({
  imports: [ScoringModule],
  controllers: [MessageAnalyzerController],
  providers: [MessageAnalyzerService],
  exports: [MessageAnalyzerService],
})
export class MessageAnalyzerModule {}
