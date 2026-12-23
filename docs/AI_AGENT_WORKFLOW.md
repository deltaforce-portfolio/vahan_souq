# AI Agent Workflow

## Feature delivery (Mandatory Gate Order)
0. **System Design Verification Gate** (`system-design-verifier` + `vahan-system-design-gate` skill): verify requirement clarity, bounded context, Clean Architecture layers, design patterns, DB/tx/concurrency, async/idempotency, security, UI/UX/A11y/perf, observability, tests, and ADR needs **BEFORE writing production code**.
1. Developer confirms user outcome, functionality scope, and acceptance criteria.
2. `architect` designs non-trivial cross-module, data, or infrastructure changes (plus ADR when material).
3. `api-contracts` aligns OpenAPI, `packages/contracts`, and `packages/api-client` when HTTP contracts change.
4. `ui-ux` + `accessibility` validate journeys, states, outdoor/mobile ergonomics, and WCAG 2.2 AA before/with frontend build.
5. Specialist implements the owned area (`backend`, `frontend`, `database`, or `devops`).
6. `database` reviews normalization (1NF–3NF/BCNF), constraints, targeted indexes, query plans (`EXPLAIN (ANALYZE, BUFFERS)`), concurrency, and Alembic expand/contract migrations.
7. `performance` reviews hot paths, N+1 queries, Core Web Vitals, bundle impact, and Cloud Run/SQL pool sizing when material.
8. `qa` defines and verifies risk-based tests (unit, integration, contract, architecture, Playwright E2E).
9. `security-review` reviews auth, object-level authZ, R2 uploads, external integrations, secrets, and IAM.
10. `code-review` independently reviews the diff.
11. CI enforces automated checks.
12. Human reviews and approves merge/deployment.

## Lightweight changes
Do not invoke every agent for trivial copy/typo edits. Always run the `vahan-system-design-gate` check on any feature, domain, DB, API, async, security, or UI-flow change.

## Handoffs
A handoff should include:
- System Design Verification Gate verdict (`PASS` / `PASS WITH CONDITIONS` / `BLOCKED`).
- Goal and acceptance criteria.
- Relevant files/modules and layer placement.
- Decisions, chosen patterns, and constraints.
- API/data/event contract.
- Tests required and run.
- Risks and open questions.

## Freeze & approval boundaries
- Frozen skills, agents, and rules require human approval to modify (see `skills/FREEZE.md`).
- Human approval is required for production deployment, destructive database operations, IAM/permission changes, secret rotation, Terraform/infrastructure apply, and irreversible data changes.
