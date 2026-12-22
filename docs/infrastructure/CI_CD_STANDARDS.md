# GitHub Actions CI/CD Standards

## CI
- Run backend lint, format check, type check and tests.
- Run frontend lint, type check, tests (where configured) and build.
- Run dependency/security scanning and secret scanning.
- Use path filters while accounting for shared packages, root configs and workflow changes.
- Cache dependencies safely; lockfiles are authoritative.

## CD
- GitHub Actions authenticates to GCP using Workload Identity Federation.
- Build and push immutable commit-SHA images.
- Separate build permissions from deployment permissions.
- Use protected GitHub environments for production.
- Run database migration once before compatible app deployment, with explicit failure/rollback policy.
- Smoke test deployed revision.
- Keep rollback instructions and deployment provenance.

## Supply chain
- Pin third-party actions to reviewed full commit SHAs.
- Set minimal workflow permissions.
- Avoid printing secrets and dumping environment.
- Review action updates and container base images.
