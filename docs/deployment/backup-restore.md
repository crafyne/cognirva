# PostgreSQL Backup and Restore Drill

Date: 2026-11-27
Status: **PostgreSQL backup and restore drill passed on synthetic staging.
OpenSearch and the object store are covered by separate drills.**
Scope: PostgreSQL metadata only
Host: `https://demo-cognirva.crafyne.com`

Follow-ups: `docs/deployment/opensearch-snapshot.md` covers the search index,
and `docs/deployment/object-store-backup-restore.md` covers SeaweedFS files.

For coordinated PostgreSQL, OpenSearch, and object-store recovery onto a fresh VM, use the [clean-host recovery drill](clean-host-recovery.md).

## Scripts

```bash
# Backup to a directory (default: ./backups)
deploy/staging/backup-postgres.sh [output-directory]

# Restore into a throwaway database, compare counts, then drop it
deploy/staging/restore-postgres-drill.sh <backup.dump>
```

The scripts use the running `onyx-relational_db-1` container and its
`POSTGRES_USER` / `POSTGRES_DB` environment. The password is never printed or
written to the manifest.

## Backup

```bash
deploy/staging/backup-postgres.sh test-results/backups
```

The script writes:

- `postgres-<UTC timestamp>.dump` — `pg_dump --format=custom`
- `postgres-<UTC timestamp>.manifest.json` — size, SHA-256, git commit,
  PostgreSQL image ID, row counts, and scope limits.

## Restore drill

```bash
deploy/staging/restore-postgres-drill.sh \
  test-results/backups/postgres-<timestamp>.dump
```

The drill:

1. Creates `cognirva_restore_<UTC timestamp>` on the same PostgreSQL server.
2. Runs `pg_restore --no-owner --no-privileges --exit-on-error`.
3. Prints restored row counts.
4. Drops the temporary database in a `trap` even when the restore fails.

The live database is never modified.

## Verified result

Backup:

```text
dump:      postgres-20261127T054232Z.dump
bytes:     643187
sha256:    497c89f6ec74ba5e5dc038468391d8f501959b9dc2caee56a7aaf455e8811849
users:     3
connectors: 3
documents: 5
chats:     68
messages:  214
```

Restore drill:

```text
alembic_version|1
chat_messages|214
chat_sessions|68
connectors|3
documents|5
users|3
Restore drill passed; dropping cognirva_restore_20261127054244
```

After the drill, the temporary database was gone and the public API remained
`200`.

## Limits

- **PostgreSQL only.** This dump does not include OpenSearch or SeaweedFS
  object-store data. The separate drills restore the vector index and the
  files individually; a coordinated full-stack restore is still not proven.
- No encryption at rest, offsite copy, retention policy, or scheduled backup.
- The dump contains synthetic users, chats, and API metadata. Treat it as
  sensitive even though the data is synthetic.
- No point-in-time recovery or WAL archiving.
- No automatic restore verification in CI.
- The production database topology and sizing are not tested.

## Next

1. Make the OpenSearch repository persistent and schedule snapshots.
2. Object-store cold backup/restore passed; automate and schedule it.
3. Encrypt and copy backups off-host; define retention.
4. Add a scheduled backup and a restore verification alarm.
5. Add the backup scripts to the CI image job or a separate scheduled workflow.
