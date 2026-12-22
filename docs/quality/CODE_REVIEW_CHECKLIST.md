# Code Review Checklist

## Correctness
- Does the change meet the requirement and preserve invariants?
- Are boundary and failure cases handled?

## Architecture
- Correct module owns the behavior/data?
- Dependency direction preserved?
- No circular or infrastructure leakage?

## Security
- Server-side authorization and object ownership?
- Input validation and output safety?
- Secrets/logging handled safely?
- Upload and external integrations scoped?

## Database
- Constraints and relationships correct?
- Query/index justified?
- Transaction and concurrency safe?
- Migration backward-compatible and operationally safe?

## Reliability/performance
- Timeouts, retries and idempotency?
- No durable in-process background tasks?
- Resource/connection bounds respected?
- Useful logs/metrics?

## Quality
- Tests added and executed?
- Types/lint/build clean?
- Documentation/ADR updated?
- No unrelated churn or secrets?
