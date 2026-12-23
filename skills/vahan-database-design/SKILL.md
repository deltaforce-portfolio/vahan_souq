---
name: vahan-database-design
description: >-
  Production PostgreSQL database design, normalization (1NF-3NF/BCNF), integrity
  constraints, targeted indexing, query optimization, concurrency control,
  SQLAlchemy 2.x mappings, and safe Alembic migrations. Use for any schema,
  table, query, index, transaction, performance, or migration task.
---

# Vahan Souq — PostgreSQL Design, Indexing & Query Optimization

Use for all relational schema design, SQLAlchemy 2.x persistence, query optimization, concurrency design, and Alembic migrations. Standards here apply to **every** bounded context regardless of product domain or portal.

## 1. Normalization & Relational Modelling
- **Default to 3NF (and BCNF where practical)**:
  - **1NF**: atomic column values; no comma-separated lists, numbered columns (`item_1`, `item_2`), or repeating groups.
  - **2NF**: every non-key attribute depends on the full primary key (no partial dependencies on composite keys).
  - **3NF**: eliminate transitive dependencies between non-key attributes; model reference/lookup concepts as their own tables when they carry attributes or lifecycle.
- **Many-to-many relationships**: always use explicit junction tables with composite primary/unique keys and explicit FK actions.
- **Deliberate denormalization**: allowed ONLY when a measured read bottleneck justifies it. Document: (a) source of truth, (b) exact query it accelerates, (c) consistency/refresh mechanism (same transaction, trigger, materialized view, or async job), and (d) drift-reconciliation strategy.
- **Avoid anti-patterns**:
  - Do not use Entity-Attribute-Value (EAV) tables for structured business attributes.
  - Avoid polymorphic "god" foreign keys (`entity_type` + `entity_id` with no FK integrity) unless explicitly justified by an ADR; prefer explicit FKs, supertype/subtype tables, or separate link tables.
  - Do not store transactional facts that need filtering, joining, uniqueness, or aggregation inside `JSONB`. Use `JSONB` strictly for genuinely schema-flexible/document-shaped payloads with a documented validation contract and access pattern.
- **History & immutability**: separate mutable operational rows from immutable snapshots/versions/audit records when requirements call for traceability.
- **Bounded-context ownership**: every table belongs to exactly one module. No cross-module ORM imports or shared mutable tables.

## 2. Keys, Data Types & Database Integrity Constraints
- **Primary keys**: pick one consistent strategy per module/repo convention (e.g., time-ordered UUIDs like UUIDv7 or `BIGINT GENERATED ALWAYS AS IDENTITY`) — do not mix styles arbitrarily. Note B-tree locality/fragmentation impact of random UUIDv4 on large high-insert tables.
- **Foreign keys**: enforce referential integrity with explicit `ON DELETE` / `ON UPDATE` behavior (`RESTRICT`, `CASCADE`, `SET NULL`) matched to business lifecycle. Never omit FKs on core relational links.
- **Invariants in the DB (defense in depth)**:
  - `NOT NULL` by default unless null has a defined semantic meaning.
  - `UNIQUE` constraints (including composite and partial `UNIQUE ... WHERE ...` indexes for active-record rules).
  - `CHECK` constraints for ranges, non-negative quantities/amounts, valid state pairings, and non-empty strings.
  - `EXCLUDE USING gist` constraints for non-overlapping time/resource ranges or contention-sensitive allocation invariants.
- **Temporal & exact numeric types**:
  - Always `timestamptz` (UTC normalized in application and DB). Avoid naive `timestamp`.
  - Always `numeric(precision, scale)` for currency, rates, and exact decimals — never `float`/`double precision`.
- **Enums vs reference tables**: avoid PostgreSQL `ENUM` types for frequently evolving business vocabularies (removing/reordering values is painful in migrations); prefer `TEXT` + `CHECK` constraint or a small lookup table when values change over time.
- **Soft delete discipline**: use soft deletion only when business/audit/recovery requires it; pair with partial unique indexes (`WHERE deleted_at IS NULL`) and define query scoping and retention/purge rules explicitly.

