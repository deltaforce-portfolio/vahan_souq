---
name: vahan-media-r2-uploads
description: >-
  Secure, reliable Cloudflare R2 media upload and serving workflow for Vahan Souq.
  Use when designing or implementing user-uploaded photos/videos/documents,
  generated artifacts, presigned URLs, upload verification, caching, retention,
  or retryable mobile upload flows.
---

# Vahan Souq — Cloudflare R2 Media Uploads

## Upload Architecture (Never Proxy Large Bytes Through Cloud Run)
1. **Authorize & initiate (API)**:
   - Authenticate user and verify object-level authorization against the owning resource.
   - Validate declared MIME type, file size limit, and count limits against policy.
   - Create a media metadata record in PostgreSQL with status `PENDING` and a server-generated object key (never trust client paths/filenames).
   - Generate a **short-lived, single-object, scoped presigned PUT URL** bound to content type/size constraints where supported.
2. **Direct browser upload (Web -> R2)**:
   - Support progress indicators, cancellation, timeout handling, and bounded retries for unstable outdoor mobile networks.
   - Keep unsynced/failed upload state recoverable in the UI; never silently drop user media.
3. **Complete & verify (API)**:
   - Browser notifies API of upload completion.
   - API runs server-side verification against R2 (`HEAD`/metadata check): object exists, size matches policy, content type matches allowlist, ownership matches `PENDING` record.
   - Optional checksum (`SHA-256`) validation and malware/content scanning policy where required by risk level.
   - Transition state `PENDING -> VERIFIED` idempotently; emit domain/outbox event if thumbnails/PDF assembly are triggered.
4. **Secure read access**:
   - Serve private media and artifacts via short-lived signed GET URLs or authorized edge delivery — never expose private bucket keys or guessable public URLs.
5. **Lifecycle & cleanup**:
   - Define retention policy and a cleanup job for orphaned `PENDING` records / abandoned R2 objects.

## Security Guardrails
- Do not trust browser-reported MIME type, extension, or file size alone.
- Prevent cross-resource / cross-user IDOR on both initiate and complete endpoints.
- Strip/handle sensitive EXIF/location metadata according to confirmed privacy requirements.
- Log object metadata/IDs, never raw presigned URLs or credentials.

## Related Skills
- `vahan-security-standards`
- `vahan-async-outbox-tasks`
- `vahan-ui-design-system`
