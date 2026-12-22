# ADR-0001: Use a Modular Monolith

- Status: Accepted (baseline; validate against current repository)
- Date: 2026-12-20

## Context
The team needs to build an evolving multi-portal web platform while minimizing cloud, networking, and operational overhead.

## Decision
Use a Python/FastAPI modular monolith with explicit domain modules and Clean Architecture boundaries. Deploy the API as one Cloud Run service and the Next.js web app as a separate Cloud Run service.

## Alternatives
- Microservices per domain: rejected initially due to deployment, observability, networking and data consistency overhead.
- Single combined web/API service: not selected as the baseline because independent deployment/scaling and runtime isolation are useful.

## Consequences
- Simpler deployment and transactions within the backend.
- Module boundaries must be enforced through review and automated architecture tests.
- Independent scaling of individual domains is not available until justified.
- Revisit if a domain has materially different scaling, security, availability or team ownership needs.
