# Transaction Guidelines

- Define transaction ownership explicitly at application use-case boundaries — avoid nested implicit transactions inside repositories.
- Keep transactions short; never perform slow external HTTP calls, object uploads, or heavy document rendering inside an open DB transaction.
- Write business state changes and transactional outbox records atomically in the same DB transaction.
- Make retryable commands and async task handlers idempotent.
- For contention-sensitive resources or capacity limits, enforce invariants via DB constraints (`UNIQUE` / `EXCLUDE`), targeted row locks (`FOR UPDATE` / `SKIP LOCKED`), or optimistic `version` checks — never assume a prior availability read guarantees a later write.
- Acquire multi-row/multi-table locks in deterministic order to avoid deadlocks.
- Choose isolation level explicitly (`READ COMMITTED` default; `REPEATABLE READ`/`SERIALIZABLE` only with justification and bounded retry logic).
- Set `lock_timeout`, `statement_timeout`, and `idle_in_transaction_session_timeout` intentionally.
- Translate unique, exclusion, or serialization conflicts into clear domain/application exceptions.
