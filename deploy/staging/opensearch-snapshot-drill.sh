#!/usr/bin/env bash
# OpenSearch snapshot and restore drill for the staging single-node cluster.
#
# This proves that a filesystem snapshot can be exported, re-imported, and
# restored. It does NOT prove a clean-host restore: the restore runs on the same
# cluster with a `drill-` prefix.
#
# Prerequisite: path.repo must include /usr/share/opensearch/backups on the
# node. See docs/deployment/opensearch-snapshot.md.
#
# Usage: deploy/staging/opensearch-snapshot-drill.sh [output-directory]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUT_DIR="${1:-$ROOT/test-results/backups}"
CONTAINER="${OPENSEARCH_CONTAINER:-onyx-opensearch-1}"
REPO="${OPENSEARCH_SNAPSHOT_REPO:-cognirva-fs}"
REPO_PATH="${OPENSEARCH_SNAPSHOT_PATH:-/usr/share/opensearch/backups}"
SNAPSHOT="drill-$(date -u +%Y%m%dt%H%M%Sz)"
WORKDIR="$OUT_DIR/opensearch-$SNAPSHOT"
SOURCE_PATTERN="danswer_chunk_*"
ARCHIVE="$WORKDIR/repo.tar.gz"

mkdir -p "$WORKDIR"

os_curl() {
  docker exec "$CONTAINER" sh -c \
    'curl -sk -u "admin:$OPENSEARCH_INITIAL_ADMIN_PASSWORD" "$@"' -- "$@"
}

cleanup() {
  local indices
  indices="$(os_curl \
    "https://localhost:9200/_cat/indices/drill-*?h=index" 2>/dev/null || true)"
  for idx in $indices; do
    os_curl -X DELETE "https://localhost:9200/$idx" >/dev/null 2>&1 || true
  done
}
trap cleanup EXIT

fail() {
  echo "error: $*" >&2
  exit 1
}

require_json_state() {
  local file="$1"
  python3 - "$file" <<'PY'
import json
import sys

data = json.load(open(sys.argv[1]))
snapshot = data.get("snapshot")
if not snapshot:
    print(json.dumps(data, indent=2), file=sys.stderr)
    raise SystemExit("response has no snapshot object")
if snapshot.get("state") != "SUCCESS":
    print(json.dumps(data, indent=2), file=sys.stderr)
    raise SystemExit(f"snapshot state is {snapshot.get('state')!r}")
print(f"snapshot state: {snapshot['state']}")
print("indices: " + ", ".join(snapshot.get("indices", [])))
PY
}

echo "==> Cluster health"
os_curl "https://localhost:9200/_cluster/health?pretty" \
  > "$WORKDIR/cluster-health.json"
cat "$WORKDIR/cluster-health.json"
echo

echo "==> Path repository check"
node_settings="$WORKDIR/node-path.json"
os_curl "https://localhost:9200/_nodes?filter_path=nodes.*.settings.path" \
  > "$node_settings"
if ! grep -q "$REPO_PATH" "$node_settings"; then
  cat "$node_settings"
  fail "path.repo does not include $REPO_PATH; run the setup in docs/deployment/opensearch-snapshot.md"
fi

echo "==> Register repository $REPO"
os_curl -H 'Content-Type: application/json' -X PUT \
  "https://localhost:9200/_snapshot/$REPO" \
  -d "{\"type\":\"fs\",\"settings\":{\"location\":\"$REPO_PATH\",\"compress\":true}}" \
  > "$WORKDIR/repository.json"
cat "$WORKDIR/repository.json"
echo

os_curl -H 'Content-Type: application/json' -X POST \
  "https://localhost:9200/_snapshot/$REPO/_verify" \
  > "$WORKDIR/repository-verify.json"
cat "$WORKDIR/repository-verify.json"
echo

echo "==> Source counts before snapshot"
os_curl "https://localhost:9200/_cat/indices/$SOURCE_PATTERN?format=json&h=index,docs.count,store.size" \
  > "$WORKDIR/source-counts.json"
cat "$WORKDIR/source-counts.json"
echo

echo "==> Create snapshot $SNAPSHOT"
os_curl -H 'Content-Type: application/json' -X PUT \
  "https://localhost:9200/_snapshot/$REPO/$SNAPSHOT?wait_for_completion=true" \
  -d "{\"indices\":\"$SOURCE_PATTERN,top_queries-*\",\"include_global_state\":false,\"partial\":false}" \
  > "$WORKDIR/snapshot-create.json"
require_json_state "$WORKDIR/snapshot-create.json"

os_curl "https://localhost:9200/_snapshot/$REPO/$SNAPSHOT" \
  > "$WORKDIR/snapshot-info.json"

echo "==> Export repository to $ARCHIVE"
docker exec "$CONTAINER" tar -C "$REPO_PATH" -czf - . > "$ARCHIVE"
tar -tzf "$ARCHIVE" >/dev/null
archive_bytes="$(wc -c < "$ARCHIVE" | tr -d ' ')"
archive_sha="$(shasum -a 256 "$ARCHIVE" | awk '{print $1}')"
echo "archive_bytes=$archive_bytes"
echo "archive_sha256=$archive_sha"