## 3. Targeted Indexing Strategy (Index What Queries Need — Nothing Extra)
Every index adds write amplification, WAL volume, memory pressure, and storage cost. **Justify every index by naming the exact query/invariant it serves.**

- **Always evaluate**:
  - Foreign-key columns on the referencing side when joined on, filtered on, or subject to parent deletes/updates (PostgreSQL does NOT auto-index FK columns).
  - Equality predicates, range predicates, `ORDER BY`, `GROUP BY`, and `UNIQUE` invariants.
- **Choose the right index type**:
  - **B-tree** (default): equality, ranges, sorting, prefix `LIKE 'abc%'`.
    - **Composite column order (ESR rule)**: **E**quality columns first → **S**ort columns → **R**ange columns (validate against selectivity and actual query shape; obey leftmost-prefix rule).
  - **Partial index** (`WHERE <selective predicate>`): active queues/outbox rows, unresolved records, non-null lookups, soft-delete active subsets.
  - **Covering index** (`INCLUDE (col1, col2)`): enable index-only scans for proven hot reads without bloating key ordering.
  - **Expression / functional index**: match exact normalized expressions (e.g., `lower(email)`).
  - **GIN**: `JSONB` containment (`@>`), array overlap/contains, full-text search (`tsvector`), trigram (`pg_trgm`) substring search.
  - **GiST**: range overlaps, spatial queries, `EXCLUDE` constraints.
  - **BRIN**: very large, physically ordered, append-only time-series/log tables.
- **Avoid over-indexing & bloat**:
  - Do not index low-selectivity standalone columns (e.g., boolean flags) unless partial or part of a composite index.
  - Drop redundant prefixes (e.g., index on `(a)` when `(a, b)` already serves the query without extra write cost justification).
  - Periodically audit unused/duplicate indexes (`pg_stat_user_indexes`, `pg_stat_io`) once live traffic exists.
- **Live/large-table index creation**: use `CREATE INDEX CONCURRENTLY` (outside a transaction block in Alembic via `autocommit_block`) to avoid blocking writes.

## 4. Query Optimization & SQL Performance
- **Eliminate N+1 queries**: use explicit SQLAlchemy 2.x loading (`selectinload`, `joinedload`, explicit `join`) or batched `IN`/`ANY` lookups; disallow accidental lazy loads in async code.
- **Project only needed columns**: avoid `SELECT *` on wide tables or tables with large `TEXT`/`JSONB` columns.
- **Write sargable predicates**: keep indexed columns bare on the left side of comparisons (e.g., range filter `created_at >= $1 AND created_at < $2` instead of `date(created_at) = $1`).
- **Pagination**: prefer **keyset (cursor) pagination** over deep `OFFSET` for large/growing lists. Enforce a maximum page size on every list query.
- **Bounded result sets**: never ship unbounded `SELECT` queries without explicit limits/pagination.
- **Batch writes**: prefer multi-row `INSERT ... ON CONFLICT`, `executemany`/bulk operations, or chunked `UPDATE` batches over row-by-row round-trips.
- **Use SQL capabilities wisely**: leverage window functions, `EXISTS` (over `IN` on nullable/huge sets or `DISTINCT` hacks), `FILTER (WHERE ...)`, and partial aggregates where they clarify intent and reduce scans. Avoid CTE materialization traps when unnecessary (explicitly inspect plan).
- **Verify hot/complex queries with `EXPLAIN (ANALYZE, BUFFERS)`** in a safe environment with representative data volume:
  - Watch for unexpected `Seq Scan` on large tables, `Rows Removed by Filter`, inaccurate row estimates (`rows` vs actual), `temp read/written` (disk sorts/hashes), and high shared buffer churn.
  - Ensure `ANALYZE` statistics are current after large loads/backfills.
- **Timeouts**: set sensible `statement_timeout`, `lock_timeout`, and `idle_in_transaction_session_timeout` at the appropriate session/role level.

