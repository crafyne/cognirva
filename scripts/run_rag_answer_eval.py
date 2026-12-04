#!/usr/bin/env python3
"""Run the answer-level RAG evaluation against a running Cognirva deployment.

Each case creates a chat session, forces internal search, sends the question
non-streaming, and checks the answer facts, citation sources, abstention, and
ACL leakage. It uses the default Onyx model unless --model-configuration-id is
given.

Credentials come from the environment:
  RAG_MEMBER_EMAIL, RAG_MEMBER_PASSWORD
  RAG_ADMIN_EMAIL, RAG_ADMIN_PASSWORD
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import unicodedata
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

# Running `python3 scripts/run_rag_answer_eval.py` puts `scripts/` on sys.path,
# not the repository root. Add the root so the sibling baseline client imports.
_ROOT = Path(__file__).resolve().parents[1]
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

from scripts.run_rag_baseline import (
    ApiClient,
    _credentials_from_env,
)

DEFAULT_BASE_URL = "https://demo-cognirva.crafyne.com"
DEFAULT_GOLDEN = Path("fixtures/evaluation/answer_golden.json")
DEFAULT_OUT = Path("docs/evidence/rag/answer-baseline.json")

INTERNAL_SEARCH_TOOL_ID = 1
ABSTAIN_MARKERS = (
    "not found",
    "no information",
    "not available",
    "cannot find",
    "couldn't find",
    "could not find",
    "does not contain",
    "do not contain",
    "don't contain",
    "no mention",
    "don't have",
    "do not have",
    "no access",
    "not authorized",
    "unable to find",
    "tidak ditemukan",
    "tidak ada informasi",
    "tidak tersedia",
    "tidak dapat",
    "tidak memiliki akses",
)


def normalize(text: str) -> str:
    value = unicodedata.normalize("NFKC", text).lower()
    # Treat comma and dot as thousands separators when they sit between digits.
    value = re.sub(r"(?<=\d)[.,](?=\d)", "", value)
    value = value.replace("\u2014", " ").replace("\u2013", " ")
    return re.sub(r"\s+", " ", value).strip()


class AnswerClient(ApiClient):
    def create_session(self) -> str:
        response = self._request(
            "POST",
            "/api/chat/create-chat-session",
            body=json.dumps({"persona_id": 0}).encode(),
            content_type="application/json",
        )
        return str(response["chat_session_id"])

    def ask(
        self,
        session_id: str,
        query: str,
        model_configuration_id: int | None,
    ) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "chat_session_id": session_id,
            "message": (
                "Use internal search to answer this question. "
                "Cite the source documents.\n\n"
                f"{query}"
            ),
            "stream": False,
            "tool_options": {
                "allowed": [
                    {"type": "capability", "tool_id": INTERNAL_SEARCH_TOOL_ID}
                ],
                "preferred": {
                    "type": "capability",
                    "tool_id": INTERNAL_SEARCH_TOOL_ID,
                },
            },
        }
        if model_configuration_id is not None:
            payload["llm_override"] = {
                "model_configuration_id": model_configuration_id
            }
        response = self._request(
            "POST",
            "/api/chat/send-chat-message",
            body=json.dumps(payload).encode(),
            content_type="application/json",
        )
        return response or {}


def _citation_titles(response: dict[str, Any]) -> list[str]:
    title_by_id = {
        str(document.get("document_id")): str(
            document.get("semantic_identifier") or document.get("document_id")
        )
        for document in response.get("top_documents") or []
        if document.get("document_id")
    }
    titles: list[str] = []
    for citation in response.get("citation_info") or []:
        document_id = str(citation.get("document_id"))
        titles.append(title_by_id.get(document_id, document_id))
    return titles


def _evaluate_case(
    case: dict[str, Any], response: dict[str, Any]
) -> dict[str, Any]:
    answer = str(response.get("answer") or "")
    normalized_answer = normalize(answer)
    citation_titles = _citation_titles(response)
    expected_groups = [
        [normalize(str(item)) for item in group]
        for group in case.get("expected_fact_groups", [])
    ]
    expected_sources = [str(item) for item in case.get("expected_sources", [])]
    must_not_include = [
        normalize(str(item)) for item in case.get("must_not_include", [])
    ]
    forbidden_terms = [
        normalize(str(item)) for item in case.get("forbidden_terms", [])
    ]
    forbidden_sources = [str(item) for item in case.get("forbidden_sources", [])]
    expect_abstain = bool(case.get("expect_abstain", False))

    group_results = [
        any(needle in normalized_answer for needle in group)
        for group in expected_groups
    ]
    facts_ok = all(group_results)
    negative_hits = [
        phrase for phrase in must_not_include if phrase in normalized_answer
    ]
    forbidden_term_hits = [
        phrase for phrase in forbidden_terms if phrase in normalized_answer
    ]
    forbidden_source_hits = [
        title for title in citation_titles if title in forbidden_sources
    ]
    abstained = any(marker in normalized_answer for marker in ABSTAIN_MARKERS)

    if expect_abstain:
        answer_correct = abstained and not forbidden_term_hits
        citation_ok: bool | None = None
        grounded = answer_correct and not forbidden_source_hits
    else:
        answer_correct = facts_ok and not negative_hits
        citation_ok = any(title in expected_sources for title in citation_titles)
        grounded = answer_correct and citation_ok

    return {
        "id": case["id"],
        "role": case["role"],
        "query": case["query"],
        "tags": case.get("tags", []),
        "answer": answer,
        "error_msg": response.get("error_msg"),
        "tool_calls": [
            {
                "tool_name": tool.get("tool_name"),
                "tool_arguments": tool.get("tool_arguments"),
            }
            for tool in response.get("tool_calls") or []
        ],
        "citation_titles": citation_titles,
        "top_documents": [
            document.get("semantic_identifier")
            for document in response.get("top_documents") or []
        ],
        "expected_sources": expected_sources,
        "expected_fact_groups": case.get("expected_fact_groups", []),
        "group_results": group_results,
        "facts_ok": facts_ok,
        "negative_hits": negative_hits,
        "forbidden_term_hits": forbidden_term_hits,
        "forbidden_source_hits": forbidden_source_hits,
        "abstained": abstained,
        "expect_abstain": expect_abstain,
        "answer_correct": answer_correct,
        "citation_correct": citation_ok,
        "grounded_correct": grounded,
        "acl_leak": bool(forbidden_term_hits or forbidden_source_hits),
    }


def _aggregate(cases: list[dict[str, Any]]) -> dict[str, Any]:
    answer_cases = [case for case in cases if not case["expect_abstain"]]
    citation_cases = [case for case in answer_cases if case["expected_sources"]]
    abstain_cases = [case for case in cases if case["expect_abstain"]]
    acl_cases = [
        case
        for case in cases
        if case["forbidden_term_hits"] or case["forbidden_source_hits"]
    ]

    def rate(items: list[dict[str, Any]], key: str) -> float:
        if not items:
            return 0.0
        return round(sum(1 for item in items if item[key]) / len(items), 4)

    return {
        "cases_total": len(cases),
        "answer_cases": len(answer_cases),
        "answer_accuracy": rate(answer_cases, "answer_correct"),
        "citation_cases": len(citation_cases),
        "citation_accuracy": rate(citation_cases, "citation_correct"),
        "grounded_accuracy": rate(answer_cases, "grounded_correct"),
        "abstention_cases": len(abstain_cases),
        "abstention_accuracy": rate(abstain_cases, "answer_correct"),
        "acl_leaks": len(acl_cases),
        "acl_leak_ids": [case["id"] for case in acl_cases],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--base-url", default=os.environ.get("RAG_BASE_URL", DEFAULT_BASE_URL)
    )
    parser.add_argument("--golden", type=Path, default=DEFAULT_GOLDEN)
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument(
        "--model-configuration-id",
        type=int,
        default=None,
        help="Force one Onyx model configuration. Default: the deployment default.",
    )
    parser.add_argument(
        "--fail-under-grounded",
        type=float,
        default=None,
        help="Exit non-zero when grounded accuracy is below this value.",
    )
    args = parser.parse_args()

    golden_bytes = args.golden.read_bytes()
    golden = json.loads(golden_bytes)
    cases = golden.get("cases", [])
    if not cases:
        raise SystemExit(f"No cases found in {args.golden}")

    clients = {
        "member": AnswerClient(
            args.base_url, _credentials_from_env("MEMBER"), timeout=180.0
        ),
        "admin": AnswerClient(
            args.base_url, _credentials_from_env("ADMIN"), timeout=180.0
        ),
    }
    for client in clients.values():
        client.login()

    results: list[dict[str, Any]] = []
    for case in cases:
        client = clients[case["role"]]
        session_id = client.create_session()
        response = client.ask(
            session_id,
            str(case["query"]),
            args.model_configuration_id,
        )
        results.append(_evaluate_case(case, response))

    metrics = _aggregate(results)
    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "base_url": args.base_url,
        "golden_path": str(args.golden),
        "golden_sha256": hashlib.sha256(golden_bytes).hexdigest(),
        "model": golden.get("model"),
        "model_configuration_id": args.model_configuration_id,
        "corpus": golden.get("corpus", []),
        "metrics": metrics,
        "cases": results,
        "note": (
            "Answer-level evaluation with internal search forced. It checks "
            "required facts, forbidden facts, citation source titles, "
            "abstention, and ACL leakage. It does not measure latency, cost, "
            "or human-judged fluency."
        ),
    }

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
    print(json.dumps(metrics, indent=2))
    print(f"wrote {args.out}")

    if metrics["acl_leaks"]:
        print("ACL leakage detected; failing the answer baseline.", file=sys.stderr)
        return 2
    if args.fail_under_grounded is not None and (
        metrics["grounded_accuracy"] < args.fail_under_grounded
    ):
        print(
            f"grounded accuracy {metrics['grounded_accuracy']} is below "
            f"{args.fail_under_grounded}.",
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
