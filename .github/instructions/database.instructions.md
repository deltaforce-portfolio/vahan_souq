---
applyTo: "apps/api/**/persistence/**/*.py,apps/api/migrations/**/*.py,database/**/*.sql"
---

# PostgreSQL, Indexing, Query Optimization & Migration Rules

- Confirm owning bounded context and existing schema conventions before adding or changing tables.
- Default to normalized relational design (1NF–3NF/BCNF). Document any deliberate denormalization with its measured need, source of truth, and sync strategy.
- Use explicit junction tables for M:N links; avoid EAV and unvalidated polymorphic foreign keys.
- Use `JSONB` only for genuinely flexible/document-shaped payloads with a defined validation and query strategy — never to replace relational invariants.
- Enforce durable invariants in PostgreSQL: `PRIMARY KEY`, `FOREIGN KEY` (explicit `ON DELETE`/`ON UPDATE`), `NOT NULL`, `UNIQUE` (incl. composite/partial), `CHECK`, and `EXCLUDE USING gist` where appropriate.
- Follow the repository's chosen key strategy consistently (do not mix random UUIDv4 and sequential IDs arbitrarily).
- Store timestamps as `timestamptz` (UTC); use `numeric(p,s)` for money/exact decimals (never float).
- Prefer `TEXT` + `CHECK` or lookup tables over PostgreSQL `ENUM` for vocabularies that evolve.
- Tie every index to a demonstrated query predicate, join, FK, sort, or invariant. Follow ESR ordering (equality → sort → range) on composite B-tree indexes.
- Choose the appropriate index type (B-tree, partial, covering `INCLUDE`, expression, GIN, GiST, BRIN). Avoid redundant prefixes and low-selectivity standalone indexes.
- Index referencing FK columns when used in joins, filters, or parent deletes.
- Use `CREATE INDEX CONCURRENTLY` (outside a transaction block) on large/live tables.
- Use SQLAlchemy 2.x typed mappings (`Mapped`, `mapped_column`), explicit loading (`selectinload`/`joinedload`) to prevent N+1 queries, sargable predicates, column projection (avoid `SELECT *`), and keyset pagination over deep `OFFSET`.
- Never hold DB transactions open across external HTTP/storage/CPU-heavy work; guard DDL/queries with sensible `lock_timeout` and `statement_timeout`.
- Never rely on check-then-act `SELECT` alone for uniqueness or contention-sensitive allocation; use constraints, row locks (`FOR UPDATE` / `SKIP LOCKED`), or optimistic `version` checks.
- Verify hot/complex queries with `EXPLAIN (ANALYZE, BUFFERS)` on representative data.
- Every schema change uses a manually inspected Alembic migration with deterministic constraint names; prefer expand → backfill (chunked) → `VALIDATE CONSTRAINT` → contract.
- Test migrations on PostgreSQL (not SQLite alone). Never run migrations automatically on every Cloud Run startup.
- Never run destructive SQL or production migrations without backup/recovery planning and explicit human approval.
