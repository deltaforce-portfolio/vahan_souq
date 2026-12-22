# FastAPI Standards

- Routers handle HTTP concerns only.
- Use Pydantic request/response schemas at boundaries.
- Use dependency injection for authenticated principal, use cases and transaction resources.
- Enforce authorization at use-case/server boundaries, not only in frontend.
- Define consistent error response contracts.
- Set timeouts for external integrations.
- Avoid blocking operations in async handlers.
- Keep OpenAPI accurate and add contract tests.
- Protect internal task endpoints with platform identity/authentication and idempotency.
- Configure CORS narrowly; do not use wildcard origins with credentials.
