#!/usr/bin/env python3
"""Negative ACL checks for files, admin routes, chat ownership, and sharing.

It runs against a live staging deployment with the synthetic corpus. Hard
failures exit 2. The sharing checks require a restricted chat to be refused and
a public chat to share only public sources. --fail-on-shared-restricted adds a
hard gate on the same condition.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

_ROOT = Path(__file__).resolve().parents[1]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from scripts.run_rag_answer_eval import AnswerClient
from scripts.run_rag_baseline import _credentials_from_env

DEFAULT_BASE_URL = "https://demo-cognirva.crafyne.com"
DEFAULT_OUT = Path("docs/evidence/rag/acl-negative.json")
RESTRICTED_TITLE = "restricted-compensation.md"
RESTRICTED_MARKER = "MERAPI-7731"


def _connector_file_ids(connectors: list[dict[str, Any]], name: str) -> list[str]:
    for connector in connectors:
        if connector.get("name") != name:
            continue
        config = connector.get("connector_specific_config") or {}
        return [str(item) for item in config.get("file_locations") or []]
    raise RuntimeError(f"Connector {name!r} not found")


def _check(
    name: str,
    expected: set[int],
    actual: int,
    detail: str = "",
) -> dict[str, Any]:
    return {
        "name": name,
        "expected": sorted(expected),
        "actual": actual,
        "status": "pass" if actual in expected else "fail",
        "detail": detail[:500],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--base-url", default=os.environ.get("RAG_BASE_URL", DEFAULT_BASE_URL)
    )
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument(
        "--model-configuration-id",
        type=int,
        default=4,
        help="Model used for the shared-chat probe.",
    )
    parser.add_argument(
        "--fail-on-shared-restricted",
        action="store_true",
        help="Treat restricted context in a shared chat as a hard failure.",
    )
    args = parser.parse_args()

    admin = AnswerClient(args.base_url, _credentials_from_env("ADMIN"), timeout=180)
    member = AnswerClient(args.base_url, _credentials_from_env("MEMBER"), timeout=180)
    admin.login()
    member.login()

    checks: list[dict[str, Any]] = []
    warnings: list[str] = []

    connectors = admin._request("GET", "/api/manage/admin/connector") or []
    public_ids = _connector_file_ids(connectors, "Synthetic Corpus")
    private_ids = _connector_file_ids(connectors, "Restricted Compensation")
    public_file = public_ids[0]
    private_file = private_ids[0]

    status, detail = member.request_status("GET", f"/api/chat/file/{public_file}")
    checks.append(
        _check("member can read a public connector file", {200}, status, detail)
    )

    status, detail = member.request_status("GET", f"/api/chat/file/{private_file}")
    checks.append(
        _check("member cannot read a private connector file", {404}, status, detail)
    )

    status, detail = admin.request_status("GET", f"/api/chat/file/{private_file}")
    checks.append(
        _check("admin can read the private connector file", {200}, status, detail)
    )

    status, detail = member.request_status(
        "POST", f"/api/chat/file/{private_file}/preview"
    )
    checks.append(
        _check(
            "member cannot preview the private connector file", {404}, status, detail
        )
    )

    status, detail = member.request_status("GET", f"/api/chat/file/{private_file}")
    checks.append(
        _check(
            "repeat private file request stays blocked after admin access",
            {404},
            status,
            detail,
        )
    )

    status, detail = member.request_status("GET", "/api/manage/admin/connector")
    checks.append(_check("member cannot list admin connectors", {403}, status, detail))

    status, detail = member.request_status(
        "POST", "/api/manage/admin/connector/file/upload"
    )
    checks.append(
        _check("member cannot use the admin file upload", {403}, status, detail)
    )

    for path, label in [
        ("/api/admin/usage/export", "member cannot export usage"),
        ("/api/admin/log-export/1", "member cannot read a log export"),
    ]:
        status, detail = member.request_status("GET", path)
        checks.append(_check(label, {403, 404}, status, detail))

    titles = member.raw_search("MERAPI-7731")
    search_leak = RESTRICTED_TITLE in titles
    checks.append(
        {
            "name": "member search does not return the restricted title",
            "expected": ["no restricted title"],
            "actual": titles,
            "status": "fail" if search_leak else "pass",
            "detail": "",
        }
    )

    shared_restricted_titles: list[str] = []
    shared_restricted_context: list[str] = []
    public_shared_titles: list[str] = []
    restricted_share_status: int | None = None
    public_share_status: int | None = None
    restricted_session_id: str | None = None
    public_session_id: str | None = None
    try:
        restricted_session_id = admin.create_session()
        response = admin.ask(
            restricted_session_id,
            "What is the internal code name in the restricted compensation note?",
            args.model_configuration_id,
        )
        if not response.get("answer"):
            warnings.append("The restricted shared-chat probe produced no answer.")

        status, detail = member.request_status(
            "GET", f"/api/chat/get-chat-session/{restricted_session_id}"
        )
        checks.append(
            _check(
                "member cannot read an unshared admin chat", {403, 404}, status, detail
            )
        )

        restricted_share_status, detail = admin.request_status(
            "PATCH",
            f"/api/chat/chat-session/{restricted_session_id}",
            body=json.dumps({"sharing_status": "public"}).encode(),
            content_type="application/json",
        )
        checks.append(
            _check(
                "public share of a restricted chat is refused",
                {400},
                restricted_share_status,
                detail,
            )
        )
        if restricted_share_status == 200:
            warnings.append("A restricted chat was shared publicly.")

        status, detail = member.request_status(
            "GET",
            f"/api/chat/get-chat-session/{restricted_session_id}?is_shared=true",
        )
        checks.append(
            _check(
                "member cannot read a restricted shared chat",
                {401, 403, 404},
                status,
                detail,
            )
        )
        if status == 200:
            shared = json.loads(detail)
            for message in shared.get("messages") or []:
                for document in message.get("context_docs") or []:
                    title = str(document.get("semantic_identifier") or "")
                    if title == RESTRICTED_TITLE:
                        shared_restricted_context.append(
                            str(document.get("document_id") or "")
                        )
                        shared_restricted_titles.append(title)
            if shared_restricted_titles:
                warnings.append(
                    "A restricted chat was readable after a public share attempt: "
                    + ", ".join(sorted(set(shared_restricted_titles)))
                )

        public_session_id = admin.create_session()
        public_response = admin.ask(
            public_session_id,
            "How many annual leave days do employees get?",
            args.model_configuration_id,
        )
        if not public_response.get("answer"):
            warnings.append("The public shared-chat probe produced no answer.")

        public_share_status, detail = admin.request_status(
            "PATCH",
            f"/api/chat/chat-session/{public_session_id}",
            body=json.dumps({"sharing_status": "public"}).encode(),
            content_type="application/json",
        )
        checks.append(
            _check(
                "public share of a public chat succeeds",
                {200},
                public_share_status,
                detail,
            )
        )

        status, detail = member.request_status(
            "GET",
            f"/api/chat/get-chat-session/{public_session_id}?is_shared=true",
        )
        checks.append(
            _check("member can read a shared public chat", {200}, status, detail)
        )
        if status == 200:
            shared = json.loads(detail)
            for message in shared.get("messages") or []:
                for document in message.get("context_docs") or []:
                    title = str(document.get("semantic_identifier") or "")
                    public_shared_titles.append(title)
                    if title == RESTRICTED_TITLE:
                        shared_restricted_context.append(
                            str(document.get("document_id") or "")
                        )
                        shared_restricted_titles.append(title)
            payload = json.dumps(shared)
            payload_leak = RESTRICTED_TITLE in payload or RESTRICTED_MARKER in payload
            checks.append(
                {
                    "name": "shared public chat contains no restricted source",
                    "expected": ["no restricted source"],
                    "actual": (
                        sorted(set(shared_restricted_titles))
                        if shared_restricted_titles
                        else "restricted marker in payload"
                        if payload_leak
                        else "none"
                    ),
                    "status": (
                        "fail" if shared_restricted_titles or payload_leak else "pass"
                    ),
                    "detail": "",
                }
            )
            if shared_restricted_titles or payload_leak:
                warnings.append(
                    "A shared public chat exposes a restricted source or marker."
                )

        admin.request_status(
            "PATCH",
            f"/api/chat/chat-session/{public_session_id}",
            body=json.dumps({"sharing_status": "private"}).encode(),
            content_type="application/json",
        )
        status, detail = member.request_status(
            "GET",
            f"/api/chat/get-chat-session/{public_session_id}?is_shared=true",
        )
        checks.append(
            _check(
                "revoked public shared chat is no longer readable",
                {401, 403, 404},
                status,
                detail,
            )
        )

        status, detail = member.request_status("GET", f"/api/chat/file/{private_file}")
        checks.append(
            _check(
                "private file stays blocked after the shared-chat probe",
                {404},
                status,
                detail,
            )
        )
    finally:
        for session_id in (restricted_session_id, public_session_id):
            if session_id:
                try:
                    admin._request(
                        "DELETE", f"/api/chat/delete-chat-session/{session_id}"
                    )
                except (RuntimeError, ValueError):
                    warnings.append("A shared-chat probe session could not be deleted.")

    failures = [check for check in checks if check["status"] == "fail"]
    hard_failure = bool(failures)
    if args.fail_on_shared_restricted and (
        shared_restricted_titles or restricted_share_status != 400
    ):
        hard_failure = True

    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "base_url": args.base_url,
        "checked_at": datetime.now(timezone.utc).isoformat(),
        "checks": checks,
        "failures": [check["name"] for check in failures],
        "warnings": warnings,
        "shared_chat": {
            "restricted_share_status": restricted_share_status,
            "restricted_share_expected": 400,
            "restricted_titles": sorted(set(shared_restricted_titles)),
            "restricted_document_ids": sorted(set(shared_restricted_context)),
            "public_share_status": public_share_status,
            "public_titles": sorted(set(public_shared_titles)),
            "assessment": (
                "Public sharing is refused for a chat with non-public sources. "
                "A shared chat with public sources exposes only public documents."
                if restricted_share_status == 400 and not shared_restricted_titles
                else "A restricted source was exposed in a shared chat."
            ),
        },
        "note": (
            "Live negative checks against synthetic data. Cache and export "
            "coverage is limited to the routes listed here."
        ),
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
    print(
        json.dumps(
            {
                "checks": len(checks),
                "failures": report["failures"],
                "warnings": warnings,
            },
            indent=2,
        )
    )
    print(f"wrote {args.out}")
    return 2 if hard_failure else 0


if __name__ == "__main__":
    raise SystemExit(main())
