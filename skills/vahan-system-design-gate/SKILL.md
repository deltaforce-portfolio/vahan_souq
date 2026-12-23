---
name: vahan-system-design-gate
description: >-
  Mandatory pre-implementation verification gate for Vahan Souq. Always use before
  implementing any feature, module, API endpoint, database schema/migration, async
  job, UI flow, or refactor to verify correct system design, bounded context,
  Clean Architecture boundaries, design patterns, reliability, security, UI/UX,
  and ADR compliance.
---

# Vahan Souq — System Design Verification Gate

Run this gate **every time before writing production code**. Do not skip it for "small" backend, database, security, or cross-cutting changes (for trivial copy/typo fixes, state "Trivial change — gate bypassed" in one line).

## Step 1: Verify Preconditions
- Inspect the owning module, neighboring files, existing tests, `docs/architecture/`, and relevant ADRs.
- Confirm the functionality is actually approved/specified. If business rules are unconfirmed or ambiguous, **STOP and ask** instead of inventing requirements.

## Step 2: Emit the Design Verification Gate Summary
Before editing code, present a concise block covering every applicable item:

```markdown
### System Design Verification Gate
- **Task / Scope**: <what is changing>
- **Requirement status**: <Confirmed | Blocked on open question>
- **Bounded context / Owning module**: <owning module / portal feature>
- **Layer placement**: <exact folders in docs/engineering/FILE_STRUCTURE.md>
- **Dependency direction check**: presentation -> application -> domain; infrastructure implements ports (no forbidden imports)
- **Design patterns selected (+ why necessary)**:
  - <Pattern>: <invariant or coupling problem it solves>
  - Avoided ceremony: <pattern intentionally NOT used>
- **Data, transactions & concurrency**: <transaction owner, DB constraints, lock/optimistic version/exclusion strategy, expand/contract migration>
- **Async / reliability / idempotency**: <sync vs Outbox + Cloud Tasks, idempotency key, timeout & bounded retry>
- **Security, authN/RBAC & privacy**: <passwordless mobile+OTP / ADR-0004 compliance, server-side RBAC + object-level authZ, CSRF/cookie safety, R2 scope, no OTP/token/PII leaks>
- **UI/UX, A11y & Performance** (if web): <Server vs Client component, loading/empty/error/offline/permission states, WCAG 2.2 AA, CWV/bundle impact>
- **Logging, error handling & metrics**: <structured JSON events, correlation ID, central redaction, auth/RBAC audit logs, standard error envelope, no silent catches>
- **Verification tests**: <unit | integration | contract | architecture | Playwright E2E>
- **ADR required?**: <No | Yes — link/draft ADR-XXXX>
```

## Step 3: Hard Stop Conditions (Reject & Escalate)
Stop immediately and propose a redesign or ADR instead of implementing if any of these are true:
1. Domain layer would import FastAPI, SQLAlchemy, Pydantic HTTP schemas, Cloud SDKs, or infrastructure code.
2. One module would directly import another module's ORM model, repository implementation, or database table.
3. Durable async work would rely on in-process `asyncio.create_task` / FastAPI `BackgroundTasks`.
4. Contention-sensitive allocation or state change relies only on a prior `SELECT` check without DB constraint/locking.
5. Client state or UI visibility is used as authorization.
6. Large media bytes would stream through Cloud Run instead of presigned R2 uploads.
7. A new microservice, database, cache, queue, Cloud Run service, or UI framework is introduced without an approved ADR.
8. A destructive migration, IAM change, production deploy, or secret change lacks explicit human approval.
9. Patterns (e.g., Strategy, Builder, Factory, CQRS, Event Bus) are added purely speculatively with no real invariant or variation.
10. Auth uses passwords, `Node.js crypto`, `localStorage` tokens, missing RBAC/object authZ, non-India SMS destinations / unapproved paid fallback, or introduces Redis/Memorystore for MVP (`ADR-0004` Accepted: PostgreSQL-only, MSG91, Cloud KMS ES256).

## Related Skills
- `vahan-architecture`
- `vahan-design-patterns`
- `vahan-adr`