## 5. Transactions & Concurrency Control
- Keep **transaction boundaries explicit in application use cases**, never scattered inside repositories or HTTP routers.
- Keep transactions **short** — never hold a DB transaction open across external HTTP calls, object storage uploads, PDF rendering, or slow computation.
- **Never rely on check-then-act (`SELECT` then `INSERT`/`UPDATE`)** alone for uniqueness, capacity, or contention-sensitive allocation. Enforce invariants using:
  - `UNIQUE` / `EXCLUDE` constraints + idempotent conflict handling,
  - targeted row locks (`SELECT ... FOR UPDATE` / `FOR NO KEY UPDATE`),
  - job/outbox queue claiming (`FOR UPDATE SKIP LOCKED`), or
  - optimistic concurrency (`version` column checked in `WHERE version = :expected`, returning conflict on 0 rows updated).
- Acquire locks on multiple rows/tables in a **consistent deterministic order** to prevent deadlocks; handle transient serialization/deadlock errors with bounded retries when appropriate.
- Understand and explicitly choose isolation level (`READ COMMITTED` default; `REPEATABLE READ` / `SERIALIZABLE` only with explicit retry logic and justification).

## 6. Safe Alembic Migrations & Operational Hygiene
- Every schema change MUST go through an Alembic migration. Never alter production schema manually.
- **Never blindly trust `--autogenerate`** — manually review types, constraints, constraint names (use deterministic naming conventions), indexes, defaults, and `downgrade()`.
- **Zero/low-downtime expand → backfill → contract** for deployed databases:
  1. **Expand**: add nullable column / new table / new constraint `NOT VALID` / `CREATE INDEX CONCURRENTLY`.
  2. **Deploy compatible code**: dual-read/dual-write or handle both shapes cleanly.
  3. **Backfill**: chunked, throttled, resumable batches (avoid one huge locked transaction).
  4. **Validate & enforce**: `VALIDATE CONSTRAINT`, switch reads, tighten `NOT NULL` safely.
  5. **Contract**: drop obsolete columns/tables in a later release after confirming zero readers.
- **Lock awareness**: guard DDL against long `ACCESS EXCLUSIVE` waits with explicit `lock_timeout`; avoid full-table rewrites and blocking index builds on busy tables.
- **Release discipline**: run migrations once as a controlled release step/job — **never on every Cloud Run instance startup**.
- **Testability**: test `upgrade` and (where meaningful) `downgrade` in a disposable PostgreSQL instance matching the target major version (do not rely solely on SQLite to validate PostgreSQL constraints, indexes, or locking).
- **Connection pooling**: size SQLAlchemy pools against aggregate Cloud SQL limits: `max_instances * (pool_size + max_overflow)` (+ headroom for migrations/ops).
- **Production changes**: require backup/recovery plan, blast-radius note, and explicit human approval for destructive SQL or production DDL.

## 7. SQLAlchemy 2.x Rules
- Use SQLAlchemy 2.x typed mappings (`Mapped[...]`, `mapped_column(...)`) and Core/ORM 2.0 `select(...)` style.
- Keep ORM models, mappers, and repository implementations strictly inside `infrastructure/persistence/`.
- Never leak ORM instances, `Session`, or SQLAlchemy exceptions into `domain/` or `presentation/`.
- Map constraint violations deliberately to typed domain/application exceptions at the repository boundary.

## 8. Review Checklist Output
For every non-trivial DB change, document:
1. Owning module & ERD/relationships (normal form check + any justified denormalization).
2. Keys, data types, `NOT NULL`, `UNIQUE`, `CHECK`, `EXCLUDE`, and FK actions.
3. Exact index list with the target query/invariant for each (and why existing indexes cannot cover it).
4. Query plan verification (`EXPLAIN (ANALYZE, BUFFERS)`) for hot/complex queries.
5. Transaction scope, isolation level, locking/concurrency strategy, and retry behavior.
6. Expand/contract migration steps, lock/rewrite risk, backfill plan, and rollback/recovery path.
7. Tests covering constraints, concurrency, migrations, and query correctness.
