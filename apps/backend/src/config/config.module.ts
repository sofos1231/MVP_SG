import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { EnvironmentVariables } from './config.schema';

/**
 * SG_LOCK: APP_CONFIG_MODULE_V15
 * ENVIRONMENT_CONTRACT_V1
 *
 * Hardening:
 * - Coerce numeric env vars (PORT, REQUEST_SIZE_LIMIT_MB) safely
 * - Treat empty strings as "unset" so defaults can apply
 * - Fail fast with a readable error
 */

function coerceOptionalInt(
  raw: unknown,
): number | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : undefined;
  if (typeof raw !== 'string') return undefined;

  const trimmed = raw.trim();
  if (trimmed.length === 0) return undefined;

  const n = Number(trimmed);
  return Number.isFinite(n) ? n : undefined;
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      validate: (config: Record<string, unknown>) => {
        // Defensive coercion for numeric vars (Windows shells sometimes inject "" or weird values)
        const coerced: Record<string, unknown> = { ...config };

        const port = coerceOptionalInt(coerced.PORT);
        if (port !== undefined) coerced.PORT = port;
        else delete coerced.PORT;

        const reqLimit = coerceOptionalInt(coerced.REQUEST_SIZE_LIMIT_MB);
        if (reqLimit !== undefined) coerced.REQUEST_SIZE_LIMIT_MB = reqLimit;
        else delete coerced.REQUEST_SIZE_LIMIT_MB;

        const validatedConfig = plainToInstance(EnvironmentVariables, coerced, {
          enableImplicitConversion: true,
        });

        const errors = validateSync(validatedConfig, {
          skipMissingProperties: false,
        });

        if (errors.length > 0) {
          // Keep error readable (class-validator errors are noisy)
          const message = errors
            .map((e) => {
              const constraints = e.constraints ? Object.keys(e.constraints).join(', ') : 'unknown';
              return `${e.property}: ${constraints}`;
            })
            .join(' | ');

          throw new Error(`Config validation error: ${message}`);
        }

        return validatedConfig;
      },
    }),
  ],
})
export class AppConfigModule {}
