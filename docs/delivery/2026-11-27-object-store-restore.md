# OPS-02 Object Store Backup and Restore Drill

Date: 2026-11-27
Status: **SeaweedFS cold volume backup restored into a separate container. All
10 objects matched by key, size, and ETag.**
Scope: staging attachments and generated files
Host: `https://demo-cognirva.crafyne.com`

## What was done

- Stopped `onyx-object-store-1` and copied its `onyx_object_store_data` volume
  with `tar`.
- Restarted the live store and waited for `healthy`.
- Extracted the archive into a temporary volume.
- Started a second SeaweedFS container on `onyx_default` with its own S3
  gateway.
- Compared the restored bucket with the live bucket through `boto3`.
- Removed the temporary container and volume.

Commands and topology: `docs/deployment/object-store-backup-restore.md`.

## Verification

| Check | Result |
|---|---|
| Archive | `object-store-data-20261127T055653Z.tar.gz` |
| Archive bytes | 26,094 |
| Archive SHA-256 | `de88f98248c8ef496b3a30b1b4dbdaaced76ee1ddd4790f80d0aa66059c41340` |
| Tar entries | 89 |
| Live objects before | 10 |
| Restored objects | 10 |
| Live / restored bytes | 7,571 / 7,571 |
| Key, size, ETag comparison | All matched |
| Sample object | `onyx-files/public/06a1e773-…`, 1,679 bytes |
| Sample MD5 | `156778e58bfa3212363e7a9e501e87e5` |
| Live file download | `GET /api/chat/file/06a1e773-…` → `200`, 1,679 bytes |
| Live SHA-256 | `4c8a859b41dc323630cc419c826c95317686fa7be67e783c812bf05cfa358de6` (matches `file_record`) |
| Temporary container | Removed |
| Temporary volume | Removed |
| Live store after | Running and healthy |
| Live objects after | 10, 7,571 bytes |
| API / web after | `200` / `200` |

## What this proves

- The SeaweedFS data volume can be copied cold and restored into a separate
  instance.
- The restored instance serves the same object list with identical sizes and
  ETags.
- A sample object's bytes match the live MD5.
- The live app still serves the file after the store restart, with a SHA-256
  that matches the `file_record` metadata.
- The drill leaves the live store and bucket unchanged.

## What this does not prove

- An online, incremental, or versioned backup.
- A clean-host, upgraded, or multi-node SeaweedFS restore.
- Large or multipart objects.
- Consistency during concurrent uploads.
- Encryption, offsite copy, retention, scheduling, or alerting.
- A full-stack recovery that reconciles object keys with PostgreSQL and
  OpenSearch.
- Production sizing or downtime.

## Operational note

The cold copy requires stopping the object store. The stop is brief on the
synthetic corpus, but uploads and downloads fail while it lasts. The public API
and web returned `200` after the drill; the health endpoint does not depend on
the object store.

The temporary SeaweedFS used the same image digest and the same internal
loopback ports. Its S3 gateway was reached at its `onyx_default` IP, not through
the public host.

## Rollback

The live bucket was not modified. Remove the temporary container and volume if
present:

```bash
docker rm -f cognirva-object-restore-<timestamp>
docker volume rm cognirva_object_restore_<timestamp>
```

The archive is under `test-results/backups`, which is gitignored. Delete it
manually if it is not wanted.

## Next

1. Automate and schedule the cold backup and comparison.
2. Add encryption, offsite copy, retention, and an alarm.
3. Test a clean-host restore and a large/multipart object.
4. Run a full-stack recovery rehearsal with PostgreSQL and OpenSearch.
