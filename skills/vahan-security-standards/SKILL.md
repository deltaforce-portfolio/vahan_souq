---
name: vahan-security-standards
description: >-
  Defensive application, authentication (passwordless mobile + OTP via MSG91,
  PostgreSQL-only, Cloud KMS ES256 JWT, refresh rotation, CSRF), server-side
  RBAC, media, and cloud security workflow. Use when designing, implementing, or
  reviewing auth, roles, permissions, PII, uploads, error handling, secrets,
  logging redaction, or infrastructure.
---

# Vahan Souq — Security, Auth & RBAC Skill

Threat-model changes involving identity, sessions, RBAC, personal data, uploads, generated artifacts, payments, privileged actions, or infrastructure.

## 1. Passwordless Mobile + OTP Auth (`ADR-0004` — Accepted)
See `docs/architecture/decisions/ADR-0004-passwordless-otp-auth-and-rbac.md` for full details.

- **Passwordless only**: mobile number + OTP; no passwords.
- **Runtime**: Python/FastAPI (`secrets`, `hmac`, `hashlib`, `phonenumbers`, `cryptography`) — **never** `Node.js crypto`.
- **No Redis for MVP**: store OTP challenges, expiry, attempts, resend cooldowns, rate-limit counters, and sessions in **PostgreSQL** with atomic SQL updates/transactions and scheduled cleanup.
- **SMS provider**: **MSG91** (`msg91.com`) behind a replaceable application port; **India (`IN` / `+91`)** destination region only initially; no automatic paid SMS fallback initially.
- **Backend-owned OTP state**: generate, HMAC-hash, expire, attempt-limit, and verify OTPs in PostgreSQL (do not delegate verification state solely to MSG91).
- Normalize to **E.164**; generate 6-digit OTP via `secrets.randbelow(1_000_000)` zero-padded.
- Enforce **5-min expiry**, **max 5 attempts (atomic increment)**, **resend cooldown**, **single-use replay prevention**, per-phone/IP/device rate limits, **daily OTP limits**, **configurable SMS spending caps**, and uniform anti-enumeration responses.
- Store OTP digest via **HMAC-SHA256** (dedicated secret key in Secret Manager) and compare with `hmac.compare_digest`. Never store or log plaintext OTPs.
- Encrypt mobile numbers with **AES-256-GCM** (unique 96-bit nonce, AAD, `key_version`) + separate keyed **HMAC-SHA256 blind index** (`key_version`) for lookups/uniqueness.
- **Mobile-number change / recovery**: OTP-verify new number + verify existing number when accessible (separate manual identity-verified recovery when unavailable); revoke all sessions and audit-log the change.

## 2. Token Lifecycle, Cookies, CSRF & Revocation (Multi-Portal PWA)
- **Access JWT**: **`ES256`** signed via **Google Cloud KMS** (`EC_SIGN_P256_SHA256`, converting ASN.1 DER → raw 64-byte `R || S`), **15-min expiry**, `kid` header for rotation, strict algorithm allowlist `["ES256"]`, validated `iss`/`aud`/`sub`/`sid`/`jti`/`iat`/`nbf`/`exp`; verify locally using cached KMS public keys (JWKS).
- **Refresh token**: 32 random bytes (`secrets.token_bytes(32)`), **SHA-256 hash stored only**, atomic PostgreSQL rotation with **`family_id` reuse detection** (revoke entire family on reuse). Avoid broad grace windows that weaken reuse detection.
- **Client refresh**: single-flight refresh lock across tabs + idempotent retry handling for network failures.
- **Hybrid revocation SLA**: validate refresh tokens against PostgreSQL sessions; check active session status in PostgreSQL for **sensitive operations**; revoke immediately on logout, account suspension, or logout-all (ordinary access tokens may remain valid up to 15 min on non-sensitive routes).
- **Browser storage & cookies**: keep access tokens **in memory only** (never `localStorage`/`sessionStorage`). Store refresh tokens in `Secure`, `HttpOnly`, `SameSite` cookies (`Path=/api/auth` where practical, matched to mounted auth route prefix) with explicit CSRF protection and `Origin` validation. Prefer **same-site parent-domain deployment**, or use a **BFF proxy** if separate sites are ever required.
- Support multi-device sessions, individual logout, and logout-all-devices.

## 3. Server-Side RBAC & Object-Level Authorization
- Store normalized RBAC tables (`roles`, `permissions`, `role_permissions`, `user_roles`) in PostgreSQL so portals/roles evolve cleanly.
- Enforce **both** RBAC permission check and object-level ownership/scope check server-side on every protected read/write (prevent IDOR & privilege escalation).
- Never trust client-supplied roles, permissions, user IDs, or UI visibility.

## 4. Application, Logging & Error Hygiene
- Validate inputs; encode outputs; parameterized SQL/ORM; protect SQLi, XSS, CSRF, SSRF, and path traversal.
- Narrow CORS (never wildcard with credentials).
- Return client-safe error envelopes without stack traces, account existence leaks, or crypto details.
- Redact OTPs, mobile numbers, JWTs, refresh tokens, cookies, HMACs, keys, presigned URLs, and raw request bodies centrally in logs.

## 5. Media, Secrets & Cloud Supply Chain
- Short-lived, object-scoped presigned R2 URLs; verify existence, ownership, size, MIME, and completion server-side. Never trust browser MIME alone.
- **Cloud KMS** holds asymmetric ES256 JWT private signing key material (never in app config/memory). **Secret Manager** holds application secrets (MSG91 credentials, HMAC secrets). Rotate keys via `kid` and `key_version`.
- Least-privilege IAM, GitHub OIDC/WIF (no JSON keys), dependency/container/secret scanning, and pinned CI actions.

Do not perform destructive or exploitative tests on production. Document confirmed findings separately from assumptions.
