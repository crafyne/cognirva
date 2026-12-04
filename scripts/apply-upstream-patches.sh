#!/usr/bin/env bash
# Apply the Cognirva patch stack to a clean upstream checkout.
# Usage: scripts/apply-upstream-patches.sh [path-to-upstream]
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="${1:-$ROOT/upstream/onyx-foss}"

if ! git -C "$TARGET" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "error: $TARGET is not a git checkout" >&2
  exit 1
fi

shopt -s nullglob
patches=("$ROOT"/patches/0*.patch)
if [ "${#patches[@]}" -eq 0 ]; then
  echo "error: no patches found under $ROOT/patches" >&2
  exit 1
fi

for patch in "${patches[@]}"; do
  echo "Applying $(basename "$patch")"
  git -C "$TARGET" apply --whitespace=error "$patch"
done

echo "Applied ${#patches[@]} patches to $TARGET"
