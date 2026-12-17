import { describe, expect, it } from "vitest";
import { computeFilesSha256Hex, computeScanRetryDecision } from "../src/index.js";

describe("computeFilesSha256Hex", () => {
  it("computes SHA-256 over concatenated files in upload order", async () => {
    const a = new Blob([new Uint8Array([1, 2])]);
    const b = new Blob([new Uint8Array([3, 4])]);
    const combined = await computeFilesSha256Hex([a, b]);
    const single = await computeFilesSha256Hex([new Blob([new Uint8Array([1, 2, 3, 4])])]);
    expect(combined).toBe(single);
    expect(combined).toMatch(/^[a-f0-9]{64}$/);
  });
});

describe("computeScanRetryDecision", () => {
  it("respects Retry-After on 429 and exponential backoff on 503", () => {
    expect(
      computeScanRetryDecision({
        attempt: 0,
        status: 429,
        code: "QUEUE_SATURATED",
        retryAfterSeconds: 45,
      })
    ).toEqual({ shouldRetry: true, delayMs: 45_000, nextStatus: "queued" });

    expect(computeScanRetryDecision({ attempt: 1, status: 503 })).toEqual({
      shouldRetry: true,
      delayMs: 120_000,
      nextStatus: "queued",
    });
  });

  it("stops immediately on non-retryable codes or exhausted attempts", () => {
    expect(
      computeScanRetryDecision({ attempt: 0, status: 422, code: "PDF_PASSWORD_PROTECTED" })
    ).toEqual({ shouldRetry: false, delayMs: 0, nextStatus: "failed_manual" });

    expect(
      computeScanRetryDecision({ attempt: 3, status: 504, code: "EXTRACTION_TIMEOUT" })
    ).toEqual({ shouldRetry: false, delayMs: 0, nextStatus: "failed_manual" });
  });
});
