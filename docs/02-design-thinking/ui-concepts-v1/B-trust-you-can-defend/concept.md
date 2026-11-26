# Concept B: Trust you can defend

| | |
|---|---|
| **Date** | 2026-11-19 |
| **Lens** | Trust you can defend (one of 4 parallel concepts) |
| **Design-thinking stage** | Empathize → Define → Ideate → Prototype (Test = self-test only) |
| **Reference (kept)** | Today's Morning Run, [A027](../../../05-approaches/A027-morning-run-react-v1.md), design [D056 / layout v2](../../screen-layout-v2-morning-run.md) |
| **Prototype** | [prototype.html](prototype.html) (open in a browser; static, mock data) |

## TL;DR
- Keep today's Morning Run flow (list on the left, one card at a time, one decision). Change what the card is made of.
- Every card answers four trust questions in a fixed order: **How sure?** (a plain word plus a range bar) · **The case against this flag** · **Where it came from** · **What was left out**.
- The new idea: the card **argues against itself**. It lists the questions P&T (the Pharmacy & Therapeutics committee) will ask. The system answers what it can, and says plainly what it cannot. Escalation is locked until every "your call" question has her answer. The P&T packet is that same list, with who answered each one.

## Her jobs + the checkable rule

| # | Her job | Where the screen answers it | Clicks |
|---|---|---|---|
| 1 | Which of our drugs have adverse events not in the label? | Left list: "New signals not in the label · 5 of 36", each with a sureness word | 0 to see · 1 to the source |
| 2 | Which of our drugs have an active recall? | Left list, top: "Recalls on products we hold · 24", Class I first; "126 active in all" | 0 |
| 3 | What changed since yesterday? | Bar under the header: "Since yesterday: nothing changed (0 recalls, 0 labels, 0 signals)" | 0 |
| Fear | Escalating a false alarm, or missing a real one | The case-against list + the sureness word on every row | 0 (open on the card) |

**Checkable rule (not a feeling):**
1. Every number on screen carries a named source. The prototype runs this check live ("Trust rule: pass · 18 numbers, 0 without a source").
2. Every card shows all four blocks: sureness word, case against, source chain, left-out count.
3. Every source is **1 click** away. Every omission has a **count and a rule**.
4. No escalation leaves with an unanswered "your call" question. Checks the system cannot do are **printed as "not checked"**, never hidden.

## Before → Now → Why (vs today's Morning Run)

| Before (A027, live) | Now (concept B) | Why |
|---|---|---|
| Signal row shows "New strong signal · #1 for morphine" | Row shows a **sureness word + shape**: Solid ● / Moderate ◐ / Thin △ / Held back ⊠ | Demo 1: a PRR outlier made a reviewer distrust every number. A word she can read in 1 second beats a ratio |
| Card shows the PRR and its CI as numbers | A **range bar** on a log scale with "1× = no difference" and "2× = our flag bar". Narrow bar = sure. Striped bar = too wide to trust. One plain sentence: "At the cautious end it is still reported about 31 times more often…" | Pharmacists read "times more often" and a bar, not "PRR 38.2 (CI 31.5–46.3)". The raw numbers stay one click away for the statistician on P&T |
| Outlier flags appear as badges | Flags become **answers to questions** in "The case against this flag" | A badge says "something is odd". A question says what P&T will ask, and whether it is settled |
| Held-back rows live only in "Under the hood" | The top held-back row (fentanyl, **PRR 89,943**, 100% one sender) is **in her list**, under "Not in today's run, and why" | Shows her, on day one, why a PRR sort lies. This is the exact Demo 1 failure, turned into proof the tool works |
| P&T packet = list of escalated items with sources | Packet = claim · how sure · **case against with who answered each** · sources with dates · left out · how to reproduce | P&T can challenge the packet without her in the room. It defends itself |
| Escalate is always one key | Escalate is **locked** until she answers each "your call" question (shows "Answer 1 'your call' question first") | Stops the false alarm at the one point where it is cheap to stop |

## The screens

