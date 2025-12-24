import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix for all routes except /health
  app.setGlobalPrefix('v1', {
    exclude: ['health'],
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(`SocialGym Backend V15 running on port ${port}`);
  console.log(`Health check: GET http://localhost:${port}/health`);
}

bootstrap();
