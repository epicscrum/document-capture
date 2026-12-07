# @epicscrum/document-capture

Client-side document and receipt capture pipeline with HEIC normalisation, 1–5 page staging queue, SHA-256 fingerprinting, and schema-aware preflight hints for `@epicscrum/*` apps.

## Install

```bash
npm install @epicscrum/document-capture
```

## Key Exports

- `validateCaptureFiles` / `resolveCaptureMimeType` / `isHeicLike` — pre-flight MIME, extension, count (max 5), and size (10 MB) validation.
- `stagedQueueReducer` / `useStagedCapture` — headless 1–5 page queue with HEIC normalisation and SHA-256 fingerprinting.
- `evaluateCapturePreflight` / `getPreflightHintsForMode` — mode-aware preflight checks and user checklist hints (`TAX_INVOICE`, `BILL_SPLITTER`, `CONTACT_CARD`, `BUILDING_INSPECTION`, `HOME_INVENTORY`).
