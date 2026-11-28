# Design E — future scope and "if time allows"

From your design E review (2026-11-27). Ordered by value for time. Hours are Claude estimates.

| # | Item | Why | Est. | Status | Link |
|---|---|---|---|---|---|
| F1 | **Add a drug, real build**: formulary dataset or object, Add drug Action with RxNorm check, 5 pipelines read the list | Prototype already shows search, autocomplete and cost | 6–8 h | If time allows (your go) | [A038](../05-approaches/A038-add-a-drug.md) |
| F2 | **Timeline transform** `ontology_timeline` in Foundry (≈ 95 compute-s per FAERS load) + app wiring | Prototype runs on local data | 3–4 h | If time allows | [A040](../05-approaches/A040-timeline-and-report-rates.md) |
| F3 | **AI reader skip-when-unchanged** (abort when all sections are cached) | ≈ 200 compute-s saved per run | 1–2 h | If time allows | [A041](../05-approaches/A041-ai-reader-cost-and-rate-unit.md) |
| F4 | **Model swap** chooser: officer picks a model, sees estimated cost, gold-set score decides | You: "which model is cheaper" | 4–6 h + gold-set run | Future scope | A041 |
| F5 | Prompt-text hash in the AI cache key | Editing the prompt without bumping the version reuses old answers | 0.5 h | If time allows | A041 |
| F6 | Parallel model calls in the AI reader | Fresh run ≈ 85% waiting | 1–2 h | Future scope | A041 |
| F7 | Top sender per month in the timeline | Explains report waves (DQ45) by rule, not by hand note | 1 h | If time allows | A040 |
| F8 | Open / decided trend over 4–8 weeks | Needs real case history | — | Waits on case use | A037 |
| F9 | Team owner and workload view | Manager test ask | 3 h | Future scope | A037 |
| F10 | Exact side-effect strength per past quarter (re-run clean + signals per quarter) | Today it is approx | 2 h + compute | Future scope | A040 |
| F11 | RxNorm results cached 12–24 h (NLM advice) in the real app | Rate limit 20 requests/s per IP | 0.5 h | With F1 | research note |
