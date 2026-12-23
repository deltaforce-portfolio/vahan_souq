# Cloud Run Deployment Standards

## Services
- `vahan-web`: Next.js application.
- `vahan-api`: FastAPI modular monolith.
- Do not add a separate worker service until isolation/scaling needs justify it.

## Runtime
- Stateless containers.
- Explicit request timeout, concurrency, CPU, memory, min/max instances.
- Min instances 0 initially unless measured latency/SLO justifies otherwise.
- Startup/readiness/liveness behavior appropriate to app and platform.
- Graceful shutdown and bounded connection pools.
- Health endpoints must not expose secrets or sensitive diagnostics.

## Database
Estimate worst-case connections:
`max Cloud Run instances × (pool_size + max_overflow)` per process, plus migration jobs/ops/other clients.
Keep the aggregate below a safe Cloud SQL budget. Consider a managed connector and/or pooler based on deployment needs.

## Release
- Build immutable image tagged with commit SHA.
- Push to Artifact Registry.
- Run migration once in controlled release stage/job.
- Deploy service and run smoke tests.
- Observe errors/latency; rollback to known revision if needed.
- Production deploy requires protected environment approval.
