# ADR-0004: Passwordless Mobile + OTP Authentication, Token Lifecycle & RBAC

- **Status**: Accepted (decisions finalized — ready for implementation once product milestone begins)
- **Date**: 2026-12-20
- **Scope**: Backend (`apps/api`), Web PWA (`apps/web`), Database (`PostgreSQL`), Infrastructure (`GCP Secret Manager`, `Cloud KMS`, `MSG91`)

## Context
Vahan Souq requires secure, passwordless authentication using **mobile number + OTP only** (no passwords), paired with **token-based sessions** and **server-side RBAC** that evolves cleanly as portals and business features change.

A proposed 15-point design was evaluated against Vahan Souq's stack (**Python/FastAPI + PostgreSQL on Cloud SQL + Next.js PWA + Cloud Run + Secret Manager + Cloud KMS**). Two baseline mismatches were corrected:
1. **Runtime**: Use Python (`secrets`, `hmac`, `hashlib`, `phonenumbers`, `cryptography`) — **never** `Node.js crypto`.
2. **No Redis for MVP**: Use **PostgreSQL-only** for OTP challenges, cooldowns, rate limits, and sessions. Do not introduce Redis or Memorystore for the MVP.

## Accepted Architecture Design

### 1. Mobile Normalization, OTP Generation & Abuse Protection
- Normalize mobile numbers strictly to **E.164** using `phonenumbers` (Python port of Google `libphonenumber`).
- Generate 6-digit OTPs with Python's CSPRNG: `f"{secrets.randbelow(1_000_000):06d}"` (never `random`).
- Own OTP generation, storage, expiry, attempt limits, and verification **in our backend/PostgreSQL** (do not delegate verification state to the SMS vendor) so the SMS provider stays replaceable and audit/security controls remain authoritative.
- Policy: **5-minute expiry**, **max 5 verification attempts**, **resend cooldown**, and **single-use replay prevention** (atomic consume).
- Store OTP verification values as **HMAC-SHA256** using a dedicated secret key (pepper) in Secret Manager; **never** store or log plaintext OTPs. Compare with constant-time `hmac.compare_digest`.
- Enforce **atomic SQL updates and transactions** to prevent parallel-request brute force and OTP replay.
- Apply multi-layer rate limiting (per mobile blind index, per IP, per device), **daily OTP limits**, **configurable SMS spending caps**, and uniform responses to prevent account enumeration.
- Put SMS delivery behind an application **port** (`application/ports/`) with explicit timeouts and bounded retries.

### 2. Mobile Number Confidentiality & Lookup
- Encrypt raw E.164 mobile numbers at rest with **AES-256-GCM** using a unique random 96-bit nonce per encryption, authenticated associated data (AAD), and a stored **`key_version` / key ID** for safe rotation.
- Store a separate deterministic **HMAC-SHA256 blind index** using a distinct secret key (plus index **`key_version`**) for uniqueness constraints and lookup without decrypting rows.
- Enforce separate keys for: (a) OTP HMAC, (b) mobile blind-index HMAC, (c) mobile AES-256-GCM encryption (DEK/KEK), and (d) JWT signing.

### 3. Tokens, Sessions & Cookies (Multi-Portal Mobile-First PWA)
- **Access JWT**: signed with **`ES256`** (`EC_SIGN_P256_SHA256` in Google Cloud KMS), **15-minute expiry**, explicit `kid` header for rotation, strict algorithm allowlist `["ES256"]`, and minimal claims (`iss`, `aud`, `sub`, `sid`, `jti`, `iat`, `nbf`, `exp`, optional `authz_version`). Verify access tokens locally against cached KMS public keys (JWKS) so ordinary verification needs no KMS RPC.
  - *Implementation note*: Cloud KMS returns an ASN.1 DER ECDSA signature (`r`, `s`); convert it to fixed-width raw 64-byte `R || S` (base64url-encoded) as required by JWS `ES256`.
- **Refresh Token**: 32 cryptographically random bytes (`secrets.token_bytes(32)`), opaque URL-safe encoding, **SHA-256 hash stored only** in PostgreSQL (never plaintext).
- **Rotation & Reuse Detection**: atomic PostgreSQL transactions rotate tokens inside a tracked **`family_id`**. If a previously rotated/revoked refresh token is reused, **revoke the entire token family** and emit a high-severity security event.
- **Browser storage (PWA)**: keep access tokens **in memory only** (never `localStorage` / `sessionStorage`). Store refresh tokens in **`Secure`, `HttpOnly`, `SameSite`** cookies with narrow **`Path`** scoping (`Path=/api/auth` where practical — always matched to the mounted auth refresh/logout route prefix).
- **CSRF protection**: enforce explicit CSRF protection and `Origin` (and/or `Referer`) validation on state-changing cookie-authenticated endpoints.
- **Sessions**: store users and multi-device sessions in PostgreSQL with individual logout, logout-all-devices, `expires_at`, `revoked_at`, `revoke_reason`, and minimized device metadata.

### 4. Server-Side RBAC & Object-Level Authorization
- Store authorization state authoritatively in **PostgreSQL** using normalized tables (`roles`, `permissions`, `role_permissions`, `user_roles`) so portals and roles evolve cleanly without hardcoded role enums.
- Enforce **both** server-side RBAC permission checks and object-level ownership/scope checks on every protected endpoint (prevent IDOR and privilege escalation).
- Never trust client-supplied roles, permissions, user IDs, or UI visibility.
- Use `authz_version` / session refresh strategy so role or permission revocations propagate promptly.

