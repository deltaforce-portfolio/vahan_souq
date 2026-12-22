# Testing Strategy

## Backend
- Unit: domain entities, policies, state machines, application use cases.
- Integration: repositories, SQLAlchemy, PostgreSQL constraints, transactions and migrations.
- API/contract: auth, validation, response/error contracts.
- Resilience: idempotency, retries, duplicate tasks, outbox recovery and external adapter failures.

## Frontend
- Component/unit tests for meaningful state and interactions.
- Playwright E2E for critical end-to-end user journeys across all active portals and roles.
- Accessibility and responsive checks for critical workflows.

## Environments
Use disposable/test databases and fake external services for routine CI. Keep production data out of tests. Make test data deterministic and isolate parallel runs.

## Completion criteria
A task is complete only when relevant tests and checks ran, results are reported, known gaps are stated, and docs/contracts are updated where necessary.
