# Security Standards

## 1. Authentication & Passwordless Mobile + OTP (`ADR-0004` — Accepted)
- Authentication is **passwordless (mobile number + OTP only — no passwords)**. See `docs/architecture/decisions/ADR-0004-passwordless-otp-auth-and-rbac.md`.
- Normalize mobile numbers to **E.164** using `phonenumbers` (Python port of Google `libphonenumber`).
- Generate OTPs using Python CSPRNG (`secrets`), never `random` (and never `Node.js crypto` — API is Python/FastAPI).
- **No Redis for MVP**: store OTP challenges, expiry, attempts, resend cooldowns, rate-limit counters, and sessions in **PostgreSQL** with atomic SQL updates/transactions and scheduled cleanup.
- **MSG91** (`msg91.com`) is the primary SMS OTP provider behind a replaceable port; restrict initially to **India (`IN` / `+91`)** with no automatic paid SMS fallback.
- Own OTP verification state in PostgreSQL (5-min expiry, max 5 attempts atomically, resend cooldown, single-use replay prevention, per-phone/IP/device + daily limits, SMS spending caps, anti-enumeration uniform responses).
- Store OTP digests via **HMAC-SHA256** with a dedicated secret key; compare with constant-time `hmac.compare_digest`. Never store or log plaintext OTPs.
- Encrypt stored mobile numbers using **AES-256-GCM** (unique 96-bit nonce, AAD, `key_version`) and store a separate keyed **HMAC-SHA256 blind index** (`key_version`) for lookups/uniqueness.
- Mobile-number change requires OTP verification of the new number plus existing-number verification (or manual identity-verified recovery if unavailable), revoking all sessions and writing an audit log.

## 2. Token Lifecycle, Cookies, CSRF & Revocation (Multi-Portal PWA)
- Short-lived asymmetric access JWT (`ES256`, 15-min expiry) signed via **Google Cloud KMS** (`EC_SIGN_P256_SHA256`, converting ASN.1 DER → raw 64-byte `R || S`), with `kid` rotation, cached public-key (JWKS) verification, strict algorithm allowlist `["ES256"]`, and validated `iss`/`aud`/`exp`/`nbf`/`sub`/`sid`/`jti`.
- Opaque cryptographically random refresh tokens (`secrets.token_bytes(32)`), stored strictly as **SHA-256 hashes** with atomic PostgreSQL rotation, **`family_id` reuse detection** (revoke whole family on reuse), no broad grace window, client-side single-flight refresh, and idempotent network-retry handling.
- **Hybrid revocation SLA**: validate refresh tokens against PostgreSQL sessions; check active session status for sensitive operations; revoke immediately on logout, account suspension, or logout-all.
- Keep access tokens **in memory only** on web clients (never `localStorage`/`sessionStorage`). Store refresh tokens in `Secure`, `HttpOnly`, `SameSite` cookies (`Path=/api/auth` where practical, matched to mounted auth route prefix) with explicit CSRF protection and `Origin` validation. Prefer same-site parent-domain deployment, or use a BFF proxy if separate sites are ever needed.
- Support multi-device sessions, individual logout, and logout-all-devices.

## 3. Server-Side RBAC & Object-Level Authorization
- Store roles and permissions authoritatively in PostgreSQL (normalized RBAC tables) so portals and roles evolve cleanly.
- Enforce **both** RBAC permission checks and object-level ownership/scope checks server-side on every protected read/write (prevent IDOR and privilege escalation).
- Never trust client-supplied roles, permissions, user IDs, or UI visibility as authorization.

## 4. Application, Media & Cloud Security
- Validate all inputs; encode outputs; use parameterized SQL/ORM. Protect against SQLi, XSS, CSRF, SSRF, and path traversal.
- Keep CORS narrow (never wildcard origins with credentials).
- Scope presigned R2 URLs to one object/operation with short expiry; verify existence, ownership, size, and MIME server-side before marking complete.
- **Cloud KMS** protects JWT signing private keys (never in app config). **GCP Secret Manager** stores application secrets (MSG91 credentials, HMAC secrets) with separate keys per purpose and rotation via `kid` / `key_version`.
- Use least-privilege service accounts and GitHub Actions Workload Identity Federation (no JSON keys).
- Redact all secrets, OTPs, tokens, cookies, presigned URLs, and unnecessary PII centrally in logs.
- Scan dependencies, container images, and Git history for leaked credentials.
- Security-sensitive changes require independent review (`security-review` agent) and human approval.
