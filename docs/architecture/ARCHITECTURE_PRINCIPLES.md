# Architecture Principles

- Modular monolith first; extract a service only for a proven scaling, isolation, deployment, security or team-ownership reason.
- Pragmatic DDD: model domain complexity, do not cargo-cult aggregates or repositories.
- Clean Architecture: dependencies point inward; domain is framework-independent.
- Explicit module boundaries and data ownership.
- Composition root owns dependency wiring.
- Thin transport adapters; use cases express application workflows.
- Database constraints enforce durable invariants.
- Durable asynchronous work uses Cloud Tasks and outbox.
- Idempotency and bounded retries are designed into distributed workflows.
- Observability and security are part of feature design.
- Prefer reversible, incremental migrations.
- Optimize from measurements and workload assumptions.
- Record material decisions in ADRs.
