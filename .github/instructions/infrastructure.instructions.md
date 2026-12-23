---
applyTo: "infrastructure/**,.github/workflows/**,**/Dockerfile,**/.dockerignore"
---

# Infrastructure and CI/CD rules

- Prefer the existing two Cloud Run services: web and API. Any new service needs an ADR and cost/operational justification.
- Use immutable image tags (commit SHA) and Artifact Registry.
- Authenticate GitHub Actions to GCP using Workload Identity Federation.
- Do not use service-account JSON keys.
- Keep deployment permissions separate from build/test permissions.
- Use least-privilege service accounts for each runtime.
- Store secrets in Secret Manager; never print secret values in workflow logs.
- Set Cloud Run min instances to zero initially unless measured latency/SLO needs justify otherwise.
- Set max instances and database pool sizes to protect Cloud SQL.
- Run migrations once as a controlled release step/job, not on each instance boot.
- Deploy with health checks and a rollback procedure.
- Use path filters carefully; shared package changes must trigger all dependent builds.
- Pin third-party GitHub Actions to reviewed full commit SHAs for production workflows.
- Do not apply Terraform or modify production resources without explicit approval.
