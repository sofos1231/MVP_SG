import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';

/**
 * SG_LOCK: LOGGER_SERVICE_V15
 * Structured logging service for SocialGym backend
 * Outputs JSON logs for production, human-readable for development
 */
@Injectable()
export class LoggerService implements NestLoggerService {
  private context = 'SocialGym';

  log(message: string, context?: string) {
    this.printLog('info', message, context);
  }

  error(message: string, trace?: string, context?: string) {
    this.printLog('error', message, context, { trace });
  }

  warn(message: string, context?: string) {
    this.printLog('warn', message, context);
  }

  debug(message: string, context?: string) {
    this.printLog('debug', message, context);
  }

  verbose(message: string, context?: string) {
    this.printLog('verbose', message, context);
  }

  /**
   * Log structured data (for application events, not general logs)
   */
  logStructured(
    level: 'info' | 'warn' | 'error',
    message: string,
    data: Record<string, unknown>,
  ) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...data,
    };

    if (process.env.NODE_ENV === 'production') {
      console.log(JSON.stringify(logEntry));
    } else {
      console.log(`[${level.toUpperCase()}]`, message, JSON.stringify(data, null, 2));
    }
  }

  private printLog(
    level: string,
    message: string,
    context?: string,
    extra?: Record<string, unknown>,
  ) {
    const ctx = context || this.context;
    const timestamp = new Date().toISOString();

    if (process.env.NODE_ENV === 'production') {
      // JSON format for production
      const logEntry = {
        timestamp,
        level,
        context: ctx,
        message,
        ...extra,
      };
      console.log(JSON.stringify(logEntry));
    } else {
      // Human-readable for development
      const levelTag = level.toUpperCase().padEnd(7);
      const contextTag = `[${ctx}]`;
      console.log(`${levelTag} ${timestamp} ${contextTag} ${message}`);
      if (extra && Object.keys(extra).length > 0) {
        console.log('  ', JSON.stringify(extra, null, 2));
      }
    }
  }
}
