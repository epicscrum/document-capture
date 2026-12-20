"use strict";
/**
 * Shared outbox retry/backoff policy for OmniVision-AI consumers
 * (EPIC-SCAN-QUEUE-001: 30s -> 2m -> 10m, max 3 attempts).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.NON_RETRYABLE_SCAN_CODES = exports.DEFAULT_SCAN_RETRY_DELAYS_MS = void 0;
exports.computeScanRetryDecision = computeScanRetryDecision;
exports.DEFAULT_SCAN_RETRY_DELAYS_MS = [30000, 120000, 600000];
exports.NON_RETRYABLE_SCAN_CODES = new Set([
    "PDF_PASSWORD_PROTECTED",
    "UNREADABLE_DOCUMENT",
    "UNSUPPORTED_MEDIA_TYPE",
    "PAYLOAD_TOO_LARGE",
    "NO_FILE",
    "TOO_MANY_FILES",
    "MALFORMED_PAYLOAD",
]);
function computeScanRetryDecision(input) {
    const delays = input.delaysMs ?? exports.DEFAULT_SCAN_RETRY_DELAYS_MS;
    if (input.code && exports.NON_RETRYABLE_SCAN_CODES.has(input.code)) {
        return { shouldRetry: false, delayMs: 0, nextStatus: "failed_manual" };
    }
    if (input.status === 422 ||
        input.status === 413 ||
        input.status === 415 ||
        input.status === 401 ||
        input.status === 403) {
        return { shouldRetry: false, delayMs: 0, nextStatus: "failed_manual" };
    }
    if (input.attempt < 0 || input.attempt >= delays.length) {
        return { shouldRetry: false, delayMs: 0, nextStatus: "failed_manual" };
    }
    const backoffMs = delays[input.attempt];
    const retryAfterMs = typeof input.retryAfterSeconds === "number" && input.retryAfterSeconds > 0
        ? input.retryAfterSeconds * 1000
        : 0;
    return {
        shouldRetry: true,
        delayMs: Math.max(backoffMs, retryAfterMs),
        nextStatus: "queued",
    };
}
