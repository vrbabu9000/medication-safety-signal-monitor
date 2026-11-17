# Ideas parking lot

Good ideas that are **not in pilot scope**. Kept so they aren't lost, and so we can talk about them in the demo ("what I'd do next").

| # | Date | Idea | Source | Status |
|---|---|---|---|---|
| I1 | 2026-10-13 | Health-specific "OS" (Epic-like): multi-vendor, fast, lightweight, very efficient. Proposed: a fine-tuned Linux distro | Boss meeting | Parked |

## I1 — Health "OS": first notes
**What was said:** the boss described an Epic-like, health-specific operating environment that supports many vendors and is fast, lightweight and very efficient. You proposed a fine-tuned Linux distro.

**🏗️ Architect view (to think about, not to act on):**
- Two layers are hiding in the word "OS":
  1. **Runtime layer** (the machine): a slim, hardened Linux distro tuned for speed and security. Your proposal fits here.
  2. **Platform layer** (how vendors plug in): shared data model and APIs. In healthcare that means standards like **FHIR** (the modern health-data exchange format), **SMART on FHIR** (plug-in apps) and **CDS Hooks** (alerts inside clinician workflows).
- "Multi-vendor" is mostly a platform-layer problem. A tuned distro makes it fast. Shared standards make vendors work together.
- **Link to this project:** our signal monitor could be one "app" on such a platform. Example: a CDS Hook that warns a prescriber about an active opioid recall.

**Open questions for a future conversation:** Who are the users: hospitals, vendors, or devices? Is the goal edge devices (lightweight) or the data-center core? What does "crazy efficient" mean here: latency, cost, or ease of integration?
| Pharmacist review loop with Claude-built evidence packets (PubMed / ClinicalTrials.gov connectors) and a Foundry Action that records the pharmacist's band | Fixes the biggest trust gap (synonym bands, gold set, top signals reviewed only by Claude) | [research](another-month-sources-and-pharmacist-review.md) | another month |
| Single-build incremental FAERS: one transform that reads the state, adds the new quarter and writes the outputs, with one state table instead of 3 (D054 re-open path) | Removes most of the ~56 s extra fixed cost that makes the 2-build design lose; data work is already 26–42% lower (O5) | [A022 T1.4](../05-approaches/A022-compute-cost-observability.md) | at 20 FAERS quarters or a 5-minute full build |
