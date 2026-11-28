# A041 — AI label reader cost made visible, and the contract-rate unit ($ per compute-hour)

| | |
|---|---|
| **Date** | 2026-11-27 |
| **Design-thinking stage** | Define → Prototype |
| **Area** | App (Cost screen) + Cost method |
| **Status** | Trying: built in design E |
| **Decisions** | D064 |
| **Evidence** | [ai-reader-cost-and-rebuilds-v1](../04-architecture/ai-reader-cost-and-rebuilds-v1.md) · [pricing / NAION / RxNorm research](../12-research/R-pricing-naion-rxnorm-2026-11-27.md) |

## Your ask (27 Nov)
- "The AI label reader needs its own place in Cost: which model, how much it cost."
- "Later: let the user change the model and see which is cheaper (future scope)."
- "Keep the contract-rate box, but check whether '$ per 1,000 compute-s' is industry standard. Stick with the standard."

## What we found
| Question | Answer | Measured? |
|---|---|---|
| Model | Claude Sonnet 5.5 through AIP, prompt p2, parser x1; 5 labels, 21 sections, one model call per section | Code |
| Two costs | Pipeline run ≈ 4,096 compute-s over 9 runs (29% of all) **plus** model tokens ≈ 2,310 compute-s (AIP Resource Management, 30 d to 9 Nov) ≈ 6,400 together | Pipeline = estimate from job seconds; model = measured |
| Tokens | ≈ 232k over 3 fresh runs; 0 on the 5 cached runs | Measured |
| Why 9 runs | All by hand: 1 setup failure, 3 deliberate model runs (first run, prompt p1 → p2 = costliest 1,203, +3 semaglutide labels), 5 cached runs (cache tests, upstream rebuilds) | Ledger + activity log (2 matched by time) |
| Cache | Cached run ≈ 202 vs fresh ≈ 991 compute-s (−80%), 0 tokens | Measured |
| Gap | A cached run still rewrites both outputs (replace mode); the prompt text is not in the cache key (only its version) | Code |
| Rate unit | Foundry meters **compute-seconds** (max of vCPU or GiB RAM ÷ 7.5, × seconds); the $ rate is contract-specific and not public. AWS Glue, Snowflake and BigQuery quote **per unit-hour** and bill per second. No vendor quotes "per 1,000 compute-seconds" | Palantir and vendor docs, 27 Nov |

## What changed
| Before | Now | Why |
|---|---|---|
| AI reader only one row in the pipelines table | **AI label reader card** on Cost: model · pipeline compute · model tokens · total incl. model · cache saving; **9 runs** drawer: why each run happened, model calls (Cache / Model / Failed), tokens, compute-s; **Model swap** list marked Future scope | You |
| "$ per 1,000 compute-s" | **"$ per compute-hour"** (1 compute-hour = 3,600 compute-s); usage stays in compute-seconds, Foundry's own unit | Industry convention is per hour; Foundry's unit is the compute-second |
| NAION "FDA warning" with "Source link to add" | "FDA label change, all GLP-1 drugs · 9 Nov" + link to the FDA Drug Safety Communication | Verified 27 Nov |

## Future scope (not built)
- Model swap test: change the model on a branch, re-read all 21 sections, score with `check_gold.py --strict`; pass if F1 ≥ 0.85, drop ≤ 0.05 vs Sonnet 5.5, grounded quotes ≥ 0.95. Candidates seen in AIP (rates not checked): Gemini 3.1 Flash Lite, Gemini 3.5 Flash, GPT-5.4 mini, Claude Sonnet 4.6.
- Skip-when-unchanged for the AI reader (same as D057 R1): when every section comes from the cache, abort the job. Saves ≈ 200 compute-s per run plus re-indexing.
- Put a hash of the prompt text in the cache key.
- Run model calls in parallel (a fresh run is ≈ 85% waiting on the model).

## Update 28 Nov (D070)
Pipeline compute was ≈ 4,096 (29%) with the old AI-reader rate 5.3. With the single rate 1.53 it is **≈ 1,182 (14%)**; total with model tokens **≈ 3,492**. Still the costliest pipeline overall, but not the costliest load (that is the FAERS pull, ≈ 401). Cache saving stays ≈ 80% (58 vs 286 per run). The text above keeps the old numbers as history.

## Verdict
Keep.
