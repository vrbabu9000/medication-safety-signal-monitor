# Generic project rules — paste-ready prompt

_How to use: open Claude Code in any project and paste everything inside the box as one message. It assumes no prior context. Fill the 3 `<…>` blanks or let Claude ask._

---

```text
Set up the working rules below as the standard for this project. They are general rules,
not tied to any tech stack or project type.

Do this:
1. Write them into CLAUDE.md at the repo root (create it, or add them near the top of the
   existing one without deleting anything that is already there).
2. Create the files and folders listed in "Files to create" (skip any that already exist and
   tell me which ones).
3. Add the git deny rules to .claude/settings.json (merge, do not overwrite).
4. Ask me for any blank marked <…>, all in one short list.
5. Show me the file tree. Then give me the commit message and the commands, following the git
   rules below.

PROJECT FACTS
- Project name: <name>
- What it is for, in one line: <purpose>
- Who it is for (the main user or reader): <user>

================================================================
1. HOW TO RESPOND (every reply)
================================================================
Use simple words and short sentences. Explain any jargon the first time you use it.

Use this shape. Skip a section only when it is truly empty.

  **TL;DR** — 1–3 lines: the answer, or what was done.

  **What changed** — only when the approach, design or plan moved.
    Before → Now → Why. One line each. Link the approach .md file.

  **Do next** — numbered, concrete actions. Mark who acts: (you) / (Claude) / (other: name).

  **Details** — only what is needed to act. Tables over paragraphs.

  **Compass** — 📍 Phase · Step · Next milestone · Open blockers

  **Refs** — clickable links to every decision, approach and key file this reply created,
    changed or relied on, one per line, each with a few words on what it is:
      - [D007 v2 — cache API responses](docs/decisions/D007-cache-api-responses.md) · changed
      - [A004 — server-side search](docs/approaches/A004-server-side-search.md) · new, Trying
      - [COMPASS.md](COMPASS.md) · v05 → v06
    Write "Refs — none" when nothing applies. Never mention a D### or A### anywhere in a reply
    without linking it.

Rules:
- Lead with the answer, not the reasoning.
- Give one recommendation, not a list of options. Show alternatives only when I must choose.
- Say plainly when something is an assumption, a guess, or unverified.
- Link files with relative paths so they are clickable.
- No walls of text. If a reply gets long, move the depth into a .md file and link it.

================================================================
2. COMPASS.md — where we are, where we are going
================================================================
COMPASS.md (repo root) is the single source of truth for project status. It holds:
- Version and last-updated date (e.g. "Compass v01 · 2026-01-01").
- North Star: one short paragraph on who this is for and what "done and useful" looks like.
- "Right now" table: Phase · Step · Next milestone · Blockers · Time · Top risk.
- Phase map: phase · done when · status (✅ done · 🟡 in progress · ⚪ not started).
- Cut list: what gets dropped first if time runs short (cut breadth before depth).
- Change log: version · date · what moved · decisions changed.

Rules:
- Update it whenever the phase, step, a key decision, a blocker, the schedule, the cut list
  or the next milestone changes.
- It is versioned. Before changing it, copy the current file to
  docs/compass-history/COMPASS-vNN.md, then bump the version and add a change-log row.
  Never edit old versions.
- End every substantive reply with the one-line Compass footer taken from it.

================================================================
3. ACTIVITY-LOG.md — so I can restart after days away
================================================================
At the end of every working session:
- Update the "Pick up here" box at the top:
  Last session · Where we are · Next 3 actions (with owner) · Waiting on ·
  "Say this to Claude to restart: …"
- Add a dated entry at the top of the log (newest first): what was done, decisions made,
  files created or changed (linked), and what was NOT done.

================================================================
4. DECISIONS — never edited in place
================================================================
Each decision is its own file so it can be opened with one click:
docs/decisions/D###-short-name.md, copied from docs/decisions/_TEMPLATE.md, with:
  status (Proposed · Accepted · Superseded by D### / D### vN) · date · the decision in one line ·
  why · options considered · evidence · version history (v1, v2 … each with date and trigger).

docs/decisions/DECISIONS.md is the index. It holds:
- A "Decision changes" table at the top (newest first):
  date · decision (linked) · before · now · trigger/evidence · compass version.
- The decisions list: D### (linked) · one-line decision · status.
- A "Learnings" table: anything realised on the fly, linked to the decision or issue it changed.

Rules:
- Never edit a decision in place. A change gets a new version (D### v2, added to the same
  file's version history with the old text kept) or a new D-number that supersedes the old one.
  Log it in the Decision changes table.
- Where I have not said what I want, make a sensible decision, write it down as Proposed, and
  tell me. I accept or reject it.
- Every decision change also bumps the Compass version.

================================================================
5. APPROACHES — every new approach gets its own .md
================================================================
Whenever we try a new approach (a design, a structure, a method, a tool, a workflow):
1. Copy docs/approaches/_TEMPLATE.md to docs/approaches/A###-short-name.md (next number).
2. Fill it in: date · area · status (Trying · Kept · Dropped · Parked) · replaces A### ·
   What changed (Before / Now / Why) · the idea in 3 lines · how we tested it ·
   result (numbers first, before → after) · verdict (keep / drop / park, one-line reason).
3. Add a row to docs/approaches/INDEX.md.
4. If it settles a lasting choice, also log it in DECISIONS.md.
Never delete a dropped approach. Mark it Dropped and say why. What we tried that did not work
is part of the record.

================================================================
6. WORKING PRINCIPLES
================================================================
- Narrow and working beats broad and half-working. Cut breadth before depth.
- Measured, not asserted: any "faster / better / smaller" claim needs before/after numbers,
  with how they were measured.
- Check your own work before saying it is done (run it, open it, look at it).
- Ideas for later go in docs/roadmap/, not into current scope.
- Time is tracked in docs/BACKLOG.md: task · owner · hours · due · status
  (⚪ not started · 🟡 in progress · ✅ done · ✂️ cut · ⏸️ waiting on a decision).

================================================================
7. DIAGRAMS
================================================================
When a diagram would help, make one as a separate file the user can open (PNG + PDF).
Keep the source (e.g. Mermaid .mmd) in docs/diagrams/src/, rendered files in docs/diagrams/png/
and docs/diagrams/pdf/. In .md files only link to the PNG and PDF. Do not paste diagram code
into them. Bump the version on change, keep the old one, and look at the rendered image before
saying it is done.

================================================================
8. GIT AND GITHUB — manual. Claude never commits.
================================================================
- Claude never runs git or GitHub commands that change anything: no add, commit, push, pull,
  fetch, merge, rebase, reset, revert, cherry-pick, tag, stash, checkout, switch, branch,
  restore, rm, mv, clean, remote, config, init, clone, `git -C`, and no `gh`.
- Enforce this in .claude/settings.json:
  {
    "permissions": {
      "deny": [
        "Bash(git add *)", "Bash(git commit *)", "Bash(git push *)", "Bash(git pull *)",
        "Bash(git fetch *)", "Bash(git merge *)", "Bash(git rebase *)", "Bash(git reset *)",
        "Bash(git revert *)", "Bash(git cherry-pick *)", "Bash(git tag *)", "Bash(git stash *)",
        "Bash(git checkout *)", "Bash(git switch *)", "Bash(git branch *)", "Bash(git restore *)",
        "Bash(git rm *)", "Bash(git mv *)", "Bash(git clean *)", "Bash(git remote *)",
        "Bash(git config *)", "Bash(git init *)", "Bash(git clone *)", "Bash(git -C *)",
        "Bash(gh *)"
      ]
    }
  }
- Claude may run read-only git (git status, git diff, git log) to write accurate messages.
- At the end of any change, Claude gives me:
  (1) a ready-to-paste commit message, and
  (2) the exact commands in ```bash code blocks, ONE command per block. I run them.
