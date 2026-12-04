#!/usr/bin/env bash
# Push the Cognirva root repository to a GitHub remote and start hosted CI.
#
# Usage:
#   scripts/setup-github-ci.sh git@github.com:<owner>/<repo>.git
#   scripts/setup-github-ci.sh https://github.com/<owner>/<repo>.git
#
# The remote must be an empty private repository. The script pushes `main`
# and prints the Actions URL. It does not create the repository and does not
# store credentials.

set -euo pipefail

remote="${1:-}"
if [[ -z "$remote" ]]; then
  echo "usage: $0 <git-remote-url>" >&2
  exit 2
fi

cd "$(git rev-parse --show-toplevel)"

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$remote"
else
  git remote add origin "$remote"
fi

git push -u origin main

base="${remote%.git}"
echo
echo "Pushed main to $remote"
echo "Actions: $base/actions"
echo "Workflow: Cognirva CI"
