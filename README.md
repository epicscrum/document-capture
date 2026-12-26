# @epicscrum/document-capture

Client-side document and receipt capture pipeline with HEIC normalisation, a 1–5 page
staging queue, SHA-256 fingerprinting, and schema-aware preflight hints for
`@epicscrum/*` apps.

This README is written for both human developers and AI coding agents integrating the
package: every export listed below is derived directly from `src/` so it stays accurate
as the package evolves.

## Purpose

`document-capture` solves the "scan a receipt or document on a phone/browser and get a
clean, deduplicatable payload" problem:

- Validates incoming files (MIME type, extension fallback, file count, total size) before
  any network call.
- Normalises camera photos and HEIC/HEIF images to JPEG (long edge capped, fixed quality)
  so payload size and format are predictable.
- Computes SHA-256 fingerprints — both per-file and over a multi-file concatenation — for
  dedupe/idempotency checks against a server.
- Exposes a headless, framework-free staged-queue reducer plus a React hook built on it.
- Provides schema-aware preflight hints (page-count bounds, capture mode, checklist text)
  per capture mode, and an outbox-style retry/backoff policy for scan submission.

## Install

Pin an exact version — this package does not use semver ranges for consumers, so every
install should be reproducible:

```bash
npm install --save-exact @epicscrum/document-capture
```

## Requirements

- `react` and `react-dom` `>=18.0.0` (peer dependencies) — only required if you use
  `useStagedCapture`. All other exports are framework-free.
- Browser APIs: `crypto.subtle`, `createImageBitmap`, and `canvas` are required for
  `normaliseCaptureFile` / `sha256Hex`. These run client-side only.

## API catalog

### Constants (`src/constants.ts`)

| Export | Description |
| --- | --- |
| `CAPTURE_ACCEPTED_MIME_TYPES` | Tuple of accepted MIME types: `application/pdf`, `image/jpeg`, `image/png`, `image/webp`, `image/heic`, `image/heif`. |
| `CaptureMimeType` | Union type derived from `CAPTURE_ACCEPTED_MIME_TYPES`. |
| `CAPTURE_EXTENSION_MIME` | Extension → MIME fallback map, used when the browser reports no MIME type (common for HEIC on Windows). |
| `CAPTURE_MAX_FILES` | `5` — max files per capture. |
| `CAPTURE_MAX_TOTAL_BYTES` | `10 * 1024 * 1024` — 10 MB combined size cap. |
| `CAPTURE_MAX_LONG_EDGE_PX` | `2400` — max long-edge pixel dimension after normalisation. |
| `CAPTURE_JPEG_QUALITY` | `0.9` — JPEG re-encode quality. |
| `CAPTURE_INPUT_ACCEPT` | Precomputed `accept` string for a general file picker input. |
| `CAPTURE_CAMERA_ACCEPT` | Precomputed `accept` string (`image/jpeg,image/png`) for a mobile "Take Photo" input, paired with `capture="environment"`. |

### Validation (`src/validation.ts`)

| Export | Description |
| --- | --- |
| `resolveCaptureMimeType(file)` | Resolves the accepted MIME type from a file's reported `type`, falling back to its lowercase extension; `null` if unsupported. |
| `isHeicLike(file)` | `true` if the file resolves to `image/heic` or `image/heif`. |
| `CaptureFileLike` | Minimal `{ name, type, size }` shape accepted by validation functions. |
| `CaptureRejectionCode` | `"UNSUPPORTED_TYPE" \| "TOO_MANY_FILES" \| "TOTAL_TOO_LARGE"`. |
| `CaptureRejection` | `{ name, code }` — a single rejected file. |
| `CaptureValidation<T>` | `{ accepted: T[], rejected: CaptureRejection[] }`. |
| `validateCaptureFiles(existing, incoming)` | Splits `incoming` into accepted/rejected given already-staged `existing` files. Checks type, then the 5-file cap, then the combined 10 MB cap, in that order. |
| `formatCaptureBytes(bytes)` | Formats a byte count as `"1.2 MB"` or `"340 KB"` for UI display. |

### Normalisation (`src/normaliser.ts`, browser only)