echo "==> Remove in-container repository and re-import the archive"
docker exec "$CONTAINER" sh -c 'rm -rf "$1"/*' -- "$REPO_PATH"
docker exec -i "$CONTAINER" tar -C "$REPO_PATH" -xzf - < "$ARCHIVE"

os_curl -H 'Content-Type: application/json' -X POST \
  "https://localhost:9200/_snapshot/$REPO/_verify" \
  > "$WORKDIR/repository-verify-after-import.json"
cat "$WORKDIR/repository-verify-after-import.json"
echo

os_curl "https://localhost:9200/_snapshot/$REPO/$SNAPSHOT" \
  > "$WORKDIR/snapshot-info-after-import.json"
python3 - "$WORKDIR/snapshot-info-after-import.json" <<'PY'
import json
import sys

data = json.load(open(sys.argv[1]))
snapshots = data.get("snapshots", [])
if not snapshots:
    raise SystemExit("no snapshot after re-import")
state = snapshots[0].get("state")
if state != "SUCCESS":
    raise SystemExit(f"snapshot state after re-import is {state!r}")
print(f"snapshot after re-import: {state}")
PY

echo "==> Restore $SOURCE_PATTERN with a drill- prefix"
os_curl -H 'Content-Type: application/json' -X POST \
  "https://localhost:9200/_snapshot/$REPO/$SNAPSHOT/_restore?wait_for_completion=true" \
  -d "{\"indices\":\"$SOURCE_PATTERN\",\"rename_pattern\":\"(.+)\",\"rename_replacement\":\"drill-\$1\",\"include_global_state\":false,\"include_aliases\":false}" \
  > "$WORKDIR/restore.json"
cat "$WORKDIR/restore.json"
echo

echo "==> Restored indices"
os_curl "https://localhost:9200/_cat/indices/drill-*?format=json&h=index,docs.count,store.size" \
  > "$WORKDIR/restored-counts.json"
cat "$WORKDIR/restored-counts.json"
echo

python3 - "$WORKDIR/source-counts.json" "$WORKDIR/restored-counts.json" <<'PY'
import json
import sys

source = {row["index"]: int(row["docs.count"]) for row in json.load(open(sys.argv[1]))}
restored = {row["index"]: int(row["docs.count"]) for row in json.load(open(sys.argv[2]))}
if not source:
    raise SystemExit("no source indices matched")
for name, count in source.items():
    target = f"drill-{name}"
    if target not in restored:
        raise SystemExit(f"restored index missing: {target}")
    if restored[target] != count:
        raise SystemExit(
            f"count mismatch for {target}: source={count} restored={restored[target]}"
        )
    print(f"count match: {name} -> {target} ({count} docs)")
PY

restored_index="$(python3 - "$WORKDIR/restored-counts.json" <<'PY'
import json
import sys
rows = json.load(open(sys.argv[1]))
if len(rows) != 1:
    raise SystemExit(f"expected one restored index, got {len(rows)}")
print(rows[0]["index"])
PY
)"

echo "==> Read from restored index $restored_index"
os_curl "https://localhost:9200/$restored_index/_search?size=1" \
  > "$WORKDIR/restored-search.json"
python3 - "$WORKDIR/restored-search.json" <<'PY'
import json
import sys

data = json.load(open(sys.argv[1]))
total = data["hits"]["total"]["value"]
if total < 1:
    raise SystemExit("restored index returned no hits")
print(f"restored search hits: {total}")
PY

echo "==> Clean up restored index"
os_curl -X DELETE "https://localhost:9200/$restored_index" \
  > "$WORKDIR/cleanup.json"
cat "$WORKDIR/cleanup.json"
echo

python3 - "$WORKDIR" "$SNAPSHOT" "$REPO" "$REPO_PATH" "$ARCHIVE" \
  "$archive_bytes" "$archive_sha" <<'PY'
import json
import os
import sys

workdir, snapshot, repo, repo_path, archive, size, sha = sys.argv[1:8]
manifest = {
    "created_at": __import__("datetime").datetime.now(
        __import__("datetime").timezone.utc
    ).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "snapshot": snapshot,
    "repository": repo,
    "repository_path": repo_path,
    "archive": os.path.basename(archive),
    "archive_bytes": int(size),
    "archive_sha256": sha,
    "restore": "same cluster, drill- prefix, source index doc counts matched",
    "limits": (
        "Single-node staging only. The restore reuses the live cluster and a "
        "drill- prefix; it does not prove a clean-host restore. OpenSearch "
        "system indices and the object store are not covered."
    ),
}
with open(os.path.join(workdir, "manifest.json"), "w") as handle:
    json.dump(manifest, handle, indent=2)
    handle.write("\n")
print(json.dumps(manifest, indent=2))
PY

echo "==> Drill passed"
echo "evidence: $WORKDIR"
