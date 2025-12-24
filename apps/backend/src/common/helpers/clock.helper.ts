/**
 * SG_LOCK: CLOCK_CONTRACT_V15
 * Single source of truth for time/timestamps
 * ENVIRONMENT_CONTRACT_V1: Clock contract enforcement
 *
 * Rules:
 * - All timestamps are ISO 8601 UTC
 * - No local time usage anywhere in backend
 * - Timezone is Asia/Jerusalem but server always stores/returns UTC
 */

/**
 * Get current timestamp in ISO 8601 UTC format
 * This is the ONLY function that should create timestamps
 */
export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

/**
 * Get current Unix timestamp (seconds)
 */
export function getCurrentUnixTimestamp(): number {
  return Math.floor(Date.now() / 1000);
}

/**
 * Parse ISO timestamp to Date object
 */
export function parseTimestamp(isoString: string): Date {
  return new Date(isoString);
}
