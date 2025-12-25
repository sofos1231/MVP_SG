import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { ErrorCode } from '@socialgym/contracts';
import { createErrorEnvelope } from '../helpers/envelope.helper';

/**
 * SG_LOCK: HTTP_EXCEPTION_FILTER_V15
 * Global exception filter that ensures ALL errors return canonical ErrorEnvelope
 * Maps framework errors to canonical error codes
 * ENVIRONMENT_CONTRACT_V1: Single source of truth for error responses
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status: number;
    let code: ErrorCode;
    let message: string;
    let details: Record<string, unknown> | undefined;
    let retryAfterSec: number | undefined;
    let paywallReason: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // Check if exception has custom error code (Chunk 5: PAYWALL_REQUIRED, COOLDOWN_ACTIVE)
      const customCode = (exception as any).code;
      const customRetryAfter = (exception as any).retryAfterSec;
      const customPaywallReason = (exception as any).paywallReason;

      if (customCode && Object.values(ErrorCode).includes(customCode)) {
        // Use custom error code
        code = customCode;
        status = this.mapErrorCodeToHttpStatus(code);
        retryAfterSec = customRetryAfter;
        paywallReason = customPaywallReason;
      } else {
        // Map HTTP exception to canonical error code
        code = this.mapHttpStatusToErrorCode(status);
      }

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as Record<string, unknown>;
        message = (responseObj.message as string) || exception.message;

        // Handle validation errors from class-validator
        if (Array.isArray(responseObj.message)) {
          code = ErrorCode.VALIDATION_ERROR;
          message = 'Validation failed';
          details = {
            errors: responseObj.message,
          };
        }
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      // Unknown error - log and return generic error
      // In production, don't leak stack traces
      if (process.env.NODE_ENV === 'production') {
        console.error('Unhandled error:', exception.message);
      } else {
        console.error('Unhandled error:', exception);
      }
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      code = ErrorCode.INTERNAL_ERROR;
      message = 'Internal server error';
    } else {
      // Non-Error exception
      console.error('Unknown exception:', exception);
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      code = ErrorCode.INTERNAL_ERROR;
      message = 'Unknown error occurred';
    }

    const errorResponse = createErrorEnvelope(
      code,
      message,
      request.id,
      details,
      retryAfterSec,
      paywallReason,
    );

    response.status(status).json(errorResponse);
  }

  /**
   * Map HTTP status codes to canonical ErrorCode enum
   */
  private mapHttpStatusToErrorCode(status: number): ErrorCode {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return ErrorCode.INVALID_REQUEST;
      case HttpStatus.UNAUTHORIZED:
        return ErrorCode.UNAUTHORIZED;
      case HttpStatus.NOT_FOUND:
        return ErrorCode.NOT_FOUND;
      case HttpStatus.CONFLICT:
        return ErrorCode.CONFLICT;
      case HttpStatus.UNPROCESSABLE_ENTITY:
        return ErrorCode.VALIDATION_ERROR;
      case HttpStatus.TOO_MANY_REQUESTS:
        return ErrorCode.QUOTA_EXCEEDED;
      case HttpStatus.SERVICE_UNAVAILABLE:
        return ErrorCode.SERVICE_UNAVAILABLE;
      case HttpStatus.GATEWAY_TIMEOUT:
        return ErrorCode.TIMEOUT;
      case HttpStatus.INTERNAL_SERVER_ERROR:
      default:
        return ErrorCode.INTERNAL_ERROR;
    }
  }

  /**
   * Map canonical ErrorCode to HTTP status (Chunk 5)
   * Used when exception has custom error code attached
   */
  private mapErrorCodeToHttpStatus(code: ErrorCode): number {
    switch (code) {
      case ErrorCode.INVALID_REQUEST:
      case ErrorCode.VALIDATION_ERROR:
        return HttpStatus.BAD_REQUEST;
      case ErrorCode.UNAUTHORIZED:
      case ErrorCode.INVALID_CREDENTIALS:
      case ErrorCode.TOKEN_EXPIRED:
        return HttpStatus.UNAUTHORIZED;
      case ErrorCode.PAYWALL_REQUIRED:
      case ErrorCode.ENTITLEMENT_REQUIRED:
        return HttpStatus.PAYMENT_REQUIRED; // 402
      case ErrorCode.NOT_FOUND:
        return HttpStatus.NOT_FOUND;
      case ErrorCode.CONFLICT:
      case ErrorCode.ALREADY_EXISTS:
      case ErrorCode.IDEMPOTENCY_CONFLICT:
        return HttpStatus.CONFLICT;
      case ErrorCode.COOLDOWN_ACTIVE:
      case ErrorCode.QUOTA_EXCEEDED:
        return HttpStatus.TOO_MANY_REQUESTS; // 429
      case ErrorCode.INVALID_STATE:
      case ErrorCode.ORDERING_ERROR:
      case ErrorCode.MISSION_NOT_ACTIVE:
      case ErrorCode.MISSION_ALREADY_ENDED:
      case ErrorCode.TURN_INDEX_MISMATCH:
        return HttpStatus.UNPROCESSABLE_ENTITY;
      case ErrorCode.SERVICE_UNAVAILABLE:
        return HttpStatus.SERVICE_UNAVAILABLE;
      case ErrorCode.TIMEOUT:
        return HttpStatus.GATEWAY_TIMEOUT;
      case ErrorCode.INTERNAL_ERROR:
      default:
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }
  }
}
