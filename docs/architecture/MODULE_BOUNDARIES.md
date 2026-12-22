# Module Boundaries

## Principle
The backend is a modular monolith. Each module owns its domain behavior, invariants, and persistence tables. Modules communicate through explicit published contracts (`contracts/`) or meaningful domain/outbox events — never by reaching into another module's tables, ORM models, or internals.

## Bounded Context Policy
- Specific business modules, workflows, and web portals are **not frozen** — add or evolve modules only when product functionality is confirmed.
- Keep identity/access and cross-cutting platform primitives cleanly separated from business modules.
- Document every confirmed bounded context and its published interface here once approved.

## Rules
1. Each module owns its aggregates, repositories, use cases, and persistence mapping.
2. Cross-module access goes through a published application interface or contract (`modules/<name>/contracts/`).
3. Do not import another module's infrastructure or ORM models.
4. Avoid shared mutable tables and circular imports.
5. Keep cross-module transactions minimal; document consistency requirements.
6. Use the transactional outbox when reliable asynchronous event publication is required.
7. Shared code belongs in `shared/` only when it is genuinely generic and stable.

## Lifecycle & Versioning Principle
When a domain concept has distinct lifecycles (e.g., request, assignment, execution, publication), model them as separate explicit state machines rather than overloading a single status column. When templates or published artifacts require traceability, version them immutably so historical records stay bound to the version they were created with.
