#!/usr/bin/env python3
"""Verify backup artifacts and optionally check a Docker daemon without writing to it."""

import argparse
import hashlib
import json
import subprocess
import tarfile
from datetime import datetime
from pathlib import Path, PurePosixPath


def read_manifest(path):
    with path.open(encoding="utf-8") as stream:
        return json.load(stream)


def check_file(path, expected_hash, expected_bytes=None):
    size = path.stat().st_size
    if not size or (expected_bytes is not None and size != expected_bytes):
        raise ValueError(f"{path.name}: unexpected size")
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    if digest.hexdigest() != expected_hash.lower():
        raise ValueError(f"{path.name}: SHA-256 mismatch")
    return size


def check_tar(path):
    with tarfile.open(path, "r:gz") as archive:
        entries = 0
        for entry in archive:
            name = PurePosixPath(entry.name)
            if name.is_absolute() or ".." in name.parts or not (entry.isfile() or entry.isdir()):
                raise ValueError(f"{path.name}: archive contains an unsafe member")
            entries += 1
        if not entries:
            raise ValueError(f"{path.name}: empty archive")
        return entries


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--postgres", type=Path, required=True)
    parser.add_argument("--postgres-manifest", type=Path, required=True)
    parser.add_argument("--opensearch", type=Path, required=True)
    parser.add_argument("--opensearch-manifest", type=Path, required=True)
    parser.add_argument("--objects", type=Path, required=True)
    parser.add_argument("--objects-sha256", required=True, help="expected hash from the backup record")
    parser.add_argument("--objects-created-at", required=True, help="capture time in ISO 8601 UTC")
    parser.add_argument("--docker-context", help="explicit isolated target context for a read-only readiness check")
    args = parser.parse_args()

    try:
        postgres = read_manifest(args.postgres_manifest)
        opensearch = read_manifest(args.opensearch_manifest)
        if args.postgres.name != postgres["backup"] or args.opensearch.name != opensearch["archive"]:
            raise ValueError("artifact names differ from their manifests")
        postgres_bytes = check_file(args.postgres, postgres["sha256"], postgres["bytes"])
        with args.postgres.open("rb") as dump:
            if dump.read(5) != b"PGDMP":
                raise ValueError("PostgreSQL backup is not a custom-format pg_dump")
        search_bytes = check_file(args.opensearch, opensearch["archive_sha256"], opensearch["archive_bytes"])
        object_bytes = check_file(args.objects, args.objects_sha256)
        search_members = check_tar(args.opensearch)
        object_members = check_tar(args.objects)
        times = [datetime.fromisoformat(value.replace("Z", "+00:00")) for value in (
            postgres["created_at"], opensearch["created_at"], args.objects_created_at,
        )]
        if any(value.utcoffset() is None for value in times):
            raise ValueError("all timestamps must include a timezone")
    except (OSError, ValueError, KeyError, tarfile.TarError) as error:
        parser.exit(1, f"Artifact check failed: {error}\n")

    spread = int((max(times) - min(times)).total_seconds())
    print(f"PostgreSQL checksum and format OK ({postgres_bytes} bytes)")
    print(f"OpenSearch checksum and archive listing OK ({search_bytes} bytes, {search_members} entries)")
    print(f"Object store checksum and archive listing OK ({object_bytes} bytes, {object_members} entries)")
    print(f"Capture timestamp spread: {spread} seconds. Cross-service consistency still requires verification.", flush=True)

    if args.docker_context:
        try:
            result = subprocess.run(
                ["docker", "--context", args.docker_context, "info", "--format", "{{.ServerVersion}}"],
                capture_output=True, text=True, check=True, timeout=10,
            )
        except subprocess.CalledProcessError as error:
            parser.exit(2, f"Docker readiness blocked: {error.stderr.strip()}\n")
        except (OSError, subprocess.TimeoutExpired) as error:
            parser.exit(2, f"Docker readiness blocked: {error}\n")
        print(f"Docker daemon reachable ({result.stdout.strip()}). Verify isolation before restoring.")


if __name__ == "__main__":
    main()
