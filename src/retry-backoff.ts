/**
 * Shared outbox retry/backoff policy for OmniVision-AI consumers
 * (EPIC-SCAN-QUEUE-001: 30s -> 2m -> 10m, max 3 attempts).
 */

export const DEFAULT_SCAN_RETRY_DELAYS_MS = [30_000, 120_000, 600_000] as const;

export const NON_RETRYABLE_SCAN_CODES = new Set([
  "PDF_PASSWORD_PROTECTED",
  "UNREADABLE_DOCUMENT",
  "UNSUPPORTED_MEDIA_TYPE",
  "PAYLOAD_TOO_LARGE",
  "NO_FILE",
  "TOO_MANY_FILES",
  "MALFORMED_PAYLOAD",
]);

export interface ScanRetryInput {
  /** Zero-based attempt count already performed (0 = first failure). */
  attempt: number;
  status?: number;
  code?: string;
  retryAfterSeconds?: number;
  delaysMs?: readonly number[];
}

export interface ScanRetryDecision {
  shouldRetry: boolean;
  delayMs: number;
  nextStatus: "queued" | "failed_manual";
}

export function computeScanRetryDecision(input: ScanRetryInput): ScanRetryDecision {
  const delays = input.delaysMs ?? DEFAULT_SCAN_RETRY_DELAYS_MS;
  if (input.code && NON_RETRYABLE_SCAN_CODES.has(input.code)) {
    return { shouldRetry: false, delayMs: 0, nextStatus: "failed_manual" };
  }
  if (
    input.status === 422 ||
    input.status === 413 ||
    input.status === 415 ||
    input.status === 401 ||
    input.status === 403
  ) {
    return { shouldRetry: false, delayMs: 0, nextStatus: "failed_manual" };
  }
  if (input.attempt < 0 || input.attempt >= delays.length) {
    return { shouldRetry: false, delayMs: 0, nextStatus: "failed_manual" };
  }

  const backoffMs = delays[input.attempt];
  const retryAfterMs =
    typeof input.retryAfterSeconds === "number" && input.retryAfterSeconds > 0
      ? input.retryAfterSeconds * 1000
      : 0;

  return {
    shouldRetry: true,
    delayMs: Math.max(backoffMs, retryAfterMs),
    nextStatus: "queued",
  };
}
