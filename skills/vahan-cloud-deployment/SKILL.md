---
name: vahan-cloud-deployment
description: GCP Cloud Run and delivery workflow. Use when relevant to Vahan Souq implementation, review or design.
---

# Vahan Souq cloud deployment skill

## Baseline
Two Cloud Run services: web and API. Cloud SQL PostgreSQL. R2 media. Cloud Tasks for durable async processing. GitHub Actions via Workload Identity Federation.

## Before changes
Inspect current IaC, service definitions, workflow, IAM, environment variables, scaling, SQL pool settings and docs.

## Required checks
- Runtime service account least privilege.
- Secret Manager references, no plaintext secrets.
- Cloud Run min/max instances, concurrency, timeout, CPU and memory.
- Aggregate database connections across max instances and pool sizes.
- Health checks, startup behavior and graceful shutdown.
- Immutable image tags and Artifact Registry.
- WIF provider/repository/branch conditions and least-privilege deploy identity.
- Migration job/step executed once and ordered safely.
- Rollout, smoke test, rollback and monitoring.
- Cost impact and scale-to-zero behavior.

Never deploy, change production IAM, apply infrastructure or run destructive operations without explicit approval.
