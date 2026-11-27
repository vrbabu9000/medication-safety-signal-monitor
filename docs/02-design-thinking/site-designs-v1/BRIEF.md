# Site designs v1 — shared brief (3 colour designs, whole website)

Date 2026-11-26 · Stage: Ideate → Prototype · Replaces the grey case wireframes (A032), which the user rejected as "too many card screens".

## The user's words (the test every design must pass)
> "15 seconds — do I get a summary on what I need to look at or do? That's what I would look for from a health officer perspective. Shorter time — easy big picture + summary + lists — all in one screen, and then additional screens for each requirement. It should be absolutely requirement based."

So:
1. **Home = one screen** (no scrolling on a 1440×900 laptop) that gives, in this order: the big picture (one sentence verdict), a short summary of what to look at / do, and the lists themselves (not links to lists). A pharmacy safety officer must know what to do in **15 seconds**.
2. **One extra screen per requirement** (below). Each screen is labelled with the requirement(s) it serves.
3. **Not a stack of cards.** Avoid grids of rounded cards. Use real layout: tables, lists, columns, timelines, matrices, sentences.

## Who
Hospital pharmacy safety officer (medication safety officer). Busy, clinical, wants to know what to act on, and wants to trust every number (every flag must trace back to its source: FDA record, label passage, FAERS counts).