### 5. Secrets & Key Management
- **Google Cloud KMS**: stores asymmetric ES256 private signing key material (private key never enters application config or runtime memory); also available for envelope encryption (KEK).
- **GCP Secret Manager**: stores application secrets (`MSG91` credentials, OTP HMAC key, mobile blind-index HMAC key, and DEK/KEK references where applicable) with least-privilege runtime service account access.
- Support rotation via `kid` (JWT / JWKS) and `key_version` (encrypted fields / blind indexes).

### 6. Observability, Error Handling & Clean Architecture
- Emit structured JSON auth & RBAC audit events (OTP sent/throttled/verified/failed, replay/reuse detected, login, refresh, logout, logout-all, mobile-number change, permission denied, role change) with correlation IDs — **never** log plaintext OTPs, mobile numbers, tokens, cookies, HMACs, or secrets.
- Return consistent, client-safe error envelopes avoiding account-existence leaks, crypto details, or stack traces.
- Implement inside a dedicated backend module (e.g., `apps/api/src/vahan_souq/modules/identity/` following `domain/`, `application/`, `infrastructure/`, `presentation/http/`, `contracts/`, `tests/`).
- Cover with unit, PostgreSQL integration, concurrency (parallel OTP guesses & refresh races), cookie/CSRF, RBAC/IDOR, KMS signing-format (DER → raw `R || S`), and Playwright auth E2E tests.

## Finalized Decisions (Accepted)

### 1. OTP / cooldown / rate-limit store — Option A: PostgreSQL-only
- Use PostgreSQL for OTP challenges, expiry, attempts, resend cooldowns, rate-limit counters, and sessions.
- Use atomic SQL updates and transactions to prevent OTP replay and concurrent verification issues.
- Add scheduled cleanup for expired records (e.g., controlled job / Cloud Tasks schedule).
- Do **not** introduce Redis or Memorystore for the MVP.

### 2. SMS provider and toll-fraud controls — MSG91
- Use **MSG91** (`msg91.com`) as the primary OTP SMS provider behind a replaceable port interface.
- Start with **India (`IN` / `+91`)** as the only permitted SMS destination region (enforced server-side after E.164 normalization).
- Implement per-phone, per-IP, and per-device rate limits.
- Add resend cooldowns, daily OTP limits, and configurable SMS spending caps.
- Do **not** implement an automatic paid SMS fallback initially. Keep the provider integration replaceable.

### 3. JWT signing location — Google Cloud KMS
- Use an asymmetric **`ES256`** (`EC_SIGN_P256_SHA256`) signing key in **Google Cloud KMS**.
- Sign access JWTs through the KMS signing API (converting ASN.1 DER signature → raw 64-byte `R || S`).
- Include `kid` in JWT headers to support key rotation; verify locally via cached public keys (JWKS).
- Keep private signing key material strictly inside KMS rather than storing it in application configuration.
- Use **GCP Secret Manager** for application secrets such as MSG91 credentials and HMAC secrets.

### 4. Immediate revocation SLA — Hybrid approach
- Access JWT expiry: **15 minutes**.
- Refresh tokens must be validated against PostgreSQL sessions.
- Check active session status in PostgreSQL for **sensitive operations**.
- Revoke sessions immediately on logout, account suspension, or logout-all.
- Accept that ordinary access tokens may remain usable until expiry (≤15 min) on non-sensitive routes that do not perform a session check.

### 5. Account recovery / mobile-number change
- Require OTP verification of the **new** mobile number.
- Require verification through the **existing** mobile number when the user still has access to it.
- If the existing number is unavailable, use a separate **manual recovery process** with appropriate identity verification.
- Revoke all existing sessions after a successful mobile-number change.
- Record the change in an audit log.

### 6. Multi-tab / flaky-network refresh behavior
- Implement a client-side **single-flight refresh** mechanism so multiple tabs do not independently rotate the same refresh token.
- Use atomic PostgreSQL transactions for refresh-token rotation.
- Implement idempotent handling for refresh retries caused by network failures.
- Detect refresh-token reuse and revoke the affected token family (`family_id`).
- Avoid a broad grace window that could weaken reuse detection.

### 7. Deployment domain topology — Same-site deployment
- Prefer hosting the PWA and API under the **same parent domain**.
- Store refresh tokens in `Secure`, `HttpOnly` cookies with an appropriate `SameSite` policy.
- Use `Path=/api/auth` where practical (matched to the mounted auth route prefix).
- Implement CSRF protection and `Origin` validation.
- If the frontend and backend ever require separate sites, use a **Backend-for-Frontend (BFF) proxy** rather than weakening cookie security.

## Consequences
- Passwordless authentication with no password-storage or password-breach attack surface.
- Encrypted mobile-number storage with a separate HMAC-based lookup index.
- Short-lived access tokens and rotating refresh tokens with reuse detection.
- PostgreSQL remains the single database for authentication state; no Redis infrastructure is required.
- Cloud KMS protects JWT signing keys, while Secret Manager stores application secrets.
- MSG91 provides OTP delivery with configurable anti-SMS-pumping controls restricted initially to India (`+91`).
- Additional implementation complexity is concentrated around encryption/key rotation, KMS signing (incl. DER → `R || S`), CSRF protection, session revocation, and refresh-token concurrency.

## References
- `AGENTS.md`, `skills/vahan-security-standards/SKILL.md`, `skills/vahan-observability/SKILL.md`, `docs/engineering/ERROR_HANDLING.md`, `docs/engineering/LOGGING_AND_MONITORING.md`, `docs/engineering/SECURITY_STANDARDS.md`.