| Export | Description |
| --- | --- |
| `sha256Hex(blob)` | SHA-256 hex digest of a single `Blob`/`File`. |
| `computeFilesSha256Hex(files)` | SHA-256 over the byte-wise concatenation of files in order, matching server-side `computeFileSha256` fingerprinting. Single-file input is equivalent to `sha256Hex`. |
| `fitLongEdge(width, height, maxEdge?)` | Computes dimensions that bring the long edge to `<= maxEdge` (default `CAPTURE_MAX_LONG_EDGE_PX`); never upscales. |
| `normaliseCaptureFile(file, options?)` | PDFs pass through byte-for-byte. HEIC/HEIF and camera photos (`options.fromCamera`) are re-encoded to JPEG; other images are re-encoded only if they exceed the long-edge cap. Returns `{ file, normalised, sha256 }`, with the SHA-256 computed **after** normalisation. |
| `NormalisedCapture` | `{ file: File, normalised: boolean, sha256: string }`. |

### Staged queue (`src/staged-queue.ts`, framework-free)

| Export | Description |
| --- | --- |
| `StagedStatus` | `"normalising" \| "ready" \| "error"`. |
| `StagedItem` | `{ id, file, status, sha256?, normalised?, error? }`. |
| `StagedAction` | Discriminated union: `add`, `resolve`, `fail`, `remove`, `reorder`, `clear`. |
| `EMPTY_STAGED_QUEUE` | Shared empty queue constant (`readonly StagedItem[]`). |
| `stagedQueueReducer(queue, action)` | Pure reducer implementing the actions above, including bounds-checked `reorder`. |
| `stagedTotalBytes(queue)` | Sum of `file.size` across the queue. |
| `isStagedBusy(queue)` | `true` if any item is still `"normalising"`. |
| `isStagedReady(queue)` | `true` if the queue is non-empty and every item is `"ready"`. |

### React hook (`src/use-staged-capture.hook.ts`, requires React >=18)

| Export | Description |
| --- | --- |
| `useStagedCapture()` | Wraps `stagedQueueReducer` with file validation and background normalisation. Returns `{ items, rejections, totalBytes, isBusy, isReady, addFiles(files, options?), remove(id), reorder(from, to), clear() }`. |

### Preflight (`src/preflight.ts`)

| Export | Description |
| --- | --- |
| `CaptureScanMode` | `"TAX_INVOICE" \| "BILL_SPLITTER" \| "CONTACT_CARD" \| "BUILDING_INSPECTION" \| "HOME_INVENTORY"`. |
| `CaptureModeHints` | `{ mode, minPages, maxPages, recommendedCapture, checklist }`. |
| `CAPTURE_MODE_HINTS` | Per-mode hint table (page bounds, recommended capture method, user checklist copy) for all five modes above. |
| `getPreflightHintsForMode(mode)` | Looks up `CAPTURE_MODE_HINTS[mode]`. |
| `PreflightEvaluation` | `{ ok, warnings, errors, hints }`. |
| `evaluateCapturePreflight(mode, queue)` | Validates a staged queue against a mode's page-count bounds, the 10 MB total cap, and item status (errors on failed normalisation, warnings while normalisation is in progress). |

### Retry backoff (`src/retry-backoff.ts`, framework-free)

| Export | Description |
| --- | --- |
| `DEFAULT_SCAN_RETRY_DELAYS_MS` | `[30_000, 120_000, 600_000]` — 30s → 2m → 10m, max 3 attempts. |
| `NON_RETRYABLE_SCAN_CODES` | Set of scan error codes that should never be retried (`PDF_PASSWORD_PROTECTED`, `UNREADABLE_DOCUMENT`, `UNSUPPORTED_MEDIA_TYPE`, `PAYLOAD_TOO_LARGE`, `NO_FILE`, `TOO_MANY_FILES`, `MALFORMED_PAYLOAD`). |
| `ScanRetryInput` | `{ attempt, status?, code?, retryAfterSeconds?, delaysMs? }`. |
| `ScanRetryDecision` | `{ shouldRetry, delayMs, nextStatus: "queued" \| "failed_manual" }`. |
| `computeScanRetryDecision(input)` | Decides whether to retry a failed scan submission: non-retryable codes/HTTP statuses (422/413/415/401/403) and exhausted attempts return `failed_manual`; otherwise returns the configured backoff delay, honoring `Retry-After` if larger. |

## Verification

This package ships pre-built (`dist/`), but when developing against `src/`, verify with:

```bash
npm run typecheck   # tsc --noEmit against the ESM config
npm test            # vitest run
npm run build       # ESM + CJS + type declarations into dist/
npm run smoke        # import('./dist/esm/index.js') — confirms the built ESM entry loads
```

`npm run prepublishOnly` runs all four in sequence and is invoked automatically on `npm publish`.

## Choosing this package

For guidance on when to pull this package into an `@epicscrum/*` app versus building
capture logic locally, see the
[EpicScrum package selection guide](https://github.com/epicscrum/EpicScrum/blob/main/docs/package-selection-guide.md).
