# Approaches index

Every approach we try gets a file here, including the ones we drop. New file = copy [_TEMPLATE.md](_TEMPLATE.md).

| ID | Name | Stage | Area | Status | Replaces | Date |
|---|---|---|---|---|---|---|
| [A000](A000-project-setup.md) | Project setup and working conventions | Empathize | Process | Kept | — | 2026-10-13 |
| [A001](A001-pilot-scope.md) | Pilot scope: opioids, monitoring-first, showcase of reasoning | Define | Scope | Trying | G1 (GLP-1 default) | 2026-10-13 |
| [A002](A002-source-profiling.md) | Source profiling: by hand, before building | Define | Data | Trying (Claude profiles done; your hand-check pending) | — | 2026-10-19 |
| [A003](A003-class-choice-hybrid.md) | Class choice: opioid-led hybrid (8 opioids + 5 GLP-1) | Define | Scope | **Kept** | A001 class (opioids only) | 2026-10-19 |
| [A004](A004-faers-to-ontology-mapping.md) | FAERS → ontology, every stage on real bulk data (v2: data walkthrough) | Define | Ontology / AI | Trying | — | 2026-10-20 |
| [A005](A005-source-selection-and-merge.md) | Source selection (+Drugs@FDA, NDC Directory, SrLC; OnSIDES benchmark) and two-level merge | Define | Pipelines / Ontology | Trying | D003 v1 | 2026-10-20 |
| [A007](A007-foundry-medallion-conventions.md) | Foundry medallion, ontology conventions and numbered build order | Define → Prototype | Pipelines / Ontology / Process | Kept (reference; deployment validation pending) | — (A006 reserved in non-adopted proposal) | 2026-10-31 |
| [A008](A008-gold-set-v2-cross-source-traces.md) | Reference set v2: 30 verified cross-source drug traces (8 sources each) | Prototype → Test | AI / Monitoring / Process | Kept (pharmacist review pending) | v1 30-case pack (superseded) | 2026-11-02 |
| [A009](A009-openfda-rest-ingestion.md) | openFDA ingestion via REST API source + Python external transform | Prototype → Test | Pipelines | Kept (1-record test passed) | — (manual upload = fallback) | 2026-11-04 |
| [A010](A010-first-ontology-path.md) | First Ontology path: Drug, Product, Label, Recall + TriageDecision write-back | Prototype → Test | Ontology | Kept (step 6 gate passed) | — | 2026-11-04 |
| [A011](A011-ai-label-extraction-pilot.md) | AI label extraction pilot: Claude Sonnet 5.5 in a cached, grounded transform; 2 labels / 9 sections | Prototype → Test | AI | Kept (pilot; prompt p2 before widening) | — | 2026-11-04 |
| [A012](A012-signal-statistics-and-workshop.md) | Signal statistics (PRR, Evans, mass-report cut) + first Workshop screen with triage write-back | Prototype → Test | Pipelines / Ontology / App | Kept (step 8 gate passed) | — | 2026-11-04 |
| [A013](A013-widen-to-formulary.md) | Widen the working path to the 13-drug formulary (step 9) | Prototype → Test | Pipelines / Ontology / Scope | Kept (all layers reconciled) | the oxycodone slice | 2026-11-04 |
| [A014](A014-label-faers-synonym-table.md) | Label ↔ FAERS synonym table (reviewed, banded high / medium / rejected) | Ideate → Test | AI / Ontology | Kept (−10.7% ranked; pharmacist review pending) | — | 2026-11-05 |
| [A015](A015-incremental-faers.md) | Incremental FAERS: per-quarter state + log, shared rules with the full rebuild (step 10) | Test | Pipelines | Kept (identical to full rebuild; slower at 2 quarters: 88 s vs 32 s) | — | 2026-11-05 |
| [A016](A016-three-question-screen.md) | Three-question screen: Morning brief + recalls + "what changed" pages, change feed, source as-of | Prototype → Test | Ontology / App / Pipelines | Kept | A012 one-page screen | 2026-11-05 |
| [A017](A017-monitoring-and-health-checks.md) | Monitoring: 21 computed checks per build, drift replay, 4 Foundry Data Health checks, DailyMed retry | Prototype → Test | Monitoring | Kept (first version) | — | 2026-11-05 |
| [A018](A018-ai-literature-review.md) | AI review backed by papers (PubMed) for the officer's watch list ([feature folder](../12-features/ai-literature-review/README.md)) | Ideate → Prototype | AI / App | Trying (6 samples; not in pilot scope) | — | 2026-11-05 |
| [A019](A019-widen-ai-to-semaglutide.md) | Widen AI label reading to the 3 semaglutide labels + page-1 "What the AI read" table (D041 v2) | Prototype → Test | AI / App | Kept (745/745 grounded; signals unchanged) | extends A011 | 2026-11-06 |
| [A020](A020-demo-prep-skill-and-cue-card.md) | Demo-prep pack: `foundry-demo` skill, second-screen cue card, 12-chapter build tutorial with annotated Foundry screens (local branch `demo-prep`) | Prototype → Test | Process | Kept (local branch only) | — | 2026-11-08 |
| [A021](A021-outlier-handling-robust-ranking.md) | Outlier handling: IC025 ranking, small-count badges, single-source cluster rule (D052 proposed) | Test → Prototype | Pipelines / App | Kept (built in Foundry 2026-11-09) | extends A012 | 2026-11-09 |
| [A022](A022-compute-cost-observability.md) | Compute cost: Foundry compute logs, ripple cost per source change, monthly model, 5 levers | Test → Define → Prototype | Pipelines / Monitoring | Trying (measured, read-only) | extends optimization log | 2026-11-09 |
| [A023](A023-run-log-observer.md) | Run log: one observer transform (rows, fingerprint, changed, AI/DailyMed self-report) instead of a log per transform (D055) | Prototype → Test | Monitoring | Kept (built in Foundry 2026-11-10) | replaces T1.2 design in A022 | 2026-11-10 |
| [A024](A024-worklist-screen-today-page.md) | Worklist screen → guided **Morning Run** + Under the hood (D056 accepted) | Ideate → Test | App | Keep (design); build after T5.0 | replaces A016 when built | 2026-11-17 |
| [A031](A031-case-object.md) | Case object: one case per recall/signal she works on, steps stay Triage Decisions; opened by her Action, not the pipeline (≈ 13 h) | Define → Ideate | Ontology | Keep (D060 accepted; spike C0 passed) | replaces A026 R3 | 2026-11-25 |
| [A030](A030-calm-v1-morning-check.md) | Calm v1 "Morning check": 3-answer first screen → inbox; auxiliary-label stickers as the only colour; one button = decision + reason; quiet day has 0 red | Prototype | App | Trying (your review) | builds on A029 | 2026-11-19 |
| [A029](A029-wireframes-v1-calm.md) | Wireframes first: design rules v1 (click budget, ≤ 7 things, 60-30-10, one colour = one meaning) + 6 grey layouts scored | Define → Ideate | App | Trying (your pick) | replaces A028 | 2026-11-19 |
| [A028](A028-ui-concepts-v1-four-lenses.md) | Four UI concepts (90-second morning · trust you can defend · our shelf · what leaves her desk); recommend answer sheet + trust card | Ideate → Prototype | App | **Dropped** (too crammed; not from her side) | builds on A027 | 2026-11-19 |
| [A027](A027-morning-run-react-v1.md) | Morning Run v1 in React + OSDK: run builder, cards with keys + reasons + undo, batch, finish + P&T packet, Under the hood (live) | Prototype → Test | App | Trying (slice 1 works live, practice mode) | replaces A016 when accepted | 2026-11-18 |
| [A026](A026-ontology-write-on-change.md) | Ontology cost refactors: write on change (R1), AE Stat dataset-only (R2), recall decision link (R3) | Ideate → Prototype | Ontology | Trying (D057 proposed) | extends L1/L4 | 2026-11-18 |
| [A025](A025-osdk-feasibility-spike.md) | OSDK feasibility spike (T5.0): React Morning Run on our Ontology; docs say supported, **works on Developer Tier** (read + validated Action, 6 calls ≈ 1.7 s); usage = daily export only | Prototype | App | Keep (go React) | gates D050 | 2026-11-18 |
| A00x | Monitoring design (incl. how to show 3–4 week drift in a 3-week project) | Ideate | Monitoring | _Later_ | — | — |
