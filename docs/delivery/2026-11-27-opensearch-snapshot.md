# OPS-02 OpenSearch Snapshot and Restore Drill

Date: 2026-11-27
Status: **OpenSearch filesystem snapshot exported, re-imported, and restored.
Object-store recovery and clean-host restore remain uncovered.**
Scope: staging synthetic corpus
Host: `https://demo-cognirva.crafyne.com`

## What was added

- `deploy/staging/opensearch-snapshot-drill.sh`
- `docs/deployment/opensearch-snapshot.md`

The PostgreSQL drill remains in `docs/delivery/2026-11-27-backup-restore.md`.
This is the follow-up that covers search.

## Verification

| Check | Result |
|---|---|
| `path.repo` on the node | `/usr/share/opensearch/backups` |
| Repository | `cognirva-fs`, filesystem, compressed |
| Snapshot | `drill-20261127t055418z`, `SUCCESS` |
| Snapshot indices | vector index + 2 `top_queries-*` indices |
| Host archive | 664,290 bytes |
| Archive SHA-256 | `5721fd1fa2797678a04ea4df6c6b1ff77da6b3643800e526c1c80c0bb5017969` |
| In-container repo deleted and re-imported | Yes |
| Snapshot state after re-import | `SUCCESS` |
| Restored index | `drill-danswer_chunk_…`, 5 docs |
| Source index | 5 docs |
| Search on restored index | 5 hits |
| Restored index cleanup | Deleted |
| Chat after drill | 18 annual leave days, 2 citations |
| API after drill | `200` |
| Cold fallback | 806K data-volume tar, SHA-256 `267190e9…`, not restore-tested |

## What this proves

- A filesystem snapshot of the vector index can be created and exported.
- The exported archive is complete enough to re-import after the in-container
  repository is deleted.
- The restored vector index has the same document count and is searchable.
- The live source index is unchanged and chat still answers with citations.
- The drill cleans up its restored index.

## What this does not prove

- A restore into a clean host or a new OpenSearch installation.
- Security/system index recovery (`.opendistro_security`,
  `.plugins-ml-config`, audit logs).
- A restore of the `top_queries-*` indices, although they are in the snapshot.
- SeaweedFS object-store recovery. The separate object-store drill covers it.
- Persistent snapshot storage, encryption, offsite copy, retention, or
  scheduling.
- Point-in-time recovery or production sizing.
- A tested restore of the cold data-volume copy.

## Operational note

`path.repo` was appended to
`/usr/share/opensearch/config/opensearch.yml` in the running container and the
container was restarted. The line survived the restart. This is not a
declarative deployment change: a container recreate drops it, and the
repository then becomes invalid until the setup is repeated. The host archive
survives.

The OpenSearch restart caused a brief search outage. The API health endpoint
stayed `200`, and the chat query after the drill succeeded.

## Rollback

Remove `deploy/staging/opensearch-snapshot-drill.sh`, this report, and
`docs/deployment/opensearch-snapshot.md`. The snapshot repository and container
config line are inert when unused; remove them with:

```bash
docker exec onyx-opensearch-1 sh -c \
  'curl -sk -u "admin:$OPENSEARCH_INITIAL_ADMIN_PASSWORD" \
  -X DELETE "https://localhost:9200/_snapshot/cognirva-fs"'
```

Do not delete the live indices. The host archive under `test-results/backups`
can be removed manually.

## Next

1. Make the repository persistent and `path.repo` declarative.
2. Schedule snapshots and alert when a restore verification fails.
3. Add encryption, offsite copy, and retention.
4. Run a coordinated full-stack recovery and cover a clean-host restore.
