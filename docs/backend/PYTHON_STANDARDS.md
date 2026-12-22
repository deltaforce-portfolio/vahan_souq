# Python Standards

- Follow the project's pinned Python version and dependency lock.
- Use type hints on public functions and boundaries.
- Use Ruff for lint and formatting; use the configured Pyright or mypy checker.
- Prefer explicit, immutable value objects where they protect invariants.
- Avoid broad `Any`, untyped dictionaries and magic strings at boundaries.
- Use context managers for resource lifecycle.
- Keep async/sync boundaries explicit.
- Do not catch and suppress exceptions.
- Use structured logging and safe error messages.
- Avoid hidden global state and service-locator patterns.
- Add tests for business behavior and regression cases.
