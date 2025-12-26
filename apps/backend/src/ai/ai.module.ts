import { Module } from '@nestjs/common';
import { AiClientService } from './ai-client.service';
import { MockAiClientService } from './mock-ai-client.service';

@Module({
  providers: [MockAiClientService, AiClientService],
  exports: [AiClientService, MockAiClientService],
})
export class AiModule {}
