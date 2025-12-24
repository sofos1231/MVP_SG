import { IsEnum, IsInt, IsString, Min, Max } from 'class-validator';

/**
 * SG_LOCK: CONFIG_SCHEMA_V15
 * Environment variable validation schema
 * Ensures all required config is present and valid on startup
 */

export enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV: Environment = Environment.Development;

  @IsInt()
  @Min(1000)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  TIMEZONE: string = 'Asia/Jerusalem';

  @IsInt()
  @Min(1)
  REQUEST_SIZE_LIMIT_MB: number = 10;
}