| Screen | What she sees | Proof in the prototype |
|---|---|---|
| **Run (default)** | Header with data dates per source · since-yesterday bar · left list (recalls, signals, reference, held back, batch, couldn't tell) · card · decision bar | Opens on semaglutide · cyclic vomiting syndrome |
| **Signal card, solid** | Semaglutide · cyclic vomiting syndrome, 145 reports. Case against: 3 cleared, 1 your call (the label lists nausea and vomiting: is this the same effect?), 2 not checked by system | Click "Different effect: keep the flag" → Escalate unlocks |
| **Signal card, thin** | Oxycodone · shrinking lung syndrome. Striped range bar. "2 weak points": 4 reports, unstable ratio. Escalation allowed, but the packet carries a "Thin evidence: a lead, not a finding" banner | Left list, 2nd signal |
| **Held-back card** | Fentanyl · anaesthetic complication: 244 reports, 100% MYLAN, children, same 3 anaesthesia drugs. Actions: "Agree, keep held back" / "Bring into my run" | Left list, "Not in today's run" |
| **Recall card** | Fentanyl patch, Class I. Case against: matched by NDC (cleared), still active (cleared), "is it the lot we stock?" (not checked: we hold no lot data) | Left list, first item |
| **Batch + couldn't tell** | 52 recalls not ours (with stop rules) · 49 unreadable, never batched | Left list, bottom |
| **P&T packet** | Printable one-pager. Every check shows status and who answered: "System", "Dana, PharmD", or "Not checked (stated openly)" | Escalate on the solid card |

## The one innovative idea, and why it is practical

**"The case against this flag":** each card runs a short pre-mortem (imagine P&T rejects it; why?). Each question gets one of four statuses, each a colour + shape + word:

| Status | Meaning | Example |
|---|---|---|
| ● Cleared | The system checked and it passed | One sender? Novo Nordisk sends 68% of all semaglutide reports, so 68% here is normal (sender lift ≈ 1) |
| △ Weak point | The system checked and it failed | Only 4 reports |
| ◉ Your call | The system found something only a pharmacist can judge | Label says "vomiting"; is "cyclic vomiting syndrome" the same effect? |
| ⊠ Not checked by system | We do not check this. Said out loud | Could the illness behind the prescription cause it? News-driven surge (DQ04)? |

Why it is practical:
- **Keeps the engine, changes its job.** Every "cleared/weak" answer comes from fields we already build: `a`, `c`, `outlier_flags`, `top_sender_share`, `sender_lift`, `ic025` (D052), the label check with synonyms (D043, `LABEL_CHECK`), the mass-report and duplicate rules (D023). The UI only rephrases them as questions.
- **Honest about gaps.** The two "not checked" rows are known gaps (indication terms DQ06, stimulated reporting DQ04). Printing them protects her more than hiding them.
- **No new statistics.** The sureness word is a 4-line rule over existing fields (shown in the card under "How the word is picked").
- **Motion:** one quiet moment only: the range bar grows once when a card opens (off under reduced-motion).

## Self-test results

Walked as Dana at 1440×900 and 1280×800, in the prototype.

| Test | Result | Pass? |
|---|---|---|
| Q1 not-in-label signals | Visible at load, 5 of 36, each with a sureness word. Source 1 click | Pass (0 clicks to see) |
| Q2 active recalls | 24 on our products at the top, Class I first; 126 active in all; 52 not ours; 49 unreadable | Pass (0 clicks) |
| Q3 since yesterday | Bar under header | Pass (0 clicks) |
| Prove a flag (2-click bar from the persona) | Source chain on the card: FAERS dashboard, case IDs, DailyMed label, rule | Pass (1 click) |
| Escalate a solid signal | Answer 1 "your call" (1 click) → Escalate (E) → packet → "Escalate with this packet" (1 click) = **3 actions**. Today: 1 key + reason chip | Slower by ~2 actions, on purpose |
| Checkable rule, part 1 (numbers have sources) | Live counter: 18 numbers, 0 without a source | Pass, **but** it only counts numbers wrapped in the helper. It enforces discipline; it does not prove the source is right |
| Checkable rule, part 2 (4 blocks on every card) | Filled cards (2 signals, held back, recall): yes. The other 3 signals are stubs in the mock | Partial |
| Demo 1 outlier | PRR 89,943 row is visible, labelled "Held back · one sender", with the reason in words | Pass |
| Text size ≥ 14px, no horizontal scroll at 1280 | Script check: 0 text elements under 14px; page width = viewport | Pass |
| Colour-blind safe | Every status has a shape and a word, not only a colour | Pass (not run through a simulator) |
| Seconds per card | Guess: 20–40 s for a solid signal with one "your call". **Not measured** with a real user | Unverified |

## Build cost in our React app (rough hours)

| Piece | Uses | Hours |
|---|---|---|
| Sureness word (pure function) + tag with shape | existing signal fields | 3 |
| Range bar component (log scale, striped when unstable) | `prr`, CI low/high, `c` | 4 |
| Case-against checks (derive per item type) | `outlier_flags`, `top_sender_share`, `sender_lift`, label check | 8 |
| "Your call" answers stored with the decision | extend the existing triage Action with check answers | 4 |
| Label provenance ("sections searched, synonyms, version") | `LABEL_CHECK`, label_key exist; whether sections searched are on the Ontology object is **unverified** | 2–8 |
| Source chain links (openFDA, DailyMed, FAERS, case-ID list) | recall number, setid, signal key | 3 |
| P&T packet view + print CSS | above | 6 |
| Trust-rule test (unit test: every rendered number has a source) | test harness | 2 |
| **Total** | | **≈ 32–38 h** |

## Risks / not verified

| Risk | Note |
|---|---|
| Mock values | PRR, CI, IC025, `c`, left-out counts for the two filled signals are **illustrative (marked †)**. Live: 145 reports (cyclic vomiting), NAION IC025 4.61, fentanyl cluster 244 reports / PRR 89,943 / MYLAN 100%, and all queue counts |
| Slower escalation | The gate adds clicks. Could annoy her on obvious cases. Mitigation idea: only gate when a "your call" check exists |
| "Your call" answer wording | The packet uses fixed answer text. A real build needs a short free-text note |
| Sureness thresholds | Solid/Moderate/Thin cut-offs (≤4, 5–19, 20+) reuse D052 flags, but the 20 cut-off is our guess. Needs the 🩺 PV SME's eye |
| Narrow range hides under the ring | For very sure signals the bar is shorter than the ring. The text "Range: 31.5 to 46.3 times" carries it |
| Recall lot check | We hold no lot data, so the most important recall question is always "not checked" |
| Not tested with a pharmacist | Self-test only. Next: a 5-task test with the safety-officer persona, then a real pharmacist |
