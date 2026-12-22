# Antigravity Workspace Customization Root (`.agents/`)

This directory connects Google Antigravity directly to Vahan Souq's **single canonical source of truth** without duplicating skill files:

- **`AGENTS.md` (repo root)** — Always-on project rules, including the **Mandatory Pre-Implementation System Design Verification Gate**.
- **`.agents/skills.json`** — Registers all canonical skills stored in `skills/<skill-name>/SKILL.md`.
- **`.github/agents/*.agent.md`** — Canonical specialist agent role definitions (see `docs/AI_AGENT_WORKFLOW.md`).

## Freeze policy

All skills, agents, and rules are **frozen** prior to feature implementation. See `skills/FREEZE.md` for the frozen manifest, version tag, and change-control procedure.

Do not duplicate skills into `.agents/skills/`; edit only `skills/<skill-name>/SKILL.md` so Antigravity, GitHub Copilot, Cursor, and Claude Code stay aligned.
