#!/usr/bin/env bash
# Restore a pg_dump backup into a throwaway database and compare row counts.
# Usage: deploy/staging/restore-postgres-drill.sh <backup.dump>
set -euo pipefail

DUMP="${1:?usage: restore-postgres-drill.sh <backup.dump>}"
CONTAINER="${POSTGRES_CONTAINER:-onyx-relational_db-1}"
TEMP_DB="cognirva_restore_$(date -u +%Y%m%d%H%M%S)"

cleanup() {
  docker exec "$CONTAINER" sh -c \
    "psql -U \"\$POSTGRES_USER\" -d postgres -v ON_ERROR_STOP=1 -c 'DROP DATABASE IF EXISTS \"$TEMP_DB\"'" \
    >/dev/null 2>&1 || true
}
trap cleanup EXIT

if [ ! -s "$DUMP" ]; then
  echo "error: $DUMP is missing or empty" >&2
  exit 1
fi

echo "Creating temporary database $TEMP_DB"
docker exec "$CONTAINER" sh -c \
  "psql -U \"\$POSTGRES_USER\" -d postgres -v ON_ERROR_STOP=1 -c 'CREATE DATABASE \"$TEMP_DB\"'"

echo "Restoring $DUMP"
docker exec -i "$CONTAINER" sh -c \
  'pg_restore -U "$POSTGRES_USER" -d "$0" --no-owner --no-privileges --exit-on-error' \
  "$TEMP_DB" < "$DUMP"

echo "Restored counts"
docker exec "$CONTAINER" sh -c \
  "psql -U \"\$POSTGRES_USER\" -d \"$TEMP_DB\" -At -F '|' -c \"
    select 'users', count(*) from \\\"user\\\"
    union all select 'connectors', count(*) from connector_credential_pair
    union all select 'documents', count(*) from document_by_connector_credential_pair
    union all select 'chat_sessions', count(*) from chat_session
    union all select 'chat_messages', count(*) from chat_message
    union all select 'alembic_version', count(*) from alembic_version
    order by 1;
  \""

echo "Restore drill passed; dropping $TEMP_DB"
