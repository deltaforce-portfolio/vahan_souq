# Cloud SQL (PostgreSQL)

Operational notes and connectivity configuration for Google Cloud SQL go here once infrastructure is confirmed.

Key frozen rules (see `docs/database/` and `skills/vahan-database-design/SKILL.md`):
- Schema changes run ONLY via Alembic in a controlled release step/job — never on Cloud Run container startup.
- Bound SQLAlchemy pools across max Cloud Run instances (`max_instances * (pool_size + max_overflow)`).
- Never commit credentials or connection strings with passwords.
