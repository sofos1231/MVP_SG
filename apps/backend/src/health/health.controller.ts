import { Controller, Get } from '@nestjs/common';

/**
 * SG_LOCK: HEALTH_CONTROLLER_V15
 * Service info contract endpoint
 * ENVIRONMENT_CONTRACT_V1: Stable health check format
 */

interface HealthData {
  status: 'ok';
  version: string;
}

@Controller('health')
export class HealthController {
  /**
   * GET /health
   * Returns service info (status, version)
   * ResponseInterceptor adds meta.timestamp and meta.requestId
   */
  @Get()
  check(): HealthData {
    return {
      status: 'ok',
      version: '15.0.0',
    };
  }
}
