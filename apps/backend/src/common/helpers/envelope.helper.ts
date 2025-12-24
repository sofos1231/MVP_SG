import { SuccessEnvelope, ErrorEnvelope, ErrorCode } from '@socialgym/contracts';
import { getCurrentTimestamp } from './clock.helper';

/**
 * SG_LOCK: ENVELOPE_HELPERS_V15
 * Single source of truth for creating canonical envelopes
 * ENVIRONMENT_CONTRACT_V1: All envelopes use these helpers
 */

export interface ResponseMeta {
  timestamp: string;
  requestId?: string;
}

/**
 * Create canonical success envelope
 * Used by response interceptor and controllers
 */
export function createSuccessEnvelope<T>(
  data: T,
  requestId?: string,
): SuccessEnvelope<T> {
  return {
    ok: true,
    data,
    meta: {
      timestamp: getCurrentTimestamp(),
      requestId,
    },
  };
}

/**
 * Create canonical error envelope
 * Used by exception filter
 */
export function createErrorEnvelope(
  code: ErrorCode,
  message: string,
  requestId?: string,
  details?: Record<string, unknown>,
  retryAfterSec?: number,
  paywallReason?: string,
  sku?: string,
): ErrorEnvelope {
  return {
    ok: false,
    error: {
      code,
      message,
      ...(details && { details }),
      ...(retryAfterSec && { retryAfterSec }),
      ...(paywallReason && { paywallReason }),
      ...(sku && { sku }),
    },
    meta: {
      timestamp: getCurrentTimestamp(),
      requestId,
    },
  };
}
