---
name: vahan-async-outbox-tasks
description: >-
  Durable asynchronous processing workflow for Vahan Souq using Transactional
  Outbox and Google Cloud Tasks. Use when designing or implementing background
  jobs, document/artifact generation, notifications, event dispatch, retries,
  idempotency, or dead-letter handling.
---

# Vahan Souq — Transactional Outbox & Cloud Tasks

## Hard Rule
Never use in-process fire-and-forget tasks (`asyncio.create_task`, FastAPI `BackgroundTasks`) for work that must survive container restarts, deployments, scale-to-zero, or transient failures.

## Standard Flow
1. **Atomic write (same DB transaction)**: Use case mutates aggregate state AND inserts an outbox record (`id`, `event_type`, `aggregate_id`, `payload`, `idempotency_key`, `status`, `attempts`, `created_at`, `available_at`, `last_error`).
2. **Reliable dispatch**: Dispatcher claims pending outbox rows safely (`FOR UPDATE SKIP LOCKED` or equivalent lease) and enqueues Google Cloud Tasks targeting a **protected internal API endpoint** (authenticated via OIDC token + least-privilege service account).
3. **Idempotent handler**: Task endpoint verifies auth, checks idempotency key / current aggregate state, executes inside bounded timeout, records completion, and returns:
   - `2xx` when completed OR already processed (idempotent replay).
   - `5xx` / `429` only for transient retryable failures.
   - Permanent failure: mark dead-lettered / failed with actionable structured log + metric + alert rather than infinite retry.

## Required Checklist
- Explicit **idempotency key** on every command/task.
- Safe under **at-least-once delivery** (duplicate tasks, out-of-order delivery, delayed replay).
- **Bounded retries** with exponential backoff and max attempts.
- **No DB transaction held open** across slow external HTTP/R2/PDF calls.
- **Trace/correlation ID propagation** from originating request -> outbox row -> Cloud Task -> worker log.
- **Reconciliation / DLQ visibility**: alert on stuck pending outbox rows, oldest task age, and dead-lettered jobs.
- **Tests**: duplicate delivery, partial failure + retry, outbox claim concurrency, and permanent error handling.

## Related Skills
- `vahan-database-design`
- `vahan-cloud-deployment`
- `vahan-observability`
