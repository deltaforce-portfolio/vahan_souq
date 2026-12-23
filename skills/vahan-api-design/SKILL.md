---
name: vahan-api-design
description: HTTP API contract design. Use when relevant to Vahan Souq implementation, review or design.
---

# Vahan Souq API design skill

- Design resource and action endpoints around domain use cases, not database tables.
- Use consistent naming, status codes, pagination, filtering and sorting.
- Validate inputs and return the standard client-safe error envelope (`code`, `message`, `details`, `request_id`) with deterministic HTTP status mapping (`400`/`422`/`401`/`403`/`404`/`409`/`429`/`502`/`503`/`500`) — never leak stack traces or internal details.
- Define authentication (passwordless mobile + OTP token scheme per `ADR-0004`), server-side RBAC permission, and object-level ownership authorization for every operation.
- Define CSRF protection, `Origin`/`Referer` verification, and narrow `Path`-scoped `HttpOnly` cookie semantics for any cookie-authenticated endpoints (refresh/logout).
- Support idempotency for retryable create/command operations where duplicate effects are harmful.
- Use optimistic concurrency/version checks for stale updates where needed.
- Separate public API DTOs from domain entities and ORM models.
- Prevent account enumeration on authentication/OTP endpoints with uniform safe responses.
- Version only when compatibility needs justify it; prefer additive evolution.
- Update OpenAPI and contract tests with API changes.
