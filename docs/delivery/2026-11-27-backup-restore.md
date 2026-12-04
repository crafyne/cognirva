# OPS-02 Backup and Restore Drill

Date: 2026-11-27
Status: **PostgreSQL backup and restore drill passed. OpenSearch and the object
store are covered by follow-up drills.**
Scope: staging synthetic metadata
Host: `https://demo-cognirva.crafyne.com`

Follow-ups: `docs/delivery/2026-11-27-opensearch-snapshot.md` and
`docs/delivery/2026-11-27-object-store-restore.md`.

## What was added

- `deploy/staging/backup-postgres.sh`
- `deploy/staging/restore-postgres-drill.sh`
- `docs/deployment/backup-restore.md`

The restore drill uses a new temporary database, never the live one, and drops
it in a `trap` on both success and failure.

## Verification

| Check | Result |
|---|---|
| Backup created | `postgres-20261127T054232Z.dump`, 643,187 bytes |
| SHA-256 | `497c89f6ec74ba5e5dc038468391d8f501959b9dc2caee56a7aaf455e8811849` |
| Restore target | `cognirva_restore_20261127054244` |
| `alembic_version` | 1 row |
| Users | 3 |
| Connectors | 3 |
| Documents | 5 |
| Chat sessions | 68 |
| Chat messages | 214 |
| Temporary DB dropped | Yes |
| Live API after drill | `200` |
| Public web after drill | `200` |

## What this proves

- A logical PostgreSQL dump can be restored on the same staging server.
- The restored schema includes Alembic state and the expected synthetic rows.
- The drill cleans up its temporary database.
- The backup manifest records integrity and source counts without secrets.

## What this does not prove

- OpenSearch index restore. This PostgreSQL dump does not cover it; the vector
  index is covered by the follow-up OpenSearch drill.
- SeaweedFS object-store restore. This PostgreSQL dump does not cover it; the
  files are covered by the follow-up object-store drill.
- Point-in-time recovery or WAL archiving.
- Offsite, encrypted, or retained backups.
- A restore into a clean host or a new installation.
- Production topology, sizing, or downtime.
- Scheduled backups or alerting.

## Rollback

The scripts are additive and do not change the running stack. Remove the two
scripts and this report if the approach is not wanted; delete `backups/` and
`test-results/backups/` manually.

## Next

1. Make the OpenSearch snapshot repository persistent and schedule it.
2. Object-store cold backup/restore passed; automate and schedule it.
3. Add encryption, offsite copy, retention, and scheduling.
4. Add CI or a scheduled job that fails when a restore count differs.
