# Staging Performance Analysis

Date: 2026-11-28
Status: **Root cause found. OpenSearch is stable and indexing is restored with a
minimal worker profile.**
Scope: the local Colima staging stack

## Symptom

The app felt slow. Cloudflare also returned 1033, and the File connector was
marked failed.

## Evidence

- Colima: 4 vCPU, 9.9 GiB RAM, no swap. `free` showed 9.65 GiB used and about
  0.2 GiB available. Load average was **91** on 4 vCPU.
- Docker events for `onyx-opensearch-1` showed repeated `container oom` events,
  exit code 137, and **40 restarts**. The container was starting, getting
  killed, and starting again.
- `docker stats` showed OpenSearch at 227% CPU while it restarted, background
  at 3.3 GiB, API at 0.9 GiB, and each model server near 1.2 GiB.
- The OpenSearch JVM was configured with a 1 GiB heap plus off-heap memory in
  a VM with no free memory. The kernel killed it under pressure.
- A failed connector and indexing work kept the background workers busy while
  the search backend was unstable.

## Mitigation applied

1. OpenSearch heap reduced from 1 GiB to 512 MiB in
   `deploy/staging/docker-compose.override.yml`. The corpus has five documents.
2. A staging supervisor profile runs `primary`, `light`, `docprocessing`,
   `docfetching`, `heavy`, `user_file_processing`, `scheduled_tasks`, `beat`,
   and the beat watchdog. Monitoring, doc conversion, Slack, and Discord stay
   off. Background memory is 2.5 GiB, down from 3.3 GiB, while file uploads,
   connector checks, CSV exports, ACL sync, pruning, and scheduled tasks keep
   consumers.
3. `onyx-indexing_model_server-1` is running again under that profile.
4. OpenSearch recreated with the new heap. It is running with **0 restarts**,
   `OOMKilled=false`, and cluster status `yellow` (one replica unassigned on a
   single node, expected).

## Result

| Check | Before | After |
|---|---|---|
| VM load average | 91 | 0.43 |
| Available RAM | ~0.2 GiB | ~2.3 GiB |
| OpenSearch restarts | 40 | 0 |
| Background memory | 3.3 GiB | 2.5 GiB |
| Active connectors | File failed | 3 indexed, 6 docs |
| `GET /` direct nginx | slow / unstable | 48-190 ms |
| `GET /` public | 1033 / slow | 200, 200-270 ms |
| `/api/health` | unstable | 200, 4 ms |
| Public requests | intermittent | 200 x 20 |

## Remaining pressure

- The reduced background profile uses about 2.5 GiB. The full worker set needs
  more than this VM.
- The inference model server uses about 1.2 GiB and the indexing model server
  about 0.3 GiB at idle.
- OpenSearch uses about 1.1 GiB including off-heap.
- Headroom is about 2.3 GiB, enough for the current five-document corpus.

## Recommendations

1. Keep the 512 MiB OpenSearch heap for this five-document staging corpus.
2. Keep the reduced supervisor profile in `deploy/staging/supervisord.conf`.
3. If monitoring, doc conversion, Slack, or Discord are needed, start them one
   at a time and watch available memory.
4. Longer term, move model servers or OpenSearch to a host with more memory;
   10 GiB is not enough for the full worker set plus both model servers.

## Rollback

Restore `OPENSEARCH_JAVA_OPTS` to `-Xms1g -Xmx1g`, remove the supervisor mount,
and recreate `background`. Expect the OOM loop to return under the full worker
set.

## Notes

- Indexing is restored: the admin status page reports 3 active connectors and 6
  documents. The earlier File connector failure is not a code regression.
- No application image changed for this analysis.
