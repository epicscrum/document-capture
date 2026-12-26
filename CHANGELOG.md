# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `.gitattributes` enforcing LF line endings and `CODEOWNERS` for repo governance.
- `CHANGELOG.md` documenting released versions.
- `provenance: true` under `publishConfig` and an explicit `./package.json` export.

## [1.2.0]

### Added

- `computeFilesSha256Hex` for multi-file SHA-256 fingerprinting over byte-wise concatenated files, matching server-side `computeFileSha256`.
- `computeScanRetryDecision`, `DEFAULT_SCAN_RETRY_DELAYS_MS`, and `NON_RETRYABLE_SCAN_CODES` retry-backoff helpers for outbox-style scan retry policies.

## [1.1.0]

### Added

- `README.md` with install and key-exports documentation.
- Schema-aware preflight hints: `evaluateCapturePreflight`, `getPreflightHintsForMode`, and `CAPTURE_MODE_HINTS` for `TAX_INVOICE`, `BILL_SPLITTER`, `CONTACT_CARD`, `BUILDING_INSPECTION`, and `HOME_INVENTORY` modes.
- Vitest test suite and an ESM smoke check (`npm run smoke`).

[Unreleased]: https://github.com/epicscrum/document-capture/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/epicscrum/document-capture/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/epicscrum/document-capture/releases/tag/v1.1.0
