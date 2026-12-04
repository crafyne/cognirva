#!/usr/bin/env python3
"""Run the retrieval-only RAG baseline against a running Cognirva deployment.

The script reads a golden JSON file, logs in as the member and admin users, calls
`/api/search/raw`, and writes per-case results plus aggregate metrics. It does not
call an LLM, so a placeholder model provider is enough for the raw search route.

Credentials come from the environment:
  RAG_MEMBER_EMAIL, RAG_MEMBER_PASSWORD
  RAG_ADMIN_EMAIL, RAG_ADMIN_PASSWORD

Example:
  RAG_MEMBER_EMAIL=member@example.com RAG_MEMBER_PASSWORD=... \
  RAG_ADMIN_EMAIL=admin@example.com RAG_ADMIN_PASSWORD=... \
  python3 scripts/run_rag_baseline.py --base-url https://demo-cognirva.crafyne.com
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timezone
from http.cookiejar import CookieJar
from pathlib import Path
from typing import Any

DEFAULT_BASE_URL = "https://demo-cognirva.crafyne.com"
DEFAULT_GOLDEN = Path("fixtures/evaluation/golden.json")
DEFAULT_OUT = Path("docs/evidence/rag/baseline.json")


@dataclass(frozen=True)
class Credentials:
    email: str
    password: str


class ApiClient:
    def __init__(
        self, base_url: str, credentials: Credentials, timeout: float = 60.0
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.credentials = credentials
        self.timeout = timeout
        self.opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(CookieJar())
        )

    def _request(
        self, method: str, path: str, *, body: bytes | None = None, content_type: str | None = None
    ) -> Any:
        headers = {
            "Accept": "application/json",
            "User-Agent": (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/131.0.0.0 Safari/537.36"
            ),
        }
        if content_type:
            headers["Content-Type"] = content_type
        request = urllib.request.Request(
            f"{self.base_url}{path}",
            data=body,
            headers=headers,
            method=method,
        )
        try:
            with self.opener.open(request, timeout=self.timeout) as response:
                raw = response.read()
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")[:500]
            raise RuntimeError(
                f"{method} {path} failed with HTTP {error.code}: {detail}"
            ) from error
        except urllib.error.URLError as error:
            raise RuntimeError(f"{method} {path} failed: {error.reason}") from error
        if not raw:
            return None
        return json.loads(raw)

    def login(self) -> None:
        body = urllib.parse.urlencode(
            {
                "username": self.credentials.email,
                "password": self.credentials.password,
            }
        ).encode()
        self._request(
            "POST",
            "/api/auth/login",
            body=body,
            content_type="application/x-www-form-urlencoded",
        )

    def raw_search(self, query: str) -> list[str]:
        body = json.dumps({"query": query, "context_chunks": 0}).encode()
        response = self._request(
            "POST",
            "/api/search/raw",
            body=body,
            content_type="application/json",
        )
        return [
            str(result.get("title"))
            for result in (response or {}).get("results", [])
            if result.get("title")
        ]

    def request_status(
        self,
        method: str,
        path: str,
        *,
        body: bytes | None = None,
        content_type: str | None = None,
    ) -> tuple[int, str]:
        """Return (status, body) without raising on 4xx/5xx."""
        headers = {
            "Accept": "application/json",
            "User-Agent": (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/131.0.0.0 Safari/537.36"
            ),
        }
        if content_type:
            headers["Content-Type"] = content_type
        request = urllib.request.Request(
            f"{self.base_url}{path}",
            data=body,
            headers=headers,
            method=method,
        )
        try:
            with self.opener.open(request, timeout=self.timeout) as response:
                return response.status, response.read().decode(
                    "utf-8", errors="replace"
                )
        except urllib.error.HTTPError as error:
            return error.code, error.read().decode("utf-8", errors="replace")
        except urllib.error.URLError as error:
            return 0, str(error.reason)


def _credentials_from_env(prefix: str) -> Credentials:
    email = os.environ.get(f"RAG_{prefix}_EMAIL", "").strip()
    password = os.environ.get(f"RAG_{prefix}_PASSWORD", "")
    if not email or not password:
        raise SystemExit(
            f"Set RAG_{prefix}_EMAIL and RAG_{prefix}_PASSWORD in the environment."
        )
    return Credentials(email=email, password=password)


def _evaluate_case(case: dict[str, Any], titles: list[str]) -> dict[str, Any]:
    expected = [str(item) for item in case.get("expected_any", [])]
    forbidden = [str(item) for item in case.get("forbidden", [])]
    rank = next(
        (index + 1 for index, title in enumerate(titles) if title in expected),
        None,
    )
    forbidden_hits = [title for title in titles if title in forbidden]
    return {
        "id": case["id"],
        "role": case["role"],
        "query": case["query"],
        "tags": case.get("tags", []),
        "expected_any": expected,
        "forbidden": forbidden,
        "results": titles,
        "rank": rank,
        "hit": rank is not None if expected else None,
        "reciprocal_rank": 1.0 / rank if rank else 0.0,
        "forbidden_hits": forbidden_hits,
    }


def _aggregate(per_case: list[dict[str, Any]]) -> dict[str, Any]:
    graded = [case for case in per_case if case["expected_any"]]
    acl_cases = [case for case in per_case if case["forbidden"]]
    leaks = [case for case in acl_cases if case["forbidden_hits"]]

    def recall_at(k: int) -> float:
        if not graded:
            return 0.0
        return sum(
            1 for case in graded if case["rank"] is not None and case["rank"] <= k
        ) / len(graded)

    return {
        "cases_total": len(per_case),
        "graded_cases": len(graded),
        "recall_at_1": round(recall_at(1), 4),
        "recall_at_3": round(recall_at(3), 4),
        "recall_at_10": round(recall_at(10), 4),
        "mrr": round(
            sum(case["reciprocal_rank"] for case in graded) / len(graded)
            if graded
            else 0.0,
            4,
        ),
        "acl_cases": len(acl_cases),
        "acl_leaks": len(leaks),
        "acl_leak_ids": [case["id"] for case in leaks],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default=os.environ.get("RAG_BASE_URL", DEFAULT_BASE_URL))
    parser.add_argument("--golden", type=Path, default=DEFAULT_GOLDEN)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument(
        "--fail-under-recall10",
        type=float,
        default=None,
        help="Exit non-zero when recall@10 is below this value.",
    )
    args = parser.parse_args()

    golden_bytes = args.golden.read_bytes()
    golden = json.loads(golden_bytes)
    cases = golden.get("cases", [])
    if not cases:
        raise SystemExit(f"No cases found in {args.golden}")

    clients = {
        "member": ApiClient(args.base_url, _credentials_from_env("MEMBER")),
        "admin": ApiClient(args.base_url, _credentials_from_env("ADMIN")),
    }
    for client in clients.values():
        client.login()

    per_case: list[dict[str, Any]] = []
    for case in cases:
        role = case["role"]
        client = clients[role]
        titles = client.raw_search(case["query"])
        per_case.append(_evaluate_case(case, titles))

    metrics = _aggregate(per_case)
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "base_url": args.base_url,
        "golden_path": str(args.golden),
        "golden_sha256": hashlib.sha256(golden_bytes).hexdigest(),
        "corpus": golden.get("corpus", []),
        "metrics": metrics,
        "cases": per_case,
        "note": (
            "Retrieval-only baseline. No LLM answer, no groundedness, no citation "
            "accuracy. The default model provider is a placeholder; raw search does "
            "not call it."
        ),
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")

    print(json.dumps(metrics, indent=2))
    print(f"wrote {args.out}")

    if metrics["acl_leaks"]:
        print("ACL leakage detected; failing the baseline.", file=sys.stderr)
        return 2
    if args.fail_under_recall10 is not None and (
        metrics["recall_at_10"] < args.fail_under_recall10
    ):
        print(
            f"recall@10 {metrics['recall_at_10']} is below "
            f"{args.fail_under_recall10}.",
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
