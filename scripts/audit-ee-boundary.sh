#!/usr/bin/env bash
# Reproducible Enterprise boundary audit for the pinned Onyx FOSS tree.
# Usage: scripts/audit-ee-boundary.sh [path-to-upstream] > report.txt
set -euo pipefail

ROOT="${1:-upstream/onyx-foss}"

if [ ! -d "$ROOT" ]; then
  echo "error: $ROOT not found" >&2
  exit 1
fi

cd "$ROOT"

echo "# Enterprise boundary audit"
echo "# repository: $(git config --get remote.origin.url 2>/dev/null || echo unknown)"
echo "# commit: $(git rev-parse HEAD 2>/dev/null || echo unknown)"
echo "# date: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo

echo "## Enterprise license files"
find . -path ./.git -prune -o -type f -iname 'LICENSE' -print | while read -r file; do
  if grep -qi "Enterprise License" "$file" 2>/dev/null; then
    echo "ENTERPRISE $file"
  else
    echo "other      $file"
  fi
done
echo

echo "## Enterprise directories"
find . -path ./.git -prune -o -type d \( -name ee -o -name enterprise \) -print | sort
echo

echo "## Enterprise file counts"
printf "web/src/ee: %s\n" "$(find web/src/ee -type f 2>/dev/null | wc -l | tr -d ' ' || true)"
printf "web/src/app/ee: %s\n" "$(find web/src/app/ee -type f 2>/dev/null | wc -l | tr -d ' ' || true)"
printf "backend/ee: %s\n" "$(find backend/ee -type f 2>/dev/null | wc -l | tr -d ' ' || true)"
printf "backend/tests importing ee.*: %s\n" "$(grep -rl 'from ee\.\|import ee\.' backend/tests --include='*.py' 2>/dev/null | wc -l | tr -d ' ' || true)"
echo

echo "## Core frontend imports of @/ee"
grep -rn "@/ee/" web/src --include='*.ts' --include='*.tsx' 2>/dev/null \
  | grep -v '^web/src/ee/' \
  | grep -v '^web/src/app/ee/' \
  | sort || true
echo

echo "## Non-test backend imports of ee.*"
grep -rn "from ee\.\|import ee\.\|backend\.ee" backend --include='*.py' 2>/dev/null \
  | grep -v '/tests/' \
  | sort || true
echo

echo "## Files in Enterprise directories"
find web/src/ee web/src/app/ee -type f 2>/dev/null | sort || true
