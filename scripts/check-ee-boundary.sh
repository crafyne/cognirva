#!/usr/bin/env bash
# Fail when the patched upstream tree still contains the Enterprise boundary.
# Usage: scripts/check-ee-boundary.sh [path-to-upstream]
set -euo pipefail

TARGET="${1:-upstream/onyx-foss}"
if [ ! -d "$TARGET" ]; then
  echo "error: $TARGET not found" >&2
  exit 1
fi

cd "$TARGET"
fail=0

for dir in web/src/ee web/src/app/ee backend/ee; do
  if [ -d "$dir" ] && [ -n "$(find "$dir" -type f -print -quit)" ]; then
    echo "FAIL: $dir still contains files"
    find "$dir" -type f | sort | head -20
    fail=1
  fi
done

if find . -path ./.git -prune -o -type f -iname 'LICENSE' -exec grep -Il 'Enterprise License' {} + 2>/dev/null | grep -q .; then
  echo "FAIL: Enterprise License file present"
  find . -path ./.git -prune -o -type f -iname 'LICENSE' -exec grep -Il 'Enterprise License' {} + 2>/dev/null | sort
  fail=1
fi

if grep -rn '@/ee/' web/src --include='*.ts' --include='*.tsx' 2>/dev/null \
  | grep -v '^web/src/ee/' \
  | grep -v '^web/src/app/ee/' \
  | grep -q .; then
  echo "FAIL: core frontend still imports @/ee"
  grep -rn '@/ee/' web/src --include='*.ts' --include='*.tsx' 2>/dev/null \
    | grep -v '^web/src/ee/' \
    | grep -v '^web/src/app/ee/' \
    | sort | head -20
  fail=1
fi

if grep -rn 'from ee\.\|import ee\.' backend --include='*.py' 2>/dev/null \
  | grep -v '/tests/' \
  | grep -q .; then
  echo "FAIL: non-test backend still imports ee.*"
  grep -rn 'from ee\.\|import ee\.' backend --include='*.py' 2>/dev/null \
    | grep -v '/tests/' \
    | sort | head -20
  fail=1
fi

if [ "$fail" -ne 0 ]; then
  echo "EE boundary check failed"
  exit 1
fi

echo "EE boundary check passed: no Enterprise files, imports, or license files"
