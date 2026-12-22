# Logging and Monitoring Standards

Applies across the entire application (`apps/api`, `apps/web`, async task handlers, and database/storage boundaries).

## 1. Structured Logging Format
Emit structured JSON logs (compatible with Google Cloud Logging) with:
- `timestamp` (UTC ISO-8601)
- `severity` (`DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`)
- `service` and `revision` (Cloud Run service/revision)
- `event` (stable dot-separated event name, e.g., `http.request.completed`, `auth.otp.verified`, `db.query.slow`, `task.handler.failed`)
- `request_id` / `correlation_id` and OpenTelemetry `trace_id` / `span_id`
- `actor_id` / `session_id` (pseudonymous internal IDs only when authenticated; never raw PII)
- Safe structured context (`duration_ms`, `status_code`, `error_code`, `outcome`, `attempt`)

## 2. Mandatory Coverage Across Application Boundaries
- **HTTP lifecycle**: request start/end, route template (low cardinality — never raw IDs in metric labels), status, duration, error code.
- **Authentication & RBAC audit events**: OTP sent/throttled/failed/verified, OTP replay attempt, token refresh, refresh-token reuse detected (high severity), login, logout, logout-all, permission/RBAC denied, role/permission changes.
- **Application use cases**: key domain state transitions and business outcomes (with idempotency key hash/ID where relevant).
- **Database & transactions**: connection pool exhaustion/timeouts, lock/serialization retries, constraint conflicts, slow queries above threshold.
- **External integrations**: Cloudflare R2 sign/verify outcomes, SMS provider delivery/failure/latency, Cloud Tasks enqueue/delivery/retry/dead-letter outcomes.
- **Frontend (`apps/web`)**: capture unexpected client/route errors via error boundaries with correlation IDs and safe context (never sensitive form inputs or tokens).

## 3. Strict Redaction & Privacy Denylist
**NEVER log**:
- Plaintext OTPs, verification codes, or OTP HMAC digests
- Raw mobile numbers, emails, or unnecessary personal data (use masked values or internal pseudonymous IDs when genuinely needed for diagnostics)
- Access JWTs, refresh tokens, cookies, `Authorization` headers, CSRF tokens
- API keys, encryption keys, HMAC secrets, presigned R2 URLs, database passwords, or full raw request/response bodies

Enforce redaction centrally in the logging processor/formatter — do not rely solely on developer memory.

## 4. Metrics, Tracing & Alerting
- Track RED metrics (request rate, error rate, latency), saturation, DB pool utilization, task queue age/retries/DLQ count, upload completion/failure rates, OTP throttle/abuse spikes, and refresh-token reuse alerts.
- Propagate `correlation_id` and W3C trace context across HTTP → Outbox → Cloud Tasks → worker logs.
- Avoid high-cardinality labels (user IDs, raw paths, phone numbers) in metrics.
- Define actionable alerts with owner, severity, and runbook. Set formal SLOs only once baseline measurements and product expectations are confirmed.
