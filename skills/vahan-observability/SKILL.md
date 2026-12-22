---
name: vahan-observability
description: >-
  Structured logging, central PII/secret redaction, error-event correlation,
  auth/RBAC audit logging, metrics, distributed tracing, and alerting workflow
  for Vahan Souq. Use when adding endpoints, use cases, auth flows, DB queries,
  async tasks, integrations, or production diagnostics.
---

# Vahan Souq — Logging, Audit & Observability Skill

Instrument every critical boundary consistently across `apps/api`, `apps/web`, and async task workers (see `docs/engineering/LOGGING_AND_MONITORING.md` and `docs/engineering/ERROR_HANDLING.md`).

## Structured Logging Requirements
- Emit structured JSON logs with: `timestamp` (UTC), `severity`, `service`, `revision`, `event` (dot-separated), `request_id`/`correlation_id`, `trace_id`/`span_id`, pseudonymous `actor_id`/`session_id`, and safe outcome fields (`duration_ms`, `status_code`, `error_code`, `attempt`).
- Cover every boundary:
  1. HTTP request lifecycle (low-cardinality route template).
  2. Auth & RBAC audit events (OTP sent/throttled/failed/verified, replay, refresh, refresh reuse detected, login, logout, logout-all, permission denied, role change).
  3. Domain use-case transitions and failures.
  4. DB slow queries, pool pressure, lock/serialization retries, and constraint conflicts.
  5. External adapters (R2 sign/verify, SMS provider, Cloud Tasks enqueue/delivery/retry/DLQ).
  6. Frontend error boundaries with correlation IDs.
- Log unexpected errors **once** at the owning boundary (no duplicate stack traces across layers).

## Mandatory Redaction
Enforce centralized log redaction. **Never** log plaintext OTPs, raw mobile numbers, JWTs, refresh tokens, cookies, `Authorization`/CSRF headers, HMACs, encryption keys, presigned R2 URLs, passwords, or raw request/response bodies.

## Metrics, Tracing & Alerts
- Track RED metrics, saturation, DB pool pressure, task age/retries/DLQ, upload failures, OTP throttling spikes, and refresh-token reuse alerts.
- Propagate `correlation_id` and trace context across HTTP → Outbox → Cloud Tasks → worker logs.
- Avoid high-cardinality labels (user IDs, phone numbers, raw paths) in metrics.
- Define actionable alerts with owner, severity, and runbook. Never claim observability exists until verified in config and runtime.
