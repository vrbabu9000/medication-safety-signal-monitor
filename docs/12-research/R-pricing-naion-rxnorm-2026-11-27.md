# Research: compute pricing unit, NAION FDA notice, RxNorm autocomplete

🔎 Researcher · 2026-11-27 · read-only web scan (no sign-ups, no logins, no downloads kept)
Folder note: the brief asked for `docs/03-research`, but `03` is meetings here. The existing research folder is `docs/12-research`, so this file lives there.

**Labels:** **Verified** = I read it on the linked page (accessed 2026-11-27). **Inference** = my reasoning, not stated by the source. **Unverified** = from memory or a secondary source I could not confirm.

---

## TL;DR

1. **Pricing unit.** Foundry meters work in **compute-seconds** and publishes no public dollar rate (it is set by contract). Other vendors quote a rate **per unit-hour** and bill by the second. Recommend the rate box say **"$ per compute-hour (3,600 compute-seconds)"**, and keep usage shown in compute-seconds.
2. **NAION.** The claim is **correct**. FDA issued a Drug Safety Communication on **9 Nov 2026**. It requires NAION in **Warnings and Precautions** for **all GLP-1 receptor agonists**. EMA's PRAC (the EU safety committee) reached a similar view for semaglutide on 6 June 2025.
3. **RxNorm.** Use **`/REST/Prescribe/approximateTerm.json`** for suggest-as-you-type. Then use **`/REST/rxcui/{rxcui}/related.json?tty=IN`** to get the ingredient. Both allow direct browser calls (CORS `*`). The limit is 20 requests/sec per IP. No licence is needed.

---

## 1. Compute pricing unit

### Facts

