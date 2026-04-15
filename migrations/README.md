# migrations

Raw SQL migration files for the Postgres database. User-written and user-applied — no migration runner.

## Conventions

- One file per migration.
- Filename format: `NNNN_short_description.sql` where `NNNN` is a zero-padded sequential integer (e.g. `0001_initial_schema.sql`, `0002_add_tournament_settings.sql`).
- Plain SQL only. No templating, no framework.
- Each file should be idempotent where reasonable, or at minimum explicitly scoped (e.g. `create table ... (...)` — rely on manual sequencing, not `IF NOT EXISTS`, unless there is a reason).
- Include both schema and any necessary seed data in the same file when the seed is structurally tied to the schema change (e.g. the `tournament_settings` singleton row).

## Applying

Migrations are applied manually by the maintainer. This directory is not read by any runtime — neither the Express API nor the admin FE reads or executes these files.

## Current state

Fresh database for the 2026 rewrite — no carried-over data from the 2025 edition. See `project_2026_architecture.md` in the memory system for context.
