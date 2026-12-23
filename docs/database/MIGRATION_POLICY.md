# Alembic Migration Policy

1. Every schema change has an Alembic migration committed with the code. Never alter production schema manually.
2. Manually review generated SQL, types, deterministic constraint names, defaults, indexes, and lock behavior — `--autogenerate` is not a design review.
3. Prefer zero/low-downtime expand → backfill → validate → contract releases:
   - **Expand**: add nullable/new columns, new tables, constraints with `NOT VALID`, and indexes with `CREATE INDEX CONCURRENTLY` (outside a transaction block via `autocommit_block`).
   - **Deploy compatible code**: handle both old and new shapes safely.
   - **Backfill**: run chunked, throttled, resumable batches (never one huge locked transaction).
   - **Validate & enforce**: run `VALIDATE CONSTRAINT`, switch reads/writes, tighten `NOT NULL` safely.
   - **Contract**: drop obsolete columns/tables in a later release after confirming zero readers.
4. Guard DDL against long `ACCESS EXCLUSIVE` waits with an explicit `lock_timeout`; avoid full-table rewrites and blocking index builds on busy tables.
5. Test the upgrade path (and downgrade where safe) against a disposable **PostgreSQL** instance matching the target major version — do not rely on SQLite alone.
6. Downgrade scripts are not always safe; document a forward-fix/recovery strategy whenever rollback is lossy.
7. Run migrations once via a controlled release step/job — never on every Cloud Run instance startup.
8. Require backup/recovery planning and explicit human approval for production migration execution or destructive DDL.
