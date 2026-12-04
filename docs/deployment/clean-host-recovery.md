# Clean-host recovery drill

Use this drill for an approved synthetic corpus on a new disposable Linux VM. Cognirva needs PostgreSQL metadata, OpenSearch indices, and object bytes from a coordinated recovery point. Record capture and restore times in UTC. An older set of separately captured backups can test mechanics. Use a coordinated set or reconcile gaps before reporting a successful recovery.

## Prepare the recovery point

1. Quiesce writes on an isolated source deployment and wait for indexing and file jobs to settle. Record the time, exact release and image digests, schema revision, embedding model and dimensions, expected PostgreSQL counts, OpenSearch index names and counts, and bucket inventory. Export required configuration and encryption keys separately to approved secure storage. Keep provider credentials, connector sync, email, and outbound integrations disabled on the recovery target.
2. Follow the existing [PostgreSQL dump](backup-restore.md), [OpenSearch snapshot](opensearch-snapshot.md), and [cold SeaweedFS copy](object-store-backup-restore.md) procedures while writes remain quiesced. Preserve checksums and source evidence. Transfer the data to the disposable VM with access restricted to the drill operators. Resume the isolated source once the set is recorded.
3. Run the read-only check below with the artifact paths, capture time and checksum from the backup record. A healthy Docker daemon only establishes reachability. Verify the VM has its own Docker daemon, project, volumes, and network, with no production routing or credentials. Unset `DOCKER_HOST` and use an explicit recovery context for every operation.

```bash
python3 deploy/staging/check-recovery-set.py \
  --postgres "$PG_DUMP" --postgres-manifest "$PG_MANIFEST" \
  --opensearch "$SEARCH_ARCHIVE" --opensearch-manifest "$SEARCH_MANIFEST" \
  --objects "$OBJECT_ARCHIVE" --objects-sha256 "$OBJECT_SHA256" \
  --objects-created-at "$OBJECT_CAPTURE_UTC" --docker-context "$DRILL_CONTEXT"
```

## Restore the stack

Start the timer before provisioning. Use the same image digests and matching Compose templates from the recovery point. Render the Compose config on the isolated host and verify every mount, profile, and image before creating containers. Use a fresh project and no external volumes, production tunnel, or public ingress. A read-only source archive is the only shared backup mount. Keep the app and workers stopped until all three data layers are restored. Redis begins empty and jobs are reconciled after recovery.

1. **PostgreSQL** Start only the database service. Restore the custom dump into the empty application database with `pg_restore --no-owner --no-privileges --exit-on-error`, using the recovered application DB identity. Verify the schema revision and compare the five row counts recorded by `backup-postgres.sh`. Confirm required app-specific roles and database settings through the release provisioning steps. Stop on SQL errors.
2. **OpenSearch** Start the clean node with `path.repo` pointing at the directory where the verified repository was extracted. Register it as a read-only filesystem repository and confirm snapshot state `SUCCESS`. Restore the required application indices using their original names on this empty node, with `include_global_state: false`. Check shard failures, index document counts and the recorded embedding model/dimensions before continuing. Use a single-node health expectation appropriate to the replica config. Restore credentials from secure recovery material. [OpenSearch snapshot reference](https://docs.opensearch.org/latest/tuning-your-cluster/availability-and-recovery/snapshots/)
3. **SeaweedFS** Extract the verified cold archive into the fresh, empty object-store volume before starting the service, preserving the expected ownership. Compare the restored bucket using the S3 API. Check all keys, sizes and ETags, and calculate SHA-256 for a sample download. Match the sample with its PostgreSQL `file_record`. Keep the S3 gateway private.
4. **Application** Start the remaining services with the original signed application image digests and restored configuration. Configure the synthetic test model or an approved test route. Keep external jobs blocked. Verify API and web health, log in with separate synthetic member and admin roles, then perform the acceptance checks below. Reconcile stale work and pending ingestion, and check that future jobs can complete against the restored stack.

## Acceptance and cleanup

| Check | Evidence |
|---|---|
| Data layers | Database schema and counts, search index counts, bucket inventory and sampled digest match the source record, or differences are reconciled and explained. |
| Authenticated retrieval | A known synthetic query retrieves the expected document. Its citation opens under the permitted role and returns the expected text. |
| Permission boundary | A member without permission cannot retrieve, preview, cite or download a restricted canary. A permitted role can. A revoked grant remains revoked. |
| File consistency | A chat attachment opens and its digest matches the restored database metadata. |
| New write | After read-only verification, upload a new synthetic file, wait for indexing, query it and open the citation. Record this as a recovery test write. |
| Recovery timing | Record the coordinated capture timestamp, start and acceptance timestamps, total elapsed time, and any data lost or reconciled. Assign pass only after all checks succeed. |

Keep only sanitized aggregate evidence. Dispose of the drill VM and its data volumes after reviewing the result. A failed drill requires no staging rollback because the target and source are separate. Partial artifact checks do not establish recovery time or data loss.
