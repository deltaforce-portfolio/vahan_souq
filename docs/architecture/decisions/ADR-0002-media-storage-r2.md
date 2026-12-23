# ADR-0002: Store user media and generated artifacts in Cloudflare R2

- Status: Accepted (baseline; validate against current configuration)
- Date: 2026-12-20

## Context
Platform workflows upload photos, videos, documents, and generated artifacts. Sending media bytes through Cloud Run increases request duration, compute use, and bandwidth coupling.

## Decision
The API authorizes uploads and issues short-lived, object-scoped presigned URLs. The browser uploads directly to R2. The browser then calls the API to finalize; the API verifies expected object identity and metadata before marking media complete.

## Consequences
- Media bytes bypass the API runtime.
- The API remains responsible for authorization, metadata and lifecycle.
- Upload completion must not be trusted solely from a browser callback.
- Define content validation, size limits, retry/resume behavior, orphan cleanup and retention.
