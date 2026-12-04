# Object Store Backup and Restore Drill

Date: 2026-11-27
Status: **SeaweedFS cold volume backup restored into a separate container; all
10 objects matched by key, size, and ETag.**
Scope: staging attachments and generated files
Host: `https://demo-cognirva.crafyne.com`

## Why this exists

PostgreSQL stores metadata and OpenSearch stores the vector index, but uploaded
files and generated attachments live in the object store. A full recovery needs
all three. This drill covers the object store.

## Topology

| Item | Value |
|---|---|
| Container | `onyx-object-store-1` |
| Image | `chrislusf/seaweedfs:4.47@sha256:ce9e796f…` |
| Volume | `onyx_object_store_data` → `/data` |
| S3 endpoint | `http://object-store:8333` |
| Bucket | `onyx-file-store-bucket` |
| Live objects | 10 |
| Live bytes | 7,571 |
| Key prefix | `onyx-files/public/` |

The single SeaweedFS process runs the master, volume, filer, and S3 gateway.
The `/data` volume holds the filer metadata (`filerldb2/`), master metadata
(`m9333/`), and volume files.

## Cold backup

The object store is stopped so the volume files are consistent:

```bash
docker stop onyx-object-store-1
docker run --rm --user 0 \
  -v onyx_object_store_data:/data:ro \
  -v "$PWD/test-results/backups:/backup" \
  --entrypoint tar \
  chrislusf/seaweedfs:4.47@sha256:ce9e796f1fe6f06968f4c04bdaf8f678dad9c8acdfef3d244133d71bfa6bf882 \
  -C /data -czf /backup/object-store-data-<UTC timestamp>.tar.gz .
docker start onyx-object-store-1
```

Wait for the container health:

```bash
docker inspect onyx-object-store-1 --format '{{.State.Health.Status}}'
```

This briefly interrupts uploads and downloads. The API health endpoint returned
`200` after the stop, but object operations are unavailable while the store is
down.

## Restore drill

Create a separate volume, extract the archive, and start a second SeaweedFS
instance on the same Docker network:

```bash
docker volume create cognirva_object_restore_<UTC timestamp>

docker run --rm --user 0 \
  -v cognirva_object_restore_<UTC timestamp>:/data \
  -v "$PWD/test-results/backups:/backup:ro" \
  --entrypoint tar \
  chrislusf/seaweedfs:4.47@sha256:ce9e796f1fe6f06968f4c04bdaf8f678dad9c8acdfef3d244133d71bfa6bf882 \
  -C /data -xzf /backup/object-store-data-<UTC timestamp>.tar.gz

docker run -d --name cognirva-object-restore-<UTC timestamp> \
  --network onyx_default \
  -v cognirva_object_restore_<UTC timestamp>:/data \
  --entrypoint /entrypoint.sh \
  chrislusf/seaweedfs:4.47@sha256:ce9e796f1fe6f06968f4c04bdaf8f678dad9c8acdfef3d244133d71bfa6bf882 \
  server -s3 -ip=127.0.0.1 -ip.bind=127.0.0.1 -s3.ip.bind=0.0.0.0
```

Wait for `http://127.0.0.1:8333/healthz` inside the temporary container, then
compare the restored bucket through the S3 API from the API server container.
The temporary container's S3 gateway is reachable at its `onyx_default` IP on
port `8333`.

The comparison used `boto3` from `onyx-api_server-1`:

```python
s3 = boto3.client(
    "s3",
    endpoint_url="http://<temporary container IP>:8333",
    aws_access_key_id=...,
    aws_secret_access_key=...,
    config=Config(signature_version="s3v4"),
    region_name="us-east-1",
)
objects = s3.list_objects_v2(Bucket="onyx-file-store-bucket")["Contents"]
```

It compared every key, size, and ETag with the live bucket, then read one object
and compared its MD5 with the live ETag.

## Verified result

Backup:

```text
archive:  object-store-data-20261127T055653Z.tar.gz
bytes:    26,094
sha256:   de88f98248c8ef496b3a30b1b4dbdaaced76ee1ddd4790f80d0aa66059c41340
entries:  89
```

Restore:

```text
objects:          10
bytes:            7,571
key/size/ETag:    all matched
sample key:       onyx-files/public/06a1e773-a02a-463f-a070-40b34fbd284d
sample bytes:     1,679
sample MD5:       156778e58bfa3212363e7a9e501e87e5
live download:    GET /api/chat/file/06a1e773-… → 200, 1,679 bytes
live SHA-256:     4c8a859b41dc323630cc419c826c95317686fa7be67e783c812bf05cfa358de6
file_record:      content_sha256 matches the live download
```

Cleanup:

```text
temporary container: removed
temporary volume:    removed
live store:          running and healthy
live objects:        10, 7,571 bytes
API / web:           200 / 200
```

## What this proves

- A cold copy of the SeaweedFS data volume can be restored to a separate
  container and volume.
- The restored instance serves the same 10 objects with identical sizes and
  ETags through the S3 API.
- At least one object's bytes match its live MD5.
- The live app serves the file after the store restart; the downloaded
  SHA-256 matches the `file_record` metadata.
- The temporary restore can be removed without touching the live store.

## Limits

- **Cold copy only.** The live object store was stopped. There is no online
  snapshot or incremental backup.
- **Same image and layout.** The restore used the same SeaweedFS digest and a
  single-node master/volume/filer. A clean host, version upgrade, or multi-node
  topology is not proven.
- **One full object read.** All 10 objects were compared by key, size, and
  ETag; only one object was downloaded and MD5-checked end to end.
- **No large or multipart objects.** The corpus is small and the largest object
  is 1,679 bytes.
- **No concurrent writes.** The drill did not test consistency while uploads
  were in progress.
- **Not an offsite backup.** The archive is on the staging host under
  `test-results/backups`, which is gitignored. There is no encryption, offsite
  copy, retention, schedule, or restore alarm.
- **Metadata coupling.** PostgreSQL rows and OpenSearch documents still
  reference object keys. A full recovery needs all three drills, in the right
  order.
- **No production sizing or downtime measurement.**

## Cleanup and rollback

The live store is unchanged. Remove the temporary container and volume if a run
fails:

```bash
docker rm -f cognirva-object-restore-<timestamp>
docker volume rm cognirva_object_restore_<timestamp>
```

Delete the archive manually if it is not wanted. No repository file or live
bucket object was modified.

## Next

1. Automate the cold backup and restore comparison in a script or scheduled job.
2. Use a SeaweedFS-aware backup or a consistent snapshot instead of a stop.
3. Add encryption, offsite copy, retention, and a restore alarm.
4. Test a clean-host restore and a large/multipart object.
5. Reconcile the restored object keys with PostgreSQL and OpenSearch in a
   full-stack recovery rehearsal.