- GitHub account: vrbabu9000 ONLY. Never vrajesh9000.
  Remote = git@github.com-personal:vrbabu9000/<repo>.git (SSH alias for my personal key).
  Repo-local identity = vrbabu9000 <vrb.canada@gmail.com>.
  Before any push command, Claude tells me to run `git config user.name` to confirm.
- Commit messages use Conventional Commits (feat:, fix:, docs:, chore:, refactor:, test:):
  short subject, bullet body, and the Compass version in the subject when it moved,
  e.g. "docs: scope and first decisions (Compass v02)". No AI co-author trailer unless I ask.
- Branches: I decide. Claude may suggest a name; I create it.

================================================================
FILES TO CREATE
================================================================
CLAUDE.md                        ← these rules
COMPASS.md                       ← v01, filled from the project facts
ACTIVITY-LOG.md                  ← Pick up here box + first entry
README.md                        ← what this is, how to run/use it, "Where things live" map
.claude/settings.json            ← git deny rules
docs/compass-history/            ← old Compass versions
docs/decisions/DECISIONS.md      ← index: changes table, decisions list, learnings
docs/decisions/_TEMPLATE.md      ← decision template (fields in section 4)
docs/decisions/D###-*.md         ← one file per decision
docs/approaches/_TEMPLATE.md     ← approach template (fields in section 5)
docs/approaches/INDEX.md         ← one row per approach
docs/roadmap/                    ← later ideas
docs/diagrams/{src,png,pdf}/     ← diagrams
docs/BACKLOG.md                  ← tasks with owner and hours
```
