#!/usr/bin/env bash
# Back up the staging PostgreSQL database with pg_dump.
# Usage: deploy/staging/backup-postgres.sh [output-directory]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OUT_DIR="${1:-$ROOT/backups}"
CONTAINER="${POSTGRES_CONTAINER:-onyx-relational_db-1}"

mkdir -p "$OUT_DIR"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
dump="$OUT_DIR/postgres-$stamp.dump"
manifest="$OUT_DIR/postgres-$stamp.manifest.json"

echo "Backing up $CONTAINER to $dump"
docker exec "$CONTAINER" sh -c \
  'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom' > "$dump"

size="$(wc -c < "$dump" | tr -d ' ')"
sha="$(shasum -a 256 "$dump" | awk '{print $1}')"
commit="$(git -C "$ROOT" rev-parse HEAD 2>/dev/null || echo unknown)"
postgres_image="$(docker inspect "$CONTAINER" --format '{{.Image}}' 2>/dev/null || echo unknown)"

counts="$(docker exec "$CONTAINER" sh -c \
  'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -At -c "
    select json_build_object(
      '"'"'users'"'"', (select count(*) from \"user\"),
      '"'"'connectors'"'"', (select count(*) from connector_credential_pair),
      '"'"'documents'"'"', (select count(*) from document_by_connector_credential_pair),
      '"'"'chat_sessions'"'"', (select count(*) from chat_session),
      '"'"'chat_messages'"'"', (select count(*) from chat_message)
    );
  "' 2>/dev/null || echo '{}')"

cat > "$manifest" <<JSON
{
  "created_at": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "backup": "$(basename "$dump")",
  "format": "pg_dump custom",
  "bytes": $size,
  "sha256": "$sha",
  "git_commit": "$commit",
  "postgres_image": "$postgres_image",
  "source_counts": $counts,
  "limits": "PostgreSQL only; OpenSearch and object-store data are not included."
}
JSON

echo "wrote $dump"
echo "wrote $manifest"
echo "sha256 $sha"
