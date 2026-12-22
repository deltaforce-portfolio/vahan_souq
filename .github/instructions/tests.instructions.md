---
applyTo: "**/*test*,**/tests/**,**/*.spec.ts,**/*.spec.tsx"
---

# Testing rules

- Test behavior and contracts, not private implementation details.
- Use deterministic tests; avoid real external services in unit tests.
- Unit-test domain invariants and state transitions.
- Integration-test repositories, transaction behavior, migrations, and API boundaries.
- Test authorization failures and cross-user data isolation.
- Test idempotency, retries, duplicate delivery, and concurrency for contention-sensitive operations and background jobs.
- Use factories/fixtures with explicit data; avoid order-dependent tests.
- E2E tests should cover the highest-value user journeys across all active portals and roles.
- Add regression coverage for defects.
- Keep tests independent and clean up created resources.
- Report skipped tests and environment limitations honestly.
