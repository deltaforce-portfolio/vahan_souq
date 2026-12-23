---
name: vahan-monorepo-governance
description: >-
  Monorepo folder structure, shared package boundary, OpenAPI contract sync,
  and architecture enforcement rules for Vahan Souq. Use when adding folders,
  moving files, introducing packages under packages/, changing build/CI scripts,
  or adding architecture tests.
---

# Vahan Souq — Monorepo Governance & Boundary Enforcement

## Canonical Layout
Refer to `docs/engineering/FILE_STRUCTURE.md` as the frozen repository tree.

- `apps/api/` — Python FastAPI modular monolith (`src/vahan_souq/`).
- `apps/web/` — Next.js App Router PWA (`src/`).
- `packages/` — **Only genuinely shared, stable code/config**:
  - `ui/` — shared design-system primitives & tokens (no feature/domain logic).
  - `api-client/` — generated/typed HTTP client wrappers (never hand-duplicated DTOs).
  - `contracts/` — shared OpenAPI / JSON schemas / cross-app contract artifacts.
  - `eslint-config/` — shared ESLint configs.
  - `typescript-config/` — shared `tsconfig` bases.
- `database/` — development/test seeds and operational SQL scripts (schema DDL belongs ONLY in `apps/api/migrations/`).
- `infrastructure/` — Cloud Run specs, Cloud SQL / R2 runbooks, deploy & migrate scripts.
- `.github/` — CI/CD workflows, PR template, CODEOWNERS, Copilot agents & instructions.
- `docs/` — durable architecture, engineering, domain, DB, API, deployment, development, and quality docs.
- `skills/` — canonical portable AI skills (registered in `.agents/skills.json`).

## Rules
1. Do NOT create random top-level folders, parallel `utils`/`helpers`/`common` dumping grounds, or second apps/services without an approved ADR.
2. **Test location convention**:
   - `apps/api/src/vahan_souq/modules/<module>/tests/` — fast isolated module unit/domain tests.
   - `apps/api/tests/unit|integration|contract|architecture|e2e/` — cross-module, persistence/DB, HTTP contract, architecture boundary (`import-linter`), and end-to-end tests.
3. **Contract-first sync**: backend OpenAPI schema is the source of truth for HTTP contracts -> sync `packages/contracts/` -> regenerate `packages/api-client/` -> verify in CI.
4. **CI path filters**: any change in `packages/`, root configs, or shared workflows must trigger dependent app builds and checks.
5. **No fake lockfiles or speculative stubs**: generate `uv.lock` and `pnpm-lock.yaml` only with real `uv` and `pnpm` toolchains when apps are initialized.
6. **Architecture tests**: enforce clean dependency rules automatically in `apps/api/tests/architecture/` once Python dependencies are installed.
