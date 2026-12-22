# Error Handling Standards

Applies across all backend modules, async task handlers, and frontend portals.

## 1. Error Taxonomy & HTTP Mapping
Classify every failure into an explicit category and map deterministically at the transport boundary:
- **Validation error** (`400` / `422`): malformed input, schema violation, invalid state payload.
- **Authentication error** (`401`): missing, expired, malformed, or revoked credentials/token.
- **Authorization error** (`403`): authenticated principal lacks required RBAC permission or object scope.
- **Not found** (`404`): resource missing (or masked from unauthorized callers where enumeration is a risk).
- **Conflict / concurrency error** (`409`): duplicate key, stale optimistic `version`, invalid state transition, or resource contention.
- **Rate limit / abuse** (`429`): OTP cooldown, login/API throttle (`Retry-After` where safe).
- **Transient dependency failure** (`502` / `503` / `504`): downstream timeout or unavailable service.
- **Unexpected internal failure** (`500`): safe generic message only; never leak stack traces, SQL, secret values, or internal hostnames.

## 2. Standard Client-Safe Error Envelope
Return a consistent JSON contract on every API error:
- `code`: stable machine-readable error code (e.g., `AUTH_INVALID_OTP`, `RESOURCE_CONFLICT`)
- `message`: safe, human-readable summary
- `details`: optional structured field-level validation issues (never raw exceptions)
- `request_id`: correlation ID matching server logs for support diagnostics

## 3. Layer Responsibilities
- **Domain (`domain/exceptions/`)**: raise explicit typed domain exceptions (never import or raise FastAPI `HTTPException`).
- **Application (`application/`)**: translate expected repository/adapter conflicts (unique/exclusion/serialization errors) into domain or application exceptions; preserve causal chain (`raise ... from err`).
- **Infrastructure (`infrastructure/`)**: catch driver/SDK errors at the adapter boundary and map to typed port errors (timeout, unavailable, conflict, permanent failure).
- **Presentation (`presentation/http/`)**: central FastAPI exception handlers convert typed exceptions into the standard error envelope and set safe headers.
- **Never** use bare `except:`, swallow exceptions silently, or use exceptions for normal control flow.

## 4. Logging & Retry Rules
- **Log once at the owning boundary** (typically the central handler or worker boundary) with correlation context — avoid noisy duplicate stack traces at every layer.
- Expected client errors (`4xx`) log at `INFO`/`WARNING` (security-relevant denials/throttles as structured audit events); unexpected `5xx` errors log at `ERROR` with stack trace **server-side only**.
- Retry only transient failures with explicit timeouts, bounded attempts, and exponential backoff + jitter.
- Never retry non-idempotent operations without an idempotency key.
- Frontend must map API error codes cleanly to recoverable UI states (retry, re-authenticate, inline field feedback, offline preservation) without showing raw JSON/stack traces.
