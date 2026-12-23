---
name: vahan-backend-development
description: Python/FastAPI implementation workflow. Use when relevant to Vahan Souq implementation, review or design.
---

# Vahan Souq backend development skill

1. Inspect `pyproject.toml`, module structure, neighboring use cases, tests and API conventions.
2. Identify domain owner and invariant.
3. Add/modify domain types and policies before transport details where appropriate.
4. Implement an application use case with explicit input/output and transaction boundary.
5. Add infrastructure adapters behind ports.
6. Keep FastAPI router thin and map errors consistently.
7. Add unit tests for domain and integration tests for persistence/API.
8. Check authz, idempotency, timeouts, retries, structured logs and metrics.
9. Run Ruff, type checker and relevant Pytest suites.

Use Pydantic for boundary validation, not as a replacement for domain modelling. Avoid service locator/global state, giant service classes, hidden transactions, blocking calls in async endpoints and in-process durable background jobs.
