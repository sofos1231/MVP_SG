import { Module } from '@nestjs/common';
import { DynamicsService } from './dynamics.service';

@Module({
  providers: [DynamicsService],
  exports: [DynamicsService],
})
export class DynamicsModule {}
