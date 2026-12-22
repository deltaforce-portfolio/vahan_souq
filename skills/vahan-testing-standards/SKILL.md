---
name: vahan-testing-standards
description: Risk-based testing workflow. Use when relevant to Vahan Souq implementation, review or design.
---

# Vahan Souq testing skill

Select tests based on changed behavior and risk.

## Backend
- Unit: entities, value objects, policies, state transitions and use cases.
- Integration: repositories, SQL constraints, transactions, migrations, HTTP adapters.
- Contract: request/response and module integration contracts.
- Resilience: timeouts, retries, idempotency, duplicate task delivery and outbox replay.

## Frontend
- Component tests for meaningful interaction and state.
- Playwright E2E for the critical end-to-end journeys across all active portals and roles.
- Responsive and accessibility checks for critical screens.

## Data and concurrency
Test duplicate command attempts, simultaneous contention-sensitive claims, transaction rollback, stale updates, unique/exclusion constraints, query correctness, and migration compatibility.

Use deterministic fixtures, isolated test data and controlled external-service fakes. Add regression tests for defects. Report exact commands, pass/fail/skipped status and limitations.
