import 'reflect-metadata'; // CRITICAL: Must be first for NestJS DI to work
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ValidationPipe } from './common/pipes/validation.pipe';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { LoggerService } from './common/logger/logger.service';
import helmet from 'helmet';
import * as express from 'express';

/**
 * SG_LOCK: MAIN_BOOTSTRAP_V15
 * Application bootstrap with Chunk 2 infrastructure
 * ENVIRONMENT_CONTRACT_V1: Global HTTP hardening + canonical envelopes
 *
 * Infrastructure:
 * - Global exception filter (canonical error envelopes)
 * - Global response interceptor (canonical success envelopes + meta injection)
 * - Global validation pipe (DTO validation with whitelist)
 * - Structured logging
 * - Request ID middleware (wired in AppModule)
 * - Helmet security headers
 * - Body size limits
 * - CORS policy
 */
async function bootstrap() {
  const logger = new LoggerService();

  const app = await NestFactory.create(AppModule, {
    logger,
    bodyParser: true,
  });

  // ENVIRONMENT_CONTRACT_V1: Body size limits (10MB default)
  const bodyLimit = process.env.REQUEST_SIZE_LIMIT_MB || '10';
  app.use(express.json({ limit: `${bodyLimit}mb` }));
  app.use(express.urlencoded({ extended: true, limit: `${bodyLimit}mb` }));

  // HTTP hardening: Security headers via helmet
  app.use(helmet());

  // Global exception filter - all errors return canonical ErrorEnvelope
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global response interceptor - all success responses get canonical envelope + meta
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Global validation pipe - all DTOs validated with whitelist + transform
  app.useGlobalPipes(new ValidationPipe());

  // Global prefix for all routes except /health
  app.setGlobalPrefix('v1', {
    exclude: ['health'],
  });

  // Enable CORS (for future mobile app)
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`SocialGym Backend V15 running on port ${port}`, 'Bootstrap');
  logger.log(`Health check: GET http://localhost:${port}/health`, 'Bootstrap');
  logger.log(`Environment: ${process.env.NODE_ENV || 'development'}`, 'Bootstrap');
  logger.log(`Body size limit: ${bodyLimit}MB`, 'Bootstrap');
}

bootstrap();
