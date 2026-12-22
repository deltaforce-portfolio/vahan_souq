# File Structure Policy (Frozen Monorepo Skeleton)

The repository is a single GitHub monorepo. The directory skeleton is **frozen before feature implementation** so every AI agent and developer places files in the exact agreed architecture.

> Note: Empty folders use `.gitkeep` (non-Python) or `__init__.py` (Python packages) solely to preserve the frozen structure in Git until confirmed functionality is implemented. Do NOT add speculative business logic, fake lockfiles, or unconfirmed features.

## Root layout
- `apps/api/` — Python FastAPI modular monolith (`src/vahan_souq/`, `migrations/`, `tests/`)
- `apps/web/` — Next.js App Router mobile-first PWA (`src/`, `tests/`)
- `packages/` — Only genuinely shared, stable code/configs (`ui/`, `api-client/`, `contracts/`, `eslint-config/`, `typescript-config/`)
- `database/` — Development/test seeds and operational SQL scripts (schema DDL belongs exclusively in `apps/api/migrations/`)
- `infrastructure/` — Cloud Run service configs, Cloud SQL & Cloudflare R2 runbooks, deploy & migration scripts
- `.agents/` — Antigravity customization root (`.agents/skills.json` -> `skills/`)
- `.cursor/rules/` — Cursor always-apply rule pointing to `AGENTS.md`
- `.github/` — Workflows, PR template, CODEOWNERS, Copilot agents (13), scoped instructions (5), `copilot-instructions.md`
- `skills/` — Canonical portable AI skills (18) + `FREEZE.md`
- `docs/` — Durable docs (`architecture/`, `database/`, `api/`, `backend/`, `frontend/`, `engineering/`, `infrastructure/`, `deployment/`, `development/`, `quality/`, plus domain-specific subfolders as requirements are confirmed)
- `scripts/` — Root developer helper scripts (`dev.sh`, `test.sh`, `lint.sh` when toolchains are initialized)

## Backend (`apps/api/src/vahan_souq/`)
- `main.py` — Thin ASGI entry point delegating to `bootstrap/`
- `bootstrap/` — Application factory, DI composition root (`container.py`), and FastAPI dependency wiring
- `core/` — Cross-cutting platform infrastructure (`config/`, `database/`, `security/`, `exceptions/`, `logging/`, `observability/`)
- `shared/` — Truly generic, stable abstractions only (`domain/`, `application/`, `infrastructure/`, `utils/`) — avoid dumping grounds
- `modules/<domain>/` — domain-owned backend modules (the initial `inspection/` folder is a starter scaffold, not a fixed/complete module list):
  - `domain/` — `entities/`, `value_objects/`, `aggregates/`, `events/`, `enums/`, `policies/`, `specifications/`, `strategies/`, `state_machines/`, `services/`, `repositories/`, `exceptions/` (zero framework/infrastructure imports)
  - `application/` — `use_cases/<capability>/`, `ports/`, `event_handlers/`, `builders/`, `validators/`, `dto/`
  - `infrastructure/` — `persistence/{models,mappers,repositories}/`, `storage/cloudflare_r2/`, `integrations/`, `reporting/pdf/`, `messaging/outbox/`
  - `presentation/http/` — `controllers/`, `schemas/`, `dependencies/`, `routers/`
  - `contracts/` — Published interface other modules may import
  - `config/` — Module-specific configuration
  - `tests/` — Fast, isolated module unit/domain tests

## Backend test placement convention
- `apps/api/src/vahan_souq/modules/<domain>/tests/` — isolated module unit/domain tests
- `apps/api/tests/unit|integration|contract|architecture|e2e/` — cross-module, database/transaction, HTTP contract, architecture boundary (`import-linter`), and end-to-end tests

## Frontend (`apps/web/src/`)
- `app/` — Extensible portal route groups (e.g., `(<portal>)/...`), `api/`, `layout.tsx`, `page.tsx`. Additional portals may be added as requirements evolve.
- `features/<domain>/` — Domain-specific UI & workflows aligned to confirmed product capabilities (current `inspection/` subfolders are starter layout placeholders).
- `components/` — Reusable UI primitives (promote to `packages/ui/` only when genuinely shared across apps)
- `hooks/` — Reusable hooks
- `lib/` — Low-level utilities & config
- `services/` — API/data access boundaries
- `stores/` — Ephemeral client UI state ONLY (never duplicate server truth or authorization)
- `styles/` — Design tokens & global CSS
- `types/` — Shared frontend types only when not generated in `packages/contracts/` / `packages/api-client/`
- `apps/web/tests/e2e/` — Playwright end-to-end tests

## Rules
- Follow `AGENTS.md` and run `vahan-system-design-gate` before implementing any code.
- Keep one cohesive responsibility per file.
- Do not invent new top-level folders, parallel `utils`/`helpers`/`common` dumping grounds, or second apps/services without an approved ADR.
- Do not duplicate API contracts manually once contract generation is configured.
- Update this file only with explicit approval when the repository structure changes.
