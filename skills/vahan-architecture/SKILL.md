---
name: vahan-architecture
description: Architecture workflow for Vahan Souq. Use when relevant to Vahan Souq implementation, review or design.
---

# Vahan Souq architecture skill

Use this skill for cross-module design, new domains, major refactors, integrations, scaling or reliability changes.

## Required process
1. Read `docs/architecture/SYSTEM_OVERVIEW.md`, `MODULE_BOUNDARIES.md`, relevant ADRs and current code.
2. Identify the bounded context and owning module.
3. Define domain invariants, aggregate boundaries, commands/queries, ports and integration contracts.
4. Preserve dependency direction: presentation → application → domain; infrastructure implements ports.
5. Prefer in-process module interfaces and explicit contracts over internal HTTP calls.
6. Use domain events for meaningful facts; use an outbox when publication must be reliable.
7. Specify consistency, idempotency, retries, concurrency and failure recovery.
8. Compare complexity, reliability, cost and operational burden before proposing new infrastructure.
9. Record material decisions in an ADR.

## Default architecture
A modular monolith, deployed as the existing API service, with clear domain modules. Separate Cloud Run web and API services. Cloud Tasks handles durable background work. PostgreSQL is the transactional source of truth. R2 stores media objects.

## Reject
- Circular module dependencies.
- Domain imports from frameworks or infrastructure.
- Shared database tables with unclear ownership.
- Generic frameworks built for hypothetical future requirements.
- New microservices or queues without evidence.
