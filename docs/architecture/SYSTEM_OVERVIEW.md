# System Overview

## Purpose
Vahan Souq is a modular web platform whose portals and business capabilities evolve as product requirements are confirmed.

## Frozen Technical Baseline
- **Web**: One Next.js App Router mobile-first PWA organized into extensible, role-based portal route groups (new portals may be added as requirements evolve).
- **API**: One Python/FastAPI modular monolith following pragmatic DDD and Clean Architecture.
- **Database**: PostgreSQL on Google Cloud SQL (normalized relational design, targeted indexing, optimized queries, Alembic migrations).
- **Media**: Cloudflare R2 direct browser-to-R2 presigned uploads with server-side verification.
- **Runtime**: Two stateless Cloud Run services (`web` and `api`).
- **Async**: Google Cloud Tasks targeting protected internal API endpoints + transactional outbox for reliable event handoff.
- **CI/CD**: GitHub Actions with Workload Identity Federation.

## High-level flow
Browser → Next.js web → FastAPI API → PostgreSQL.
For media, the browser requests upload authorization from the API, uploads directly to R2 using a short-lived scoped presigned URL, then notifies the API. The API verifies object metadata/ownership server-side and records completion. Do not route large media bytes through Cloud Run.

## Reliability
- API and web are stateless.
- Durable work uses Cloud Tasks + transactional outbox, never in-process background tasks.
- Retryable commands and task handlers are idempotent.
- Database transactions protect business invariants and remain short.
- Use bounded retries, explicit timeouts, and dead-letter/reconciliation procedures.
- Cloud SQL connection budgets must account for maximum Cloud Run instances and pool sizes.

## Change control
Material architecture changes require ADRs. This is a baseline and must be reconciled with actual deployed configuration before production use.
