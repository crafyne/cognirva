# RAG Baseline: Retrieval Only

Date: 2026-11-27
Status: **First retrieval baseline complete. Answer groundedness and citation accuracy are not measured.**
Dataset: `fixtures/evaluation/golden.json`
Raw result: `docs/evidence/rag/baseline.json`
Run against: `https://demo-cognirva.crafyne.com`

## Method

- Five synthetic documents: handbook, security policy, product guide, Indonesian
  guide, and one private compensation note.
- 19 cases:
  - 15 public member questions, English and Indonesian.
  - 2 member ACL probes for the private `MERAPI-7731` document.
  - 2 admin questions that must retrieve the private document.
- The script logs in as member and admin, calls `POST /api/search/raw` with
  `context_chunks: 0`, and records only result titles.
- No LLM answer is generated. The default model provider is a placeholder; raw
  search only needs a model object, not a call.
- A case is a hit when any expected document appears in the top 10. ACL probes
  fail when a forbidden title appears.

## Results

| Metric | Value |
|---|---|
| Cases | 19 |
| Graded retrieval cases | 17 |
| Recall@1 | 94.12% |
| Recall@3 | 100% |
| Recall@10 | 100% |
| MRR | 0.9706 |
| ACL cases | 2 |
| ACL leaks | 0 |

One case was not first: `PUB-EN-12` (“Enterprise task events per day limit”)
returned `panduan-id.md` first and `product-guide.md` second. The expected
document was still in the top 3, so recall@3 stayed 100%.

## ACL result

Both member probes for `MERAPI-7731` returned no `restricted-compensation.md`
title or content. The admin probes returned it. This is one positive retrieval
check, not a complete authorization proof.

## Limits

- This is retrieval only. It does not test answer correctness, groundedness,
  abstention, citation accuracy, or citation-to-source mapping.
- The dataset is small and synthetic. It does not cover scanned PDFs, tables,
  OCR, long documents, or connector-specific behavior.
- The evaluation runs against one deployment and one embedding model.
- The `raw` route still constructs a default LLM object. The placeholder
  provider exists only to satisfy that dependency.
- No load, concurrency, or latency measurement.

## Reproduce

```bash
RAG_MEMBER_EMAIL=member@example.com RAG_MEMBER_PASSWORD=... \
RAG_ADMIN_EMAIL=admin@example.com RAG_ADMIN_PASSWORD=... \
python3 scripts/run_rag_baseline.py \
  --base-url https://demo-cognirva.crafyne.com \
  --out docs/evidence/rag/baseline.json
```

The script exits `2` on any forbidden-title leak. It can also gate on recall@10
with `--fail-under-recall10`.

## Next

1. Add answer-level cases: expected fact, expected citation, and abstention.
2. Run the same dataset with a real approved model and record groundedness and
   citation accuracy.
3. Add multilingual and cross-lingual cases with more source overlap.
4. Add PDF, table, and long-document fixtures.
5. Add negative authorization cases for preview, download, export, cache, and
   history, not only search.
