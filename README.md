# Vahan Souq — Monorepo & Frozen AI Engineering Baseline

Vahan Souq is a modular web platform with evolving portals and business capabilities.

> **Current Phase**: Architecture, monorepo folder structure, AI skills, specialist agents, and engineering rules are **frozen** prior to confirming product functionality. No business logic, database tables, or fake lockfiles have been invented yet.

## Supported AI Environments
- **Google Antigravity** — `AGENTS.md` + `.agents/skills.json` -> `skills/`
- **VS Code + GitHub Copilot** — `.github/copilot-instructions.md`, `.github/instructions/`, `.github/agents/`
- **Cursor** — `.cursor/rules/vahan-souq.mdc` -> `AGENTS.md` & `skills/`
- **Claude Code** — canonical sources in `AGENTS.md`, `skills/`, and `.github/agents/`

## Frozen Baseline Summary
- **Mandatory Pre-Implementation Gate**: Every feature/change MUST pass the **System Design Verification Gate** (`AGENTS.md` + `skills/vahan-system-design-gate/SKILL.md`) before writing production code.
- **Canonical Skills**: 18 frozen skills in `skills/` (see [`skills/README.md`](./skills/README.md) and [`skills/FREEZE.md`](./skills/FREEZE.md)).
- **Specialist Agents**: 13 frozen agents in `.github/agents/` (workflow in [`docs/AI_AGENT_WORKFLOW.md`](./docs/AI_AGENT_WORKFLOW.md)).
- **Monorepo Layout**: Frozen skeleton documented in [`docs/engineering/FILE_STRUCTURE.md`](./docs/engineering/FILE_STRUCTURE.md).

## Architecture Baseline
- One GitHub monorepo (`apps/api`, `apps/web`, `packages/`, `database/`, `infrastructure/`).
- Next.js App Router + React + TypeScript mobile-first PWA organized into extensible, role-based portal route groups.
- Python + FastAPI + Pydantic + SQLAlchemy 2.x + Alembic modular monolith (pragmatic DDD & Clean Architecture).
- PostgreSQL on Google Cloud SQL (controlled Alembic release migrations).
- Cloudflare R2 direct browser-to-R2 presigned uploads with server-side verification.
- Two stateless Google Cloud Run services (`api`, `web`).
- Transactional Outbox + Google Cloud Tasks for durable async work.
- GitHub Actions with Workload Identity Federation (no long-lived JSON keys).

## Intentionally Deferred (Until Functionality & Toolchain Are Confirmed)
- App manifests/lockfiles (`pyproject.toml`, `uv.lock`, `package.json`, `pnpm-lock.yaml`, `next.config.ts`, `alembic.ini`) — initialize with real `uv` / `pnpm` commands once ready.
- Deployable workflow YAML (`ci-api.yml`, `ci-web.yml`, `deploy-*.yml`, `pr-checks.yml`), Dockerfiles, Cloud Run `service.yaml`, and scripts — author once target toolchain versions and GCP project settings are confirmed.
- Domain business logic, database schema migrations, and UI features — implement only after requirements pass the System Design Verification Gate.

## Security & Approval Boundaries
- Coding agents are assistants, not trusted authorities.
- Never commit secrets or `.env` files (use `.env.example` as a template only).
- Human approval is required for production deployments, destructive SQL, IAM/permission changes, Terraform applies, secret rotation, and edits to frozen skills/agents/rules.
