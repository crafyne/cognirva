# RAG Evidence

| File | Contents |
|---|---|
| `baseline.json` | Raw retrieval results and aggregate metrics for 19 cases |
| `baseline.md` | Retrieval method, results, limits, and reproduction command |
| `answer-baseline.json` | Raw answer-level results for 14 Gemma 4 cases |
| `answer-baseline.md` | Answer, citation, abstention, and ACL results |
| `acl-negative.json` | Raw 18-check ACL negative run |
| `acl-negative.md` | File, admin route, chat ownership, export, sharing, and read-filter checks |

Datasets:

- `fixtures/evaluation/golden.json` — retrieval and ACL cases.
- `fixtures/evaluation/answer_golden.json` — answer-level cases.

Runners:

- `scripts/run_rag_baseline.py`
- `scripts/run_rag_answer_eval.py`
- `scripts/run_acl_negative_tests.py`

Host: `https://demo-cognirva.crafyne.com`
Model for the answer baseline: `@cf/google/gemma-4-26b-a4b-it`

The retrieval baseline does not measure answers. The answer baseline forces
internal search and measures facts, citations, abstention, and ACL leakage. The
ACL negative run covers file bytes, admin routes, chat ownership, sharing, and
the shared-view read filter. See each report for limits.
