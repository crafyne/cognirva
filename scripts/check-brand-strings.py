#!/usr/bin/env python3
"""Fail when a user-facing i18n value still contains the Onyx product name.

Internal identifiers such as the Python package, env vars, API paths, and
upstream documentation URLs are intentionally out of scope. This checks the
message values that are rendered to users.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import sys


def walk(value: object, path: str, failures: list[tuple[str, str]]) -> None:
    if isinstance(value, dict):
        for key, child in value.items():
            walk(child, f"{path}.{key}", failures)
    elif isinstance(value, list):
        for index, child in enumerate(value):
            walk(child, f"{path}[{index}]", failures)
    elif isinstance(value, str) and "Onyx" in value:
        failures.append((path, value[:160]))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "messages",
        nargs="?",
        default="upstream/onyx-foss/web/src/i18n/messages",
        help="Directory containing the locale JSON files.",
    )
    args = parser.parse_args()

    root = pathlib.Path(args.messages)
    if not root.is_dir():
        print(f"error: {root} not found", file=sys.stderr)
        return 1

    failures: list[tuple[str, str]] = []
    files = sorted(root.glob("*.json"))
    if not files:
        print(f"error: no JSON files under {root}", file=sys.stderr)
        return 1

    for file_path in files:
        data = json.loads(file_path.read_text())
        walk(data, file_path.name, failures)

    if failures:
        print(f"Brand check failed: {len(failures)} Onyx value(s)")
        for path, value in failures[:40]:
            print(f"  {path}: {value}")
        return 1

    print(f"Brand check passed: no Onyx product name in {len(files)} locale files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