## Requirements → screens (every design must have all 7 screens)
| Screen | Requirement (E#) | What it must show |
|---|---|---|
| **Home / Today** | E1 3 questions, E7 progress, E8 severity colour+word+shape | Verdict sentence; what to do now (ordered); lists of: recalls on our products, new side effects not on the label, what changed; progress "X of Y reviewed" |
| **Recalls** (recall cases) | E5 recall as a case with status + steps, E2 source, E4 action | List of the 25 recalls on products we hold (Class I first), each with case state; one recall case open: facts, "does it touch us" (our NDC match), decision buttons (Affects us / Not us / Can't tell), checklist pull → notify → replace → return with dates, history |
| **Side effects not on the label** (signal review) | E6 signal case, E9 "why is this number big", E3 label passage next to AI, E2 | Ranked list of strong signals for our drugs; one signal open: report count, cautious score, sender share/outlier words, the label passages searched ("not found" proof), decide Dismiss / Watch / To committee, committee outcome |
| **What changed** | E10 changed since you reviewed (re-open with reason) | Since-yesterday / since-last-review feed; cases that should re-open and why |
| **Committee report** (monthly) | E11 | Recalls received / affecting us / median days to close; signals screened / escalated / outcomes; overdue; every line links to its case; export |
| **Drug lookup** | E12 | Search a drug → its recalls, signals + case status, label link. Answers a prescriber's "Is X OK? Any recall?" |
| **Trust & data health** | E14 data health, E15 cost / left-out out of her way, E2 audit | Last pull per source, failures, decision history for a surveyor, link to "Under the hood" |

"?" help in plain words on each part (E13): small, not noisy.

## Colour rules (from design rules v1; keep these, style is free)
- One colour = one meaning. **Red = act today** (Class I, affects us, overdue). **Amber = look at it.** **Green = done / nothing to do.** One accent colour for "you can click". Nothing else gets a status colour.
- Colour is never alone: always with a word and a shape (● ▲ ✓ etc.). Colour-blind safe.
- 60-30-10: mostly calm neutral, colour is rare so it means something. A quiet day shows no red.
- Text contrast ≥ 4.5:1, body ≥ 15–16 px.

## Real data (live from Foundry, 26 Nov 2026) — use these, do not invent other facts
- Data as of: FAERS 2026Q2 (latest FDA receipt 30 Jun 2026) · openFDA recalls updated 28 Oct 2026 (newest report 21 Oct 2026) · DailyMed newest label 3 Nov 2026 · RxNorm 2 Nov 2026.
- Our formulary: 13 drugs — opioids fentanyl, morphine, oxycodone, hydrocodone, hydromorphone, methadone, tramadol, buprenorphine; GLP-1 semaglutide, liraglutide, dulaglutide, tirzepatide, exenatide.
- Active FDA recalls: **126**; on products we hold: **25** (Class I **2**, Class II **19**, Class III **4**). Reviewed so far: 1.
- Class I recalls on our products:
  - **D-0245-2025** · Fentanyl Transdermal System CII 25 mcg/h (Alvogen, Inc) · "Defective delivery system: patches could be multi-stacked, adhered one on top of the other, in a single pouch" · FDA report 26 Feb 2025 · 112,128 cartons.
  - **D-0788-2026** · Morphine Sulfate Injection 2 mg/mL, 1 mL Simplist prefilled syringe (Fresenius Kabi USA) · "Label mix-up: labelled as Morphine 2 mg/1 mL, contains a prefilled syringe of Dilaudid 0.5 mg/0.5 mL" · FDA report 26 Aug 2026 · 625,500 syringes.
- Some Class II recalls on our products: D-0395-2026 tirzepatide 15 mg vial (New Life Pharma) lack of sterility assurance · D-0255-2026 oxycodone/acetaminophen 7.5/325 mg tablets (SpecGx) failed tablet specification · D-0541-2026 liraglutide 18 mg/3 mL (Lupin) particulate matter (white thread-like) · D-0408-2026 tramadol 50 mg tablets (Amneal) N-nitroso impurity.
- Strong side-effect signals not in the label: **36** (top 3 per drug group); reviewed 0. Top by cautious score (IC025), with reports and share from the top sender:
  | Drug | Reaction | Reports | IC025 | Top sender share |
  |---|---|---|---|---|
  | morphine | Ewing's sarcoma | 26 | 4.9 | 19% |
  | dulaglutide | Early satiety | 39 | 4.8 | 85% |
  | semaglutide | Cyclic vomiting syndrome | 145 | 4.7 | 74% |
  | semaglutide | Optic ischaemic neuropathy (NAION) | 394 | 4.6 | 68% (Novo Nordisk) |
  | methadone | Atelectasis | 21 | 4.2 | 5% |
  | methadone | Hyperammonaemia | 20 | 4.1 | 5% |
  | dulaglutide | Malnutrition | 56 | 4.1 | 79% |
  | liraglutide | Diabetic metabolic decompensation | 17 | 4.1 | 12% |
  | fentanyl | Trigemino-cardiac reflex | 12 | 3.6 | 8% · flag: few reports, number unstable |
- NAION detail (for the signal page): 394 reports, ranked #2 for semaglutide, PRR 112 (95% low 92), window FAERS 2026Q1–Q2; we searched all 3 semaglutide labels (text + AI): no optic-nerve term; the AI found retinopathy (diabetic eye damage), not NAION. FDA added a class-wide GLP-1 NAION warning on 9 Nov 2026 (labels not yet updated in DailyMed).
- What changed in the last 14 days: **nothing new** from sources (a quiet stretch). Use this truthfully, and also show how the screen looks when something did change (label it "example").
- Cases (new case workflow): recall and signal cases with states assessing → in progress → watching / waiting on committee → closed; recall checklist pulled / notified / replaced / returned with dates. No real cases yet: case states, dates and history you show are examples and must be labelled "example" somewhere discreet.
- Due-date rule (our assumption, show it as such): Class I 1 day, Class II 7, Class III 30, signal 30.
- Data health: 4 sources (FAERS quarterly, openFDA recalls weekly, DailyMed labels daily, RxNorm monthly), all last pulls OK; one known data-quality note.

## Deliverable per design
- One self-contained HTML file `docs/02-design-thinking/site-designs-v1/<letter>-<name>/index.html` (inline CSS/JS; Google Fonts allowed). All 7 screens in the one file, switched by hash links (`#home`, `#recalls`, `#signals`, `#changes`, `#report`, `#drug`, `#trust`) with the site's own navigation.
- Home fits 1440×900 without scrolling. Other screens may scroll.
- Responsive enough to not break at 1280 wide.
- A short `NOTES.md` next to it: the design idea in 3 lines, palette (hex), type, layout, and how the home passes the 15-second test.
- Real words only. No lorem ipsum. No invented facts beyond the examples allowed above.
