import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { createSuccessEnvelope } from '../helpers/envelope.helper';

/**
 * SG_LOCK: RESPONSE_INTERCEPTOR_V15
 * Global response interceptor that wraps all successful responses in canonical envelope
 * Injects meta.requestId and meta.timestamp automatically
 */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const requestId = request.id;

    return next.handle().pipe(
      map((data) => {
        // If response is already an envelope (ok field exists), return as-is
        // This allows controllers to return ErrorEnvelope for stubs
        if (data && typeof data === 'object' && 'ok' in data) {
          // Inject requestId into existing envelope meta
          if (data.meta && requestId) {
            data.meta.requestId = requestId;
          }
          return data;
        }

        // Otherwise wrap in success envelope
        return createSuccessEnvelope(data, requestId);
      }),
    );
  }
}
