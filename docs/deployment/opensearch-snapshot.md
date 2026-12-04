# OpenSearch Snapshot and Restore Drill

Date: 2026-11-27
Status: **Filesystem snapshot, host export, re-import, and same-cluster restore
passed on staging.**
Scope: `danswer_chunk_*` vector index and `top_queries-*`; the restore check
uses the vector index.
Host: `https://demo-cognirva.crafyne.com`

## Why this exists

The PostgreSQL drill in `docs/deployment/backup-restore.md` does not cover
search. OpenSearch holds the vector index used for retrieval, so a metadata-only
backup is not enough to recover chat.

## Prerequisite: `path.repo`

OpenSearch only accepts a filesystem repository when the node has a static
`path.repo`. The staging container was configured on 2026-11-27:

```bash
docker exec -u 0 onyx-opensearch-1 sh -c '
  cfg=/usr/share/opensearch/config/opensearch.yml
  grep -q "^path.repo:" "$cfg" || \
    printf "\npath.repo: [\"/usr/share/opensearch/backups\"]\n" >> "$cfg"
  mkdir -p /usr/share/opensearch/backups
  chown -R opensearch:opensearch /usr/share/opensearch/backups
'
docker restart onyx-opensearch-1
```

Verify:

```bash
docker exec onyx-opensearch-1 sh -c \
  'curl -sk -u "admin:$OPENSEARCH_INITIAL_ADMIN_PASSWORD" \
  "https://localhost:9200/_nodes?filter_path=nodes.*.settings.path"'
```

Expected:

```json
{"nodes":{"...":{"settings":{"path":{"repo":["/usr/share/opensearch/backups"]}}}}}
```

This is a **staging-only, non-declarative change**. It lives in the container
writable layer and is lost when the container is recreated. Re-run the block
after a recreate. The snapshot repository is also not on a persistent volume;
the host archive is the durable artifact.

## Run the drill

```bash
deploy/staging/opensearch-snapshot-drill.sh test-results/backups
```

The script refuses to run when `path.repo` is missing.

## What the script does

1. Checks cluster health and `path.repo`.
2. Registers or updates the `cognirva-fs` filesystem repository.
3. Records the source vector-index document count.
4. Creates `drill-<UTC timestamp>` with `danswer_chunk_*` and `top_queries-*`.
5. Exports the whole repository to `test-results/backups/opensearch-<snapshot>/repo.tar.gz`.
6. Deletes the in-container repository and re-imports the archive.
7. Verifies the snapshot is still `SUCCESS` after the re-import.
8. Restores `danswer_chunk_*` as `drill-*` on the same cluster.
9. Compares document counts, runs a one-hit search, then deletes the restored
   index.
10. Writes `manifest.json` with the archive size, SHA-256, and limits.

The source index is never modified. A failed run deletes any partially restored
`drill-*` index through a shell trap.

## Verified result

Snapshot:

```text
snapshot:  drill-20261127t055418z
state:     SUCCESS
indices:   danswer_chunk_ibm_granite_granite_embedding_97m_multilingual_r2
           top_queries-2026.11.27-89319
           top_queries-2026.11.26-89318
```

Archive:

```text
repo.tar.gz   664,290 bytes
sha256        5721fd1fa2797678a04ea4df6c6b1ff77da6b3643800e526c1c80c0bb5017969
```

Restore:

```text
source:    danswer_chunk_ibm_granite_granite_embedding_97m_multilingual_r2   5 docs
restored:  drill-danswer_chunk_ibm_granite_granite_embedding_97m_multilingual_r2   5 docs
search:    5 hits
cleanup:   drill-* index deleted
```

Application check after the drill:

```text
chat answer: 18 annual leave days
citations:   2
API health:  200
```

The cluster reported `yellow` before and after the drill because the single node
has one unassigned replica shard. That is the expected single-node state, not a
drill failure.

## Cold fallback

Before the restart that enabled `path.repo`, the OpenSearch data volume was
copied with the container stopped:

```text
opensearch-data-20261127T054943Z.tar.gz   806K
sha256  267190e98bdb7c50a09b032e09d773646f1118eca4ed035a14ff2c24448165e5
```

This cold copy is a fallback, not a tested restore path. It contains
`/usr/share/opensearch/data`, not the configuration or the snapshot repository.

## Limits

- **Same-cluster restore.** The restore uses a `drill-` prefix on the live
  cluster. It does not prove a restore into a clean host or a new installation.
- **Vector index only for the restore check.** `top_queries-*` is in the
  snapshot, but only `danswer_chunk_*` is restored and compared.
- **No system indices.** `.opendistro_security`, `.plugins-ml-config`, and
  security audit logs are outside the snapshot. A clean host would need the
  security configuration initialized separately.
- **No object store.** This snapshot covers search only. The separate
  object-store drill covers SeaweedFS files; a coordinated full-stack restore
  is still not proven.
- **Not a backup service.** No persistent repository volume, encryption at
  rest, offsite copy, retention, schedule, or restore alarm.
- **No point-in-time recovery.** OpenSearch snapshots are not WAL archiving.
- **The archive is on the staging host.** It is under `test-results/backups`,
  which is gitignored and not copied off-host.

## Recover from the archive

If the container is recreated, re-apply `path.repo`, restart, and re-register
the repository. Then extract the archive and restore:

```bash
docker exec -i onyx-opensearch-1 \
  tar -C /usr/share/opensearch/backups -xzf - \
  < test-results/backups/opensearch-drill-20261127t055418z/repo.tar.gz
```

Register `cognirva-fs` with the same `location`, run `_verify`, then restore
with a new prefix. Do not restore over the live index.

## Next

1. Mount the snapshot repository on a persistent volume and make `path.repo`
   declarative in the staging compose stack.
2. Add a scheduled snapshot and a restore verification alarm.
3. Encrypt and copy snapshots off-host; define retention.
4. Run a coordinated full-stack recovery with the PostgreSQL and object-store
   drills.
5. Test a restore into a clean OpenSearch host with the security index
   initialized.
