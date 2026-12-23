# Google Cloud Standards

- Separate runtime service accounts for web/API and CI deployment identities.
- Grant least privilege at the narrowest practical resource scope.
- Use Secret Manager for credentials and sensitive configuration.
- Use Cloud Run with bounded max instances, explicit concurrency and resource sizing.
- Calculate total possible PostgreSQL connections across all instances and workers.
- Use Cloud Tasks for durable asynchronous work.
- Use Cloud Logging/Monitoring/Trace or approved equivalents.
- Keep infrastructure definitions version-controlled.
- Production IAM and infrastructure changes require review and approval.
