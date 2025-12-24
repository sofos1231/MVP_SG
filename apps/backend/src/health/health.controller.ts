import { Controller, Get } from '@nestjs/common';
import { SuccessEnvelope } from '@socialgym/contracts';

interface HealthData {
  status: 'ok';
  version: string;
  timestamp: string;
}

@Controller('health')
export class HealthController {
  @Get()
  check(): SuccessEnvelope<HealthData> {
    return {
      ok: true,
      data: {
        status: 'ok',
        version: '15.0.0',
        timestamp: new Date().toISOString(),
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    };
  }
}
