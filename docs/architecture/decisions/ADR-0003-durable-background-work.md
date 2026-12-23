# ADR-0003: Use Cloud Tasks and transactional outbox for durable background work

- Status: Accepted (baseline)
- Date: 2026-12-20

## Context
Cloud Run instances can stop at any time. In-process fire-and-forget work is not durable.

## Decision
Use Cloud Tasks for durable HTTP task delivery. When a database state change must reliably cause a task/event, write an outbox record in the same database transaction and publish/dispatch it asynchronously. Task handlers must authenticate, be idempotent and tolerate duplicate delivery.

## Consequences
- Durable retries and decoupled request latency.
- Requires outbox processing, task idempotency and monitoring.
- Start with task endpoints on the existing API service; add a separate worker only when workload isolation or scaling warrants it.
