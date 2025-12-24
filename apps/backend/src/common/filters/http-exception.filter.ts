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

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      // Map HTTP exception to canonical error code
      code = this.mapHttpStatusToErrorCode(status);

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
}