| # | Claim | Status | Source |
|---|---|---|---|
| 1.1 | Foundry measures compute in "compute-seconds". This is a unit of work, not wall-clock time. | Verified | [Usage types](https://palantir.com/docs/foundry/resource-management/usage-types/) |
| 1.2 | Compute-seconds = max(vCPU, GiB RAM ÷ 7.5) × seconds. It is based on cores *allocated*, not cores used. | Verified | [Usage types](https://palantir.com/docs/foundry/resource-management/usage-types/) |
| 1.3 | The default rate multiplier is vCPU = 1. GPUs cost more (for example H100 = 4.7). The table gives no unit and no dollar figure. | Verified | [Code Repositories compute usage](https://palantir.com/docs/foundry/code-repositories/compute-usage/) |
| 1.4 | Enterprise contracts may differ. The page says to ask your Palantir representative. | Verified | same page |
| 1.5 | The public docs give no $ per compute-second rate. | Verified (not found on the pages above) | — |
| 1.6 | The AWS Marketplace listing prices Foundry in "Foundry Subscription Units", on a commitment model. | Unverified (search summary only, page not opened) | [AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-a5m5xespbqyci) |
| 1.7 | Some Ontology operations have minimum charges, for example an Action on Objects = 18 compute-seconds. | Unverified (search summary) | [Ontology query compute usage](https://palantir.com/docs/foundry/ontologies/query-compute-usage/) |

### Industry comparison

| Vendor | Unit people pay for | What one unit is | Billing step | Status | Source |
|---|---|---|---|---|---|
| **Palantir Foundry** | compute-second | ~1 vCPU (or 7.5 GiB) for 1 s | per second | Verified | [Usage types](https://palantir.com/docs/foundry/resource-management/usage-types/) |
| AWS Glue | **DPU-hour** ($0.44 example) | 4 vCPU + 16 GB | per second, 1-min minimum | Verified | [Glue pricing](https://aws.amazon.com/glue/pricing/) |
| Snowflake | **credit per hour** (X-Small = 1 credit/h, doubles per size) | warehouse size | per second, 60-s minimum | Verified | [Warehouses overview](https://docs.snowflake.com/en/user-guide/warehouses-overview) |
| Google BigQuery | **slot-hour** | a virtual CPU slot | per second, 1-min minimum | Billing step Verified. "Slot-hour" and prices (~$0.04–0.10) Unverified | [Slot autoscaling](https://docs.cloud.google.com/bigquery/docs/slots-autoscaling-intro) |
| Databricks | **$ per DBU**, with DBUs used per hour | a normalised unit of processing power | per second | Per-second billing Verified. "Per hour" comes from a community post only | [Pricing](https://www.databricks.com/product/pricing), [community](https://community.databricks.com/t5/warehousing-analytics/what-is-a-dbu-the-kwh-on-your-databricks-bill/td-p/177010) |

### Recommendation (Inference)

Label the rate box **"$ per compute-hour"**, with a hint: "1 compute-hour = 3,600 compute-seconds".
- **It matches Foundry.** The unit is still Foundry's own compute unit. It is just counted per hour.
- **It matches the industry.** Every vendor above quotes a price per unit-hour and bills by the second.
- **The number is easy to type.** A rate per compute-second is a tiny decimal. "Per 1,000 compute-s" is a unit no vendor uses.
- **It is easy to compare.** With the default rates, 1 compute-hour is about 1 vCPU-hour. A reader can compare it with a known vCPU-hour price (inference from 1.2 and 1.3).
- Keep the usage figures in compute-seconds, because that is what Foundry's Resource Management screen shows. Show "≈ X compute-hours" next to them.
- Add a note: "No public rate. Enter your contract rate." That follows 1.4 and 1.5.

---

## 2. NAION and GLP-1 regulator actions

NAION = non-arteritic anterior ischemic optic neuropathy. It is sudden, painless vision loss in one eye, caused by poor blood flow to the optic nerve.

| Date | Regulator | Action | Status | Official URL |
|---|---|---|---|---|
| **9 Nov 2026** | **FDA** | Drug Safety Communication. FDA requires makers of **all GLP-1 RAs** to add NAION to **Warnings and Precautions**. It covers exenatide, liraglutide, dulaglutide, lixisenatide, semaglutide (Ozempic, Rybelsus, Wegovy), tirzepatide and orforglipron. A meta-analysis of 126 trials found 6.4 vs 3.8 NAION cases per 100,000 person-years. FDA says this is a "potential increased risk", not proven cause. Doctors should consider stopping the drug if NAION occurs. | Verified (page says content current as of 11/09/2026) | [FDA DSC](https://www.fda.gov/drugs/drug-safety-communications/fda-requires-safety-labeling-changes-glucagon-peptide-1-receptor-agonists-glp-1-ras-due-potential) |
| 9 Nov 2026 | FDA MedWatch | The same alert, sent out through MedWatch. | Verified exists (title seen in search). Page not opened | [MedWatch alert](https://www.fda.gov/safety/medical-product-safety-information/medwatch-alert-fda-requires-safety-labeling-changes-glucagon-peptide-1-receptor-agonists-glp-1-ras) |
| 6 Jun 2025 (revised 13 Jun 2025) | EMA PRAC | NAION is a **very rare** side effect of **semaglutide only** (Ozempic, Rybelsus, Wegovy), up to 1 in 10,000. PRAC recommended updating the product information. The advice went to the CHMP (EMA's medicines committee) next. | Verified | [EMA news](https://www.ema.europa.eu/en/news/prac-concludes-eye-condition-naion-very-rare-side-effect-semaglutide-medicines-ozempic-rybelsus-wegovy) |
| Jul 2024 | (study, not a regulator) | Hathaway et al., *JAMA Ophthalmology*. The FDA page names this study as the trigger for its review. | Verified (cited on the FDA page) | see FDA DSC |

**What this means for the app (Inference):**
- "FDA warning, all GLP-1 drugs, 9 Nov" is accurate. Link it to the FDA DSC URL above, so the flag traces back to its source.
- Wording matters. FDA calls it a label change (Warnings and Precautions), not a recall or a boxed warning. FDA also says the link is not proven to be causal.
- Labels on DailyMed may not show the new text yet. Makers update labels after FDA requires the change, so for a while FAERS may still flag NAION as "not on label". That gap is itself a useful demo point. I have not checked current DailyMed labels.

---

## 3. RxNorm autocomplete for "Add drug"

I tested each endpoint below live with one GET call, sending an `Origin: http://localhost:5173` header (2026-11-27).

| Endpoint | What it does | Fit for autocomplete | CORS seen | Status |
|---|---|---|---|---|
| `/REST/Prescribe/approximateTerm.json?term=ozemp&maxEntries=8&option=1` | Fuzzy match on a partial or misspelled name. Returns `rxcui` + `name` + score. Prescribe = the prescribable subset. | **Best for suggest-as-you-type.** "ozemp" → Ozempic (1991307), Ozempic Pill. It returned only RXNORM-source rows | `access-control-allow-origin: *` | Verified (live test) |
| `/REST/approximateTerm.json?...` (full RxNorm) | Same, over all sources | Weaker. It also returned an MMSL row with **no name**. Names from restricted sources are hidden without a UMLS key | `*` | Verified (live test + [API doc](https://lhncbc.nlm.nih.gov/RxNav/APIs/api-RxNorm.getApproximateMatch.html)) |
| `/REST/Prescribe/displaynames.json` | Full list of names for local type-ahead | Possible. 13,708 terms, ~335 KB, one call (cache for a day). No RxCUIs, so a second lookup is needed | `*` | Verified (live test) |
| `/REST/spellingsuggestions.json?name=ozempik` | "Did you mean" | Use as a fallback when there are no results ("ozempik" → "ozempic") | `*` | Verified (live test) |
| `/REST/rxcui.json?name=semaglutide` (or `/Prescribe/rxcui.json`) | Exact name → RxCUI | Use to confirm a typed exact name | `*` | Verified (live test) |
| `/REST/rxcui/{rxcui}/related.json?tty=IN` | RxCUI → ingredient (TTY=IN) | **Use to get the ingredient.** Ozempic 1991307 → semaglutide 1991302 | `*` | Verified (live test) |
| `/REST/drugs.json?name=` | All products for a name | Too broad for type-ahead. Not tested | — | Not tested |

**Limits and terms**

| Topic | Fact | Status | Source |
|---|---|---|---|
| Rate limit | 20 requests/sec per IP. Caching for 12–24 h is advised. A UTS API key raises it to 100/sec | Verified | [RxNav Terms of Service](https://lhncbc.nlm.nih.gov/RxNav/TermsofService.html) |
| Licence for the APIs | No licence is needed, "with one exception" (RxClass/SNOMED CT content) | Verified | same |
| Prescribable subset | NLM gives it out "without any licensing restrictions" | Verified | [RxNorm Current Prescribable Content](https://www.nlm.nih.gov/research/umls/rxnorm/docs/prescribe.html) |
| Attribution | Show the "This product uses publicly available data from the U.S. NLM…" statement. Do not use NLM's name or logo | Verified | [RxNav Terms of Service](https://lhncbc.nlm.nih.gov/RxNav/TermsofService.html) |
| CORS | The Terms page does not mention it. Live responses carried `access-control-allow-origin: *` | Verified by test (not documented) | live test |
| PHI | None. The search sends only drug names | Inference | — |

**Recommendation: the endpoint pair**
1. **Suggest:** `GET /REST/Prescribe/approximateTerm.json?term={text}&maxEntries=8&option=1`. Call it after a 250–300 ms pause in typing, with at least 3 characters. Show `name`. If there are no candidates, call `spellingsuggestions.json` once.
2. **Confirm + ingredient:** when the user picks a suggestion, use its `rxcui` and call `GET /REST/rxcui/{rxcui}/related.json?tty=IN`. Store the ingredient RxCUI and name, because the FAERS and label joins work on the ingredient.
- A debounce (wait for a pause in typing) plus a cache keeps a single user far below 20/sec (inference).
- For extra safety, call the API from Foundry and not from the browser. That keeps the source traceable and the IP limit shared, and is a design choice, not a requirement.

---

## Open questions

1. What dollar rate per compute-hour should the demo use? No public Foundry rate exists, so Developer Tier may show no dollars at all. Check the Developer Tier billing page yourself.
2. Can a Developer Tier app (OSDK/website) call `rxnav.nlm.nih.gov` from the browser, or will a Content Security Policy block outside hosts? CORS allows it, but I have not tested it inside Foundry hosting.
3. Have the GLP-1 labels on DailyMed already added the NAION Warnings text? A quick check would tell us whether the app's "not on label" flag for NAION is still true.
4. Did the European Commission or CHMP finalise the PRAC semaglutide advice? I did not check this.
