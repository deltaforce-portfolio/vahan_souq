# PostgreSQL Guidelines

- Use `timestamptz` for instants; normalize to UTC in DB/application and convert only at presentation boundaries.
- Use `numeric(p,s)` for monetary and exact decimal amounts; include explicit currency when multiple currencies are possible.
- Use `TEXT` + `CHECK` or lookup tables for evolving status/type vocabularies rather than brittle PostgreSQL `ENUM` types.
- Use a single consistent key strategy (time-ordered UUIDv7 or `BIGINT GENERATED ALWAYS AS IDENTITY`) across the codebase.
- Define `ON DELETE` / `ON UPDATE` semantics deliberately to match retention requirements; avoid cascading deletes over audit/history data.
- Enforce row-local invariants with `CHECK`, uniqueness with `UNIQUE` (incl. partial/composite), and non-overlapping range invariants with `EXCLUDE USING gist`.
- Do not store derivable data unless justified by measured performance or audit immutability.
- Keep predicates sargable (avoid wrapping indexed columns in functions without a matching expression index).
- Project only required columns; avoid `SELECT *` on wide tables.
- Bound every list query and prefer keyset (cursor) pagination over deep `OFFSET` for large/growing datasets.
- Size SQLAlchemy pools against Cloud SQL limits: `max_instances * (pool_size + max_overflow)` plus headroom for migrations/operations.
- Do not run `EXPLAIN ANALYZE` on mutating statements against production data.
- Do not add indexes blindly — justify each with a real query and verify with representative `EXPLAIN (ANALYZE, BUFFERS)`.
