# Contributing to Vahan Souq

## Before Writing Any Code
1. Read `AGENTS.md` and `docs/AI_AGENT_WORKFLOW.md`.
2. Confirm product functionality and acceptance criteria before implementing behavior.
3. Complete the **System Design Verification Gate** (`skills/vahan-system-design-gate/SKILL.md`).
4. Respect the frozen monorepo structure (`docs/engineering/FILE_STRUCTURE.md`) and frozen AI baseline (`skills/FREEZE.md`).

## Change Rules
- **Modular monolith**: Keep domain modules isolated. Communicate through `contracts/` or domain/outbox events.
- **Database changes**: Every schema change uses an Alembic migration reviewed for constraints, indexes, locking, and expand/contract safety.
- **Contracts**: Update OpenAPI, `packages/contracts`, and `packages/api-client` together.
- **Frozen skills/agents/rules**: Require explicit human approval and a version bump in `skills/FREEZE.md`.
- **Material architecture decisions**: Record an ADR under `docs/architecture/decisions/` before implementing.

## Pull Request Checklist
- Fill out `.github/PULL_REQUEST_TEMPLATE.md` including the System Design Verification Gate block.
- Report exact format, lint, type-check, test, and build commands executed.
- Do not commit secrets, `.env` files, or fake lockfiles.
- Production deploys, destructive SQL, IAM changes, and Terraform applies require explicit human approval.
