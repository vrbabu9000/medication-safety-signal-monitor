# D · Merged design (A look + C grid), manager view: notes

Open: [index.html](index.html). Routes `#home` `#recalls` `#signals` `#changes` `#report` `#drug` `#trust` `#trust/cost` `#how`.
Screens: [home.png](home.png) (1440×900) · [home-1280.png](home-1280.png) (1280×800). Approach: [A036](../../../05-approaches/A036-merged-design-manager-view.md).

## Reader
A healthcare manager reviewing the project (D061). Not a pharmacist. He wants to know: what is wrong, how big it is, whether the team is on top of it, whether the numbers can be trusted, what it costs, and what is needed from him.

## Home, top to bottom
| Part | What it shows | Source |
|---|---|---|
| Headline (red edge) | "2 high-risk recalls affect our drugs." + plain description; Class I explained in a "?" | Recalls, live 26 Nov |
| 5 key figures | 25 recalls on our drugs (of 126) · 2 high-risk · 36 side effects not on the label (12 of 13 drugs) · 1 of 61 reviewed (example) · 16 days since the last load | Live data + ledger |
| Drug grid (from C) | 13 drugs in 2 groups, each with recalls (● high-risk, ▲ moderate, low), strongest side effect in plain words + "≥ N×", ▲ caution with reason on hover, what it needs | Live data |
| What the data tells us | 5 insights, each with a link to its evidence | Computed from the live lists and the ledger |
| Decisions for you | Approve a daily load; confirm response times | Open decisions |

## Kept from A
Rail, strip, palette, type tokens, all inner screens and their routes. Requirement codes removed. Officer voice changed to team voice.

## Plain names in the grid
Some reactions got a shorter plain name for the grid only: trigemino-cardiac reflex → "Sudden slow heart rate"; shrinking lung syndrome → "Lung shrinking (rare)"; cardio-respiratory distress → "Heart and breathing distress"; diabetic metabolic decompensation → "Blood sugar out of control". The medical term stays on the detail screen.
