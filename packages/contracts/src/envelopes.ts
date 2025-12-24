/**
 * SocialGym V15 Canonical API Envelopes
 * LOCKED - All API responses MUST use these shapes
 */

import { ErrorCode } from './error-codes';

/**
 * Meta information included in all responses
 */
export interface ResponseMeta {
  timestamp: string;
  requestId?: string;
}

/**
 * Canonical success envelope
 * All successful API responses MUST use this shape
 */
export interface SuccessEnvelope<T = unknown> {
  ok: true;
  data: T;
  meta: ResponseMeta;
}

/**
 * Error details object
 */
export interface ErrorDetails {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
  retryAfterSec?: number;
  paywallReason?: string;
  sku?: string;
}

/**
 * Canonical error envelope
 * All error API responses MUST use this shape
 */
export interface ErrorEnvelope {
  ok: false;
  error: ErrorDetails;
  meta: ResponseMeta;
}

/**
 * Union type for all API responses
 */
export type ApiResponse<T = unknown> = SuccessEnvelope<T> | ErrorEnvelope;

/**
 * Type guard for success envelope
 */
export function isSuccessEnvelope<T>(
  response: ApiResponse<T>
): response is SuccessEnvelope<T> {
  return response.ok === true;
}

/**
 * Type guard for error envelope
 */
export function isErrorEnvelope(
  response: ApiResponse
): response is ErrorEnvelope {
  return response.ok === false;
}
