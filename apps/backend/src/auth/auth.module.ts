import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from '../common/prisma/prisma.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthGuard } from './guards/auth.guard';

/**
 * SG_LOCK: AUTH_MODULE_V15
 * Chunk 4: Auth module with JWT configuration
 * ENVIRONMENT_CONTRACT_V1: JWT configured via env vars (JWT_SECRET, JWT_EXPIRES_IN)
 *
 * FIX: Explicitly import ConfigModule to ensure ConfigService is available for JwtModule factory
 */

@Module({
  imports: [
    PrismaModule, // Explicit import (even though global) for DI ordering
    ConfigModule, // Explicitly import to ensure ConfigService is available
    // JWT Module with async configuration from env vars
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET is required but not configured');
        }
        return {
          secret,
          signOptions: {
            expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '15m',
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    { provide: AuthService, useClass: AuthService },
    { provide: AuthGuard, useClass: AuthGuard },
  ],
  exports: [AuthService, AuthGuard], // Export for use in other modules if needed
})
export class AuthModule {}
