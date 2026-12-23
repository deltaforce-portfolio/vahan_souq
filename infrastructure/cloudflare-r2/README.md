# Cloudflare R2 (Media Storage)

Bucket layout, CORS policy, lifecycle/retention rules, and runbooks go here once functionality is confirmed.

Key frozen rules (see `skills/vahan-media-r2-uploads/SKILL.md`):
- Direct browser-to-R2 uploads via short-lived, single-object, scoped presigned PUT URLs.
- Server-side completion verification (`HEAD`/metadata, size, MIME allowlist, ownership) before marking `VERIFIED`.
- Private reads via short-lived signed GET URLs or authorized edge delivery.
- Never proxy large media bytes through Cloud Run.
