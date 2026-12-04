"""Unit tests for the retrieval baseline metric calculation."""

from __future__ import annotations

import unittest

from scripts.run_rag_baseline import _aggregate


def case(
    *,
    case_id: str,
    expected: list[str],
    rank: int | None,
    forbidden: list[str] | None = None,
    forbidden_hits: list[str] | None = None,
) -> dict:
    return {
        "id": case_id,
        "expected_any": expected,
        "rank": rank,
        "reciprocal_rank": 1.0 / rank if rank else 0.0,
        "forbidden": forbidden or [],
        "forbidden_hits": forbidden_hits or [],
    }


class AggregateTest(unittest.TestCase):
    def test_recall_and_mrr(self) -> None:
        metrics = _aggregate(
            [
                case(case_id="a", expected=["doc-a"], rank=1),
                case(case_id="b", expected=["doc-b"], rank=2),
                case(case_id="c", expected=["doc-c"], rank=None),
                case(case_id="d", expected=[], rank=None, forbidden=["hidden"]),
            ]
        )

        self.assertEqual(metrics["cases_total"], 4)
        self.assertEqual(metrics["graded_cases"], 3)
        self.assertAlmostEqual(metrics["recall_at_1"], round(1 / 3, 4))
        self.assertAlmostEqual(metrics["recall_at_3"], round(2 / 3, 4))
        self.assertAlmostEqual(metrics["mrr"], 0.5)
        self.assertEqual(metrics["acl_cases"], 1)
        self.assertEqual(metrics["acl_leaks"], 0)

    def test_acl_leak_is_counted(self) -> None:
        metrics = _aggregate(
            [
                case(
                    case_id="leak",
                    expected=[],
                    rank=None,
                    forbidden=["hidden"],
                    forbidden_hits=["hidden"],
                )
            ]
        )

        self.assertEqual(metrics["acl_leaks"], 1)
        self.assertEqual(metrics["acl_leak_ids"], ["leak"])


if __name__ == "__main__":
    unittest.main()
