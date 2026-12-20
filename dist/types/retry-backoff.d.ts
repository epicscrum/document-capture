/**
 * Shared outbox retry/backoff policy for OmniVision-AI consumers
 * (EPIC-SCAN-QUEUE-001: 30s -> 2m -> 10m, max 3 attempts).
 */
export declare const DEFAULT_SCAN_RETRY_DELAYS_MS: readonly [30000, 120000, 600000];
export declare const NON_RETRYABLE_SCAN_CODES: Set<string>;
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
export declare function computeScanRetryDecision(input: ScanRetryInput): ScanRetryDecision;
