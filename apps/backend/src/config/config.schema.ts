import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

/**
 * SG_LOCK: ENV_SCHEMA_V15
 * ENVIRONMENT_CONTRACT_V1
 * NOTE: Numeric env vars arrive as strings -> force conversion via @Type(() => Number)
 */

export enum Environment {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @Type(() => Number)
  @IsInt()
  @Min(1000)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  @IsOptional()
  TIMEZONE: string = 'Asia/Jerusalem';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  @IsOptional()
  REQUEST_SIZE_LIMIT_MB: number = 10;

  @IsString()
  @IsOptional()
  CORS_ORIGIN: string = '*';

  @IsString()
  @IsOptional()
  DATABASE_URL?: string;

  // Auth (Chunk 4)
  @IsString()
  @IsNotEmpty({ message: 'JWT_SECRET is required and must not be empty' })
  JWT_SECRET!: string;

  @IsString()
  @IsOptional()
  JWT_EXPIRES_IN: string = '15m';

  // RevenueCat (Chunk 5)
  @IsString()
  @IsOptional()
  REVENUECAT_WEBHOOK_SECRET?: string;
}
