---
name: vahan-ai-freeze-governance
description: >-
  Governance and change-control workflow for Vahan Souq's frozen AI skills,
  specialist agents, and always-on engineering rules. Use when adding, updating,
  deprecating, or syncing skills, agents, AGENTS.md, or cross-client AI tooling.
---

# Vahan Souq — AI Skills & Agents Freeze Governance

## Single Source of Truth
- Always-on rules: `AGENTS.md` (Antigravity & cross-tool standard) and `.github/copilot-instructions.md` (VS Code / Copilot).
- Canonical skills: `skills/<skill-name>/SKILL.md` (Antigravity reads these directly via `.agents/skills.json` with zero duplication).
- Canonical specialist agents: `.github/agents/*.agent.md`.
- Freeze manifest: `skills/FREEZE.md`.
- Cursor rule pointer: `.cursor/rules/vahan-souq.mdc`.

## Freeze Change-Control Process
Once `skills/FREEZE.md` is marked **FROZEN**, AI agents must NOT silently edit, delete, or weaken any frozen rule, skill, or agent.

To modify a frozen skill, agent, or rule:
1. State the concrete defect, missing invariant, or newly approved architecture decision (ADR) motivating the change.
2. Get explicit human approval before editing.
3. Update the canonical file (`skills/<name>/SKILL.md`, `.github/agents/<name>.agent.md`, or `AGENTS.md`).
4. Keep `.github/copilot-instructions.md`, `.cursor/rules/vahan-souq.mdc`, and `docs/AI_AGENT_WORKFLOW.md` aligned.
5. Bump the version / date and changelog entry in `skills/FREEZE.md`.
6. Commit the governance change separately from feature implementation PRs whenever possible.

## Client Sync Check
- Antigravity: `.agents/skills.json` references `skills/` directly — no copy step needed.
- VS Code / GitHub Copilot: reads `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md`, and `.github/agents/*.agent.md`.
- Cursor: reads `.cursor/rules/vahan-souq.mdc` which delegates to `AGENTS.md` and `skills/`.
- Claude Code: when used, reference/sync from `skills/` and `.github/agents/` rather than maintaining divergent forks.
