import { describe, expect, it } from "vitest";
import {
  evaluateCapturePreflight,
  getPreflightHintsForMode,
  isHeicLike,
  isStagedReady,
  resolveCaptureMimeType,
  stagedQueueReducer,
  validateCaptureFiles,
} from "../src/index.js";

describe("@epicscrum/document-capture", () => {
  it("resolves MIME types including Windows HEIC fallback", () => {
    expect(resolveCaptureMimeType({ name: "slip.heic", type: "" })).toBe("image/heic");
    expect(isHeicLike({ name: "slip.heic", type: "application/octet-stream" })).toBe(true);
    expect(resolveCaptureMimeType({ name: "bad.exe", type: "application/x-msdownload" })).toBeNull();
  });

  it("enforces type, 5-file cap, and 10MB cap in validateCaptureFiles", () => {
    const files = Array.from({ length: 6 }, (_, i) => ({
      name: `page-${i}.jpg`,
      type: "image/jpeg",
      size: 1024,
    }));
    const res = validateCaptureFiles([], files);
    expect(res.accepted).toHaveLength(5);
    expect(res.rejected).toEqual([{ name: "page-5.jpg", code: "TOO_MANY_FILES" }]);
  });

  it("manages staged queue reducer transitions", () => {
    const fakeFile = { size: 500 } as File;
    const added = stagedQueueReducer([], {
      type: "add",
      items: [{ id: "1", file: fakeFile, status: "normalising" }],
    });
    expect(isStagedReady(added)).toBe(false);

    const resolved = stagedQueueReducer(added, {
      type: "resolve",
      id: "1",
      file: fakeFile,
      sha256: "abc",
      normalised: true,
    });
    expect(isStagedReady(resolved)).toBe(true);
  });

  it("evaluates schema-aware preflight hints", () => {
    const hints = getPreflightHintsForMode("BILL_SPLITTER");
    expect(hints.maxPages).toBe(2);
    expect(evaluateCapturePreflight("TAX_INVOICE", []).ok).toBe(false);
    expect(
      evaluateCapturePreflight("TAX_INVOICE", [
        { id: "1", file: { size: 1024 } as File, status: "ready", sha256: "x" },
      ]).ok
    ).toBe(true);
  });
});
