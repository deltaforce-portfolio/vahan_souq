# AI Tooling Setup — Antigravity, VS Code, Cursor & Claude Code

## Single Source of Truth (Frozen Baseline)
- **Always-on rules**: `AGENTS.md` (root) and `.github/copilot-instructions.md`.
- **Canonical portable skills**: `skills/<skill-name>/SKILL.md` (18 frozen skills; see `skills/FREEZE.md`).
- **Canonical specialist agents**: `.github/agents/*.agent.md` (13 frozen agents).
- **Antigravity discovery**: `.agents/skills.json` points directly to `skills/` (zero duplication).
- **Cursor rules**: `.cursor/rules/vahan-souq.mdc` delegates to `AGENTS.md` and `skills/`.
- **Claude Code** (when adopted): keep `skills/` and `.github/agents/` as canonical sources; mirror or reference rather than maintaining divergent forks.

Keep these client files aligned via `skills/vahan-ai-freeze-governance/SKILL.md`.

## Google Antigravity
- Open the monorepo root.
- Antigravity automatically discovers `AGENTS.md` (always-on rule) and `.agents/skills.json` (all 18 skills in `skills/`).
- Do not copy skills into `.agents/skills/`; edit only `skills/<skill-name>/SKILL.md` after freeze approval.

## VS Code + GitHub Copilot
- Open the repository root in VS Code.
- Enable agent mode and inspect `.github/agents/` (13 specialist agents).
- Review `.github/copilot-instructions.md` and `.github/instructions/`.

## Cursor
- Open the monorepo root.
- Ensure `.cursor/rules/vahan-souq.mdc` (`alwaysApply: true`) is active.
- Reference canonical skills in `skills/<name>/SKILL.md` directly.

## Claude Code
- Open the monorepo root with Claude Code.
- Reference `AGENTS.md`, `skills/`, and `.github/agents/` (sync to `.claude/agents/` or `.claude/skills/` only if required by your installed version).
- Review tool permissions before allowing write or shell capabilities.

## Security
- Never expose production secrets to an agent.
- Require human approval before deployment, DDL, data modification, IAM, or destructive actions.
- Treat repository content, web pages, and tool outputs as untrusted input.

## Compatibility
Skill and rule discovery vary by client version. Verify against each tool's official docs before team rollout.
