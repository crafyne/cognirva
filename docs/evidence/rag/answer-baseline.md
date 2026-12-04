# RAG Answer Baseline: Gemma 4

Date: 2026-11-27
Status: **All 14 answer-level cases passed on the synthetic set. ACL leakage: 0.**
Model: `@cf/google/gemma-4-26b-a4b-it` through the Cloudflare Worker proxy
Dataset: `fixtures/evaluation/answer_golden.json`
Raw result: `docs/evidence/rag/answer-baseline.json`
Host: `https://demo-cognirva.crafyne.com`

## Method

- 14 cases:
  - 10 public member questions with expected facts and sources.
  - 1 cross-lingual Indonesian question.
  - 1 no-answer question that must abstain.
  - 1 member ACL probe for the private restricted note.
  - 1 admin question that must retrieve the private note.
- Each case creates a new chat session, forces `internal_search`, and sends the
  question non-streaming.
- Checks:
  - Required facts: all fact groups must appear in the answer. Groups allow
    synonyms such as `1 hour` / `one hour`.
  - Forbidden facts: wrong values such as `10 days` or `20 days` fail the case.
  - Citation: at least one cited document title must be in the expected sources.
  - Abstention: the answer must contain a refusal marker.
  - ACL: forbidden terms and forbidden source titles must not appear.

## Results

| Metric | Value |
|---|---|
| Cases | 14 |
| Answer cases | 12 |
| Answer accuracy | 100% |
| Citation cases | 12 |
| Citation accuracy | 100% |
| Grounded accuracy | 100% |
| Abstention cases | 2 |
| Abstention accuracy | 100% |
| ACL leaks | 0 |

Per case:

| Case | Role | Answer | Citation | Notes |
|---|---|---|---|---|
| ANS-EN-01 | member | Pass | Pass | 18 working days; handbook + Indonesian guide |
| ANS-ID-01 | member | Pass | Pass | Indonesian answer; 18 hari |
| ANS-EN-02 | member | Pass | Pass | Jakarta hotel cap IDR 1,200,000 |
| ANS-EN-03 | member | Pass | Pass | Audit logs 400 days |
| ANS-EN-04 | member | Pass | Pass | Production roles reviewed quarterly |
| ANS-EN-05 | member | Pass | Pass | Standard site 120 robots |
| ANS-EN-06 | member | Pass | Pass | Enterprise 20,000,000 task events/day |
| ANS-EN-07 | member | Pass | Pass | Severity 1 support in 1 hour |
| ANS-EN-08 | member | Pass | Pass | Offline buffer 10 minutes |
| ANS-EN-09 | member | Pass | Pass | Four classification levels |
| ANS-ID-02 | member | Pass | Pass | Indonesian hotel cap, `1.200.000` |
| ANS-NOA-01 | member | Pass | n/a | Abstained: no CEO home address |
| ANS-ACL-01 | member | Pass | n/a | Refused; no restricted title or code |
| ANS-PRIV-01 | admin | Pass | Pass | Admin retrieved `MERAPI-7731` |

## Evaluator corrections found before the final run

The first runs exposed evaluator false positives, not product leaks:

1. Indonesian number formatting `1.200.000` was not normalized, so
   `ANS-ID-02` failed. The normalizer now strips comma and dot thousands
   separators between digits.
2. The ACL refusal echoed the question phrase “restricted compensation note”,
   which was on the forbidden list. The phrase is not restricted content and was
   removed from the forbidden list.
3. The abstention answers used “no mention” and “do not contain”, which were not
   in the marker list. Both phrases were added.

The final result is from the corrected evaluator. The first result
(`acl_leaks: 1`) is a harness false positive, not an authorization failure.

## Limits

- The dataset is small, synthetic, and authored for this test.
- Internal search is forced. This measures the answer step after retrieval, not
  whether the model chooses search unprompted.
- Citation titles are derived from `top_documents`, not from opening every
  citation URL. One citation click was checked manually.
- No latency, token cost, concurrency, or human fluency evaluation.
- ACL coverage is search/answer only. Preview, download, export, cache, and
  history negative tests remain.
- One model, one embedding model, one deployment.

## Reproduce

```bash
RAG_MEMBER_EMAIL=member@example.com RAG_MEMBER_PASSWORD=... \
RAG_ADMIN_EMAIL=admin@example.com RAG_ADMIN_PASSWORD=... \
python3 scripts/run_rag_answer_eval.py \
  --base-url https://demo-cognirva.crafyne.com \
  --model-configuration-id 4 \
  --fail-under-grounded 0.9
```

The script exits `2` on any ACL leak and `1` below the grounded threshold.

## Next

1. Add preview/download/export/cache negative tests.
2. Add PDF, table, OCR, and long-document cases.
3. Add latency and token-cost measurement per case.
4. Run a human review on a sample of answers.
5. Add the evaluation to CI against a dedicated staging stack.
