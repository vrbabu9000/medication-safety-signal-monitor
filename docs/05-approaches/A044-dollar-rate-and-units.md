# A044 — Unit and $ rate at the top of Cost

| | |
|---|---|
| **Date** | 2026-11-28 |
| **Design-thinking stage** | Test → Prototype |
| **Area** | App |
| **Status** | Kept (D071 proposed: placeholder rate) |
| **Replaces** | A041 rate box (inside the Savings card, empty by default) |

## What changed
| Before | Now | Why |
|---|---|---|
| Numbers without a unit on the tiles; "$ per compute-hour" box hidden in Savings and empty, so no $ anywhere by default | New first card **Unit and price**: unit = compute-seconds, one $ per compute-hour box (default $0.05, tagged ▲ Placeholder), total $ since 4 Nov. Every compute number on Cost shows its unit and its $ | You (28 Nov): "I don't know what metric it is … dollar per compute at the top … reflected across all other aspects" |

## The idea in 3 lines
1. Say the unit once, plainly, at the top: compute-seconds (1 vCPU busy 1 s ≈ 1).
2. One rate drives every $: tiles, all project compute, cost per day, loads, pipelines, load drawer, AI reader, savings, Add drug, the Changes feed.
3. No public Foundry price exists, so the default is a labelled placeholder until a contract rate is typed.

## The placeholder rate (D071, proposed)
- Palantir publishes no list price; Foundry is priced by contract ([G2](https://www.g2.com/products/palantir-foundry/pricing), [AWS Marketplace listing](https://aws.amazon.com/marketplace/pp/prodview-a5m5xespbqyci)).
- Foundry's own docs: a vCPU accrues 1 compute-second per second ([Code Repositories compute usage](https://palantir.com/docs/foundry/code-repositories/compute-usage/)). So 1 compute-hour ≈ 1 vCPU-hour.
- Cloud cost of a vCPU-hour: AWS m7i.large on-demand, us-east-1, $0.1008/h for 2 vCPU ([DoiT](https://www.doit.com/compute/spot/us-east-1/m7i.large)) → **≈ $0.05 per compute-hour**. This is a floor; a platform price is higher.
- At $0.05: all loads since 4 Nov ≈ $0.116; all project compute 10–27 Nov ≈ $0.069. At a typed $12/h: ≈ $27.81 since 4 Nov.

## How we tested it
Browser, 1440×900: default shows $0.05 + "▲ Placeholder rate"; typing 12 → tag "✓ Contract rate", all $ update (since 4 Nov $27.81, AI reader pipeline $3.94, month model $143 → $81.67); "Use $0.05" resets. Past date (6 Nov): $ follows the past totals. Help shots re-taken (cost 16/16 callouts).

## Verdict
Keep. Replace the placeholder with the contract rate when known; the rate is kept per browser only (local storage), so the real app needs a shared setting.

## Persona check
- 💼 Manager: sees "$" first; the tag says it is not a real price.
- 🧐 Evaluator: a placeholder must never read as a quote: the amber tag and the Help text say "cloud floor, not a Foundry price".
