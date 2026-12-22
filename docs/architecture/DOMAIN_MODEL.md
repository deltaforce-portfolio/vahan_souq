# Domain Modelling Guide (Domain-Agnostic Baseline)

Product functionality and bounded contexts are **not yet confirmed**. Do NOT finalize aggregates, entities, or database tables until requirements are approved through the **System Design Verification Gate** (`skills/vahan-system-design-gate/SKILL.md`).

## Modelling Standards
- Model each confirmed bounded context inside its own backend module under `apps/api/src/vahan_souq/modules/<domain>/`.
- Separate **invariants** (must always hold inside a single transaction → aggregate + DB constraint) from **eventual reactions** (domain event + transactional outbox).
- Use **Value Objects** for validated immutable concepts defined by value, and **Entities/Aggregates** only where persistent identity and lifecycle rules exist.
- Avoid overloading a single `status` field for independent lifecycles; use **explicit state machines** per lifecycle with guarded, auditable transitions.
- Version templates, configurations, and published artifacts immutably when historical records must stay reproducible.
- Require server-side ownership and upload verification for any media metadata linked to a domain resource.
- Enforce critical invariants in both the domain model and PostgreSQL (`NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY`, `EXCLUDE` where applicable).

## Before Modelling Any New Domain
Confirm with stakeholders:
1. Core actors, roles, and active portals (extensible — never hard-coded).
2. Exact business invariants, conflict/contention rules, and edge cases.
3. Lifecycle transitions, cancellation/reversal rules, and immutability needs.
4. Data retention, privacy, and audit requirements.
5. Expected read/write patterns (to drive normalization, targeted indexing, and query design).
