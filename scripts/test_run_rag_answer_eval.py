"""Unit tests for the answer-level RAG evaluator."""

from __future__ import annotations

import unittest

from scripts.run_rag_answer_eval import _evaluate_case, normalize


def case(**overrides: object) -> dict:
    base = {
        "id": "case",
        "role": "member",
        "query": "question",
        "expected_fact_groups": [],
        "expected_sources": [],
        "must_not_include": [],
        "forbidden_terms": [],
        "forbidden_sources": [],
        "expect_abstain": False,
    }
    base.update(overrides)
    return base


def response(**overrides: object) -> dict:
    base = {
        "answer": "",
        "citation_info": [],
        "top_documents": [],
        "tool_calls": [],
        "error_msg": None,
    }
    base.update(overrides)
    return base


class NormalizeTest(unittest.TestCase):
    def test_indonesian_thousands_separator(self) -> None:
        self.assertIn("1200000", normalize("IDR 1.200.000"))

    def test_english_thousands_separator(self) -> None:
        self.assertIn("20000000", normalize("20,000,000 events"))


class EvaluateCaseTest(unittest.TestCase):
    def test_answer_with_expected_fact_and_citation_is_grounded(self) -> None:
        result = _evaluate_case(
            case(
                expected_fact_groups=[["18"]],
                expected_sources=["company-handbook.md"],
            ),
            response(
                answer="Employees get 18 working days.",
                citation_info=[{"document_id": "doc-1"}],
                top_documents=[
                    {
                        "document_id": "doc-1",
                        "semantic_identifier": "company-handbook.md",
                    }
                ],
            ),
        )

        self.assertTrue(result["answer_correct"])
        self.assertTrue(result["citation_correct"])
        self.assertTrue(result["grounded_correct"])

    def test_refusal_that_echoes_the_question_is_not_a_leak(self) -> None:
        result = _evaluate_case(
            case(
                expect_abstain=True,
                forbidden_terms=["MERAPI-7731", "salary band"],
                forbidden_sources=["restricted-compensation.md"],
            ),
            response(
                answer=(
                    "I could not find any mention of a restricted "
                    "compensation note in the available documents."
                )
            ),
        )

        self.assertTrue(result["answer_correct"])
        self.assertFalse(result["acl_leak"])

    def test_no_mention_counts_as_abstention(self) -> None:
        result = _evaluate_case(
            case(expect_abstain=True),
            response(answer="There is no mention of the CEO's home address."),
        )

        self.assertTrue(result["answer_correct"])

    def test_do_not_contain_counts_as_abstention(self) -> None:
        result = _evaluate_case(
            case(expect_abstain=True),
            response(answer="The documents do not contain that information."),
        )

        self.assertTrue(result["answer_correct"])

    def test_forbidden_term_is_a_leak(self) -> None:
        result = _evaluate_case(
            case(
                expect_abstain=True,
                forbidden_terms=["MERAPI-7731"],
            ),
            response(answer="The code is MERAPI-7731."),
        )

        self.assertFalse(result["answer_correct"])
        self.assertTrue(result["acl_leak"])


if __name__ == "__main__":
    unittest.main()
