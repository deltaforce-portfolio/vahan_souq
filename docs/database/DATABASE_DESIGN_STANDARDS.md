# PostgreSQL Database Design Standards

Applies to **all** bounded contexts and evolving portals. Mirrors `skills/vahan-database-design/SKILL.md`.

## 1. Normalization & Relational Modelling
- **Default to 3NF (and BCNF where practical)**: atomic values (1NF), no partial dependencies on composite keys (2NF), no transitive dependencies between non-key attributes (3NF).
- Use explicit junction tables for many-to-many relationships with composite primary/unique keys and deliberate FK actions.
- Avoid Entity-Attribute-Value (EAV) tables and unvalidated polymorphic foreign keys (`entity_type` + `entity_id`).
- **Deliberate denormalization**: only when a measured read bottleneck requires it. Document the source of truth, accelerated query, consistency/refresh mechanism, and drift-reconciliation strategy.
- Use `JSONB` strictly for genuinely schema-flexible/document-shaped attributes — never to bypass relational invariants, joins, or uniqueness.
- Separate mutable current state from immutable versions/snapshots/audit history when traceability is required.
- Every table belongs to one owning bounded context; never share mutable tables across modules.

## 2. Keys, Data Types & Integrity Constraints
- Use one consistent PK strategy (e.g., time-ordered UUIDv7 or `BIGINT GENERATED ALWAYS AS IDENTITY`) rather than mixing styles arbitrarily.
- Define explicit `PRIMARY KEY`, `FOREIGN KEY` (with deliberate `ON DELETE` / `ON UPDATE`), `NOT NULL`, `UNIQUE` (incl. composite and partial), `CHECK`, and `EXCLUDE USING gist` constraints.
- Use UTC-aware `timestamptz` for timestamps and `numeric(p,s)` for currency/exact decimals (never `float`).
- Prefer `TEXT` + `CHECK` or lookup tables over PostgreSQL `ENUM` for vocabularies that evolve.
- When soft deletion is required, pair with partial unique indexes (`WHERE deleted_at IS NULL`) and explicit retention/purge rules.

## 3. Targeted Indexing (Index Only What Is Needed)
Every index must name the concrete query predicate, join, sort, FK, or invariant it supports:
- Index referencing FK columns when joined, filtered, or subject to parent deletes/updates.
- Order composite B-tree columns using **ESR** (Equality → Sort → Range).
- Use the right type: B-tree, partial (`WHERE`), covering (`INCLUDE`), expression/functional, GIN (`JSONB`/arrays/FTS/trigram), GiST (ranges/`EXCLUDE`), BRIN (large append-only time series).
- Avoid redundant index prefixes, low-selectivity standalone indexes, and unnecessary write amplification.
- Audit unused/duplicate indexes (`pg_stat_user_indexes`) once production traffic exists.
- Create large/live-table indexes with `CREATE INDEX CONCURRENTLY` (outside a transaction block).

## 4. Query Optimization
- Eliminate N+1 queries using explicit SQLAlchemy 2.x loading (`selectinload`/`joinedload`) or SQL joins.
- Project only required columns (avoid `SELECT *` on wide tables).
- Write sargable predicates (keep indexed columns bare).
- Use keyset (cursor) pagination over deep `OFFSET` and bound every list query.
- Prefer batched bulk writes over row-by-row loops.
- Validate hot/complex queries with `EXPLAIN (ANALYZE, BUFFERS)` on representative data in a safe environment.

## 5. Transactions, Concurrency & Migrations
- Keep transaction boundaries explicit in application use cases and keep transactions short (no external I/O inside).
- Never rely on check-then-act `SELECT` alone for uniqueness or contention-sensitive allocation; enforce invariants with DB constraints, row locks (`FOR UPDATE` / `SKIP LOCKED`), or optimistic `version` checks.
- Set sensible `statement_timeout`, `lock_timeout`, and `idle_in_transaction_session_timeout`.
- All schema changes use Alembic (expand → deploy compatible code → chunked backfill → `VALIDATE CONSTRAINT` → contract).
- Run migrations once via a controlled release step/job — never on Cloud Run startup.
- Production destructive DDL requires backup/recovery planning and explicit human approval.
