---
applyTo: "apps/api/**/*.py"
---

# Python and FastAPI rules

- Follow the configured Python version and `pyproject.toml`; do not independently upgrade dependencies.
- Use type hints for public functions, application ports, and DTOs.
- Keep functions cohesive and avoid boolean-flag APIs with multiple behaviors.
- Prefer explicit domain types and enums over unvalidated stringly typed state.
- Use Pydantic models at input/output boundaries; do not use request schemas as domain entities.
- Keep routers thin: parse/authorize input, call a use case, map the result.
- Use dependency injection for repositories, transaction management, and external adapters.
- Keep SQLAlchemy models and queries in infrastructure persistence.
- Do not commit secrets, local `.env` files, generated files, or temporary scripts.
- Use Ruff and the configured type checker; follow existing formatting.
- Async functions must not perform blocking network or filesystem work on the event loop.
- Catch exceptions only when adding context, translating at a boundary, or implementing a documented recovery path.
- Do not use global mutable state or in-process background tasks for durable jobs.
