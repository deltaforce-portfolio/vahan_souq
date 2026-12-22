---
name: vahan-design-patterns
description: >-
  Pragmatic DDD, Clean Architecture, and GoF design pattern guide mapped directly
  to the Vahan Souq modular monolith folder structure. Use when designing or
  implementing domain models, use cases, state machines, policies, specifications,
  strategies, builders, adapters, or module contracts in apps/api.
---

# Vahan Souq — Design Patterns & Layer Mapping

Use the **simplest pattern that genuinely protects an invariant, isolates volatility, or enforces a boundary**. Reject ceremony that adds indirection with zero payoff.

## Folder-to-Pattern Map (`apps/api/src/vahan_souq/modules/<module>/`)

| Folder | Pattern / Role | Use When | Avoid When |
| :--- | :--- | :--- | :--- |
| `domain/entities/` | **Entity** (identity + lifecycle) | Concept has persistent identity and mutable lifecycle rules. | Pure descriptive data without identity (use Value Object). |
| `domain/value_objects/` | **Value Object** (immutable, validated) | Concept is defined by value (e.g., money, identifier code, time range, coordinate, percentage). | Wrapping every primitive unnecessarily. |
| `domain/aggregates/` | **Aggregate Root** | Consistency boundary enforcing invariants across related entities inside one transaction. | Giant "god aggregates" loading whole graphs unnecessarily. |
| `domain/events/` | **Domain Event** (past-tense immutable fact) | Something meaningful occurred that other handlers/modules react to (e.g., `<Entity><PastTenseAction>`). | CRUD chatter with no subscriber or audit need. |
| `domain/enums/` | **Typed Enum / Literal** | Closed domain vocabularies and statuses. | Unbounded configurable values (use versioned data). |
| `domain/policies/` | **Policy** (rule encapsulation) | Business eligibility, authorization, or lifecycle rules that evolve independently. | Trivial single `if` used once. |
| `domain/specifications/` | **Specification** | Composable boolean predicates reused across validation and querying. | Single fixed query condition. |
| `domain/strategies/` | **Strategy** | Interchangeable algorithms selected by rule or configuration. | Only one implementation exists with no near-term variant. |
| `domain/state_machines/` | **Explicit State Machine** | Distinct lifecycle transitions with guards, allowed paths, and auditability. | Free-form overloaded `status` column mutated everywhere. |
| `domain/services/` | **Domain Service** | Pure domain logic spanning multiple entities/aggregates without belonging to one. | Orchestration, DB commits, or I/O (belongs in `application/use_cases/`). |
| `domain/repositories/` | **Repository Port (Protocol/ABC)** | Persistence contract expressed in domain types. | Exposing SQLAlchemy `Session`, `Select`, or ORM models. |
| `domain/exceptions/` | **Domain Exceptions** | Explicit invariant violations translated at HTTP boundary. | Raising `HTTPException` inside domain code. |
| `application/use_cases/` | **Use Case / Command & Query Handler** | One cohesive application workflow with explicit input/output DTO and transaction boundary. | Fat multi-purpose "Manager"/"Service" classes. |
| `application/ports/` | **Port (Protocol/ABC)** | External capability contract (storage, PDF renderer, task dispatcher, clock, ID generator, outbox). | Wrapping internal pure helpers with fake interfaces. |
| `application/event_handlers/` | **Event Handler** | Reacting to domain events cleanly inside or across modules (idempotent). | Hidden cascading side effects. |
| `application/builders/` | **Builder** | Complex multi-step object/report assembly with invariant validation. | Simple 3-field dataclass construction. |
| `application/validators/` | **Application Validator** | Cross-field/workflow preconditions needing repository lookups before execution. | Duplicating transport syntax checks (Pydantic) or core entity invariants (domain). |
| `application/dto/` | **Application DTO** | Typed input/output records decoupling use cases from HTTP schemas and ORM models. | Returning ORM instances from use cases. |
| `infrastructure/persistence/` | **Data Mapper + Repository Adapter** | SQLAlchemy 2.x ORM `models/`, pure `mappers/` (ORM <-> Domain), `repositories/`. | Putting business logic in ORM methods or mutating ORM models in routers. |
| `infrastructure/storage/` | **Adapter** (e.g., `cloudflare_r2/`) | Implementing storage port with presigned URL generation & metadata verification. | Importing R2/S3 SDK in domain or application. |
| `infrastructure/reporting/` | **Document / Export Adapter** | Implementing document/export ports (deterministic, retryable, versioned). | Generating heavy documents inline inside synchronous user-facing HTTP requests. |
| `infrastructure/messaging/outbox/` | **Transactional Outbox** | Writing events/jobs atomically inside the business DB transaction for reliable Cloud Tasks dispatch. | Publishing to external queues before DB commit. |
| `presentation/http/` | **Thin Controller / Adapter** | `routers/`, `schemas/` (Pydantic), `dependencies/`, `controllers/` translating HTTP <-> Use Case DTOs. | Business rules, direct SQLAlchemy queries, or manual transaction juggling in routers. |
| `contracts/` | **Published Module Interface** | Narrow public API other modules may depend on. | Exposing module internals or ORM models. |

## Core Dependency Rule
- `presentation` -> `application` -> `domain`
- `infrastructure` -> implements `application/ports` and `domain/repositories`
- `bootstrap/container.py` wires concrete adapters to ports (Composition Root — no service locator globals).
- Cross-module communication goes through `modules/<other>/contracts/` or domain/outbox events.

## Verification
Enforce import rules automatically via architecture tests under `apps/api/tests/architecture/` (e.g., `import-linter` or AST checks) once the Python package is initialized.
