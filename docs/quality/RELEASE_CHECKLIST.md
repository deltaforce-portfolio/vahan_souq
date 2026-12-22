# Release Checklist

- [ ] CI checks pass on exact commit.
- [ ] Dependency and secret scans reviewed.
- [ ] Database migration reviewed and tested.
- [ ] Backup/recovery plan considered for risky data changes.
- [ ] Migration run once in controlled release step.
- [ ] Runtime secrets and service accounts verified.
- [ ] Cloud Run resource and DB connection limits reviewed.
- [ ] Web/API compatibility confirmed.
- [ ] Production environment approval obtained.
- [ ] Smoke tests pass.
- [ ] Logs, metrics and alerts checked.
- [ ] Rollback revision and forward-fix plan known.
