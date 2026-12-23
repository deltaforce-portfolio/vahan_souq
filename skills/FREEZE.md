# Vahan Souq — AI Skills, Agents & Rules Freeze Manifest

- **Status**: `FROZEN (Pre-Implementation Baseline)`
- **Version**: `v1.3.0`
- **Frozen On**: `2026-12-20`
- **Product Functionality Status**: Not yet confirmed — structure, skills, agents, and standards are frozen first.

## Always-On Rules (3)
- `AGENTS.md` (Antigravity & cross-tool root rule — includes Mandatory Pre-Implementation System Design Verification Gate)
- `.github/copilot-instructions.md` (VS Code / GitHub Copilot baseline)
- `.cursor/rules/vahan-souq.mdc` (Cursor always-apply pointer to `AGENTS.md`)

## Scoped Path Instructions (5)
- `.github/instructions/python.instructions.md`
- `.github/instructions/frontend.instructions.md`
- `.github/instructions/database.instructions.md`
- `.github/instructions/infrastructure.instructions.md`
- `.github/instructions/tests.instructions.md`

## Antigravity Discovery Config
- `.agents/skills.json` -> registers `skills/` directly (zero duplicate drift)

## Frozen Canonical Skills (18)
1. `vahan-system-design-gate`
2. `vahan-architecture`
3. `vahan-design-patterns`
4. `vahan-monorepo-governance`
5. `vahan-adr`
6. `vahan-ai-freeze-governance`
7. `vahan-backend-development`
8. `vahan-api-design`
9. `vahan-database-design`
10. `vahan-async-outbox-tasks`
11. `vahan-media-r2-uploads`
12. `vahan-frontend-development`
13. `vahan-ui-design-system`
14. `vahan-web-performance-a11y`
15. `vahan-testing-standards`
16. `vahan-security-standards`
17. `vahan-observability`
18. `vahan-cloud-deployment`

## Frozen Specialist Agents (13)
1. `architect.agent.md`
2. `system-design-verifier.agent.md`
3. `api-contracts.agent.md`
4. `backend.agent.md`
5. `database.agent.md`
6. `frontend.agent.md`
7. `ui-ux.agent.md`
8. `accessibility.agent.md`
9. `performance.agent.md`
10. `devops.agent.md`
11. `qa.agent.md`
12. `security-review.agent.md`
13. `code-review.agent.md`

## Change Control
Do not modify, weaken, or delete any frozen skill, agent, or rule during feature implementation without:
1. Written rationale (or ADR for architectural shifts).
2. Explicit human approval.
3. Version bump and changelog entry below.

## Changelog
- `v1.3.0` (`2026-12-20`): Finalized and accepted `ADR-0004` — PostgreSQL-only auth/OTP/rate-limit/session state (no Redis for MVP), MSG91 SMS provider restricted to India (`+91`) with no automatic paid fallback, Google Cloud KMS asymmetric `ES256` JWT signing (DER → raw `R || S` + `kid` / cached public-key JWKS), Secret Manager for app secrets, hybrid revocation SLA, dual-verify + manual fallback mobile-number change/recovery, single-flight client refresh + atomic DB rotation + reuse detection, and same-site/BFF `Secure` `HttpOnly` cookie (`Path=/api/auth`) + CSRF topology. Aligned `AGENTS.md`, `.github/copilot-instructions.md`, `vahan-security-standards`, `vahan-system-design-gate`, `security-review.agent.md`, and `SECURITY_STANDARDS.md`.
- `v1.2.0` (`2026-12-20`): Drafted `ADR-0004` (`Proposed`: passwordless mobile + OTP auth, ES256 JWT + rotating refresh tokens, PWA cookies/CSRF, normalized PostgreSQL RBAC, Python crypto correction, and PostgreSQL-vs-Redis decision gate). Strengthened application-wide structured logging, central redaction, and standard error-handling standards across `AGENTS.md`, `.github/copilot-instructions.md`, `vahan-security-standards`, `vahan-observability`, `vahan-api-design`, `vahan-system-design-gate`, `security-review.agent.md`, `ERROR_HANDLING.md`, `LOGGING_AND_MONITORING.md`, and `SECURITY_STANDARDS.md`.
- `v1.1.0` (`2026-12-20`): Removed fixed portal lists and business-specific workflow assumptions from `AGENTS.md`, `.cursor/rules/vahan-souq.mdc`, `.github/copilot-instructions.md`, `.github/instructions/tests.instructions.md`, specialist agents, and canonical skills so frozen standards remain portal- and business-agnostic as product requirements evolve. Expanded `vahan-database-design`, `database.agent.md`, and `database.instructions.md` with full PostgreSQL normalization (1NF–3NF/BCNF), targeted indexing (ESR/B-tree/partial/covering/GIN/GiST/BRIN), query optimization (`EXPLAIN (ANALYZE, BUFFERS)`, sargability, keyset pagination, N+1 prevention), concurrency, and expand/contract migration standards.
- `v1.0.0` (`2026-12-20`): Initial pre-implementation freeze. Added Antigravity wiring (`AGENTS.md`, `.agents/skills.json`, `.cursor/rules/vahan-souq.mdc`), 7 production skills (`vahan-system-design-gate`, `vahan-design-patterns`, `vahan-async-outbox-tasks`, `vahan-media-r2-uploads`, `vahan-web-performance-a11y`, `vahan-monorepo-governance`, `vahan-ai-freeze-governance`), and 4 specialist agents (`system-design-verifier`, `api-contracts`, `performance`, `accessibility`).
