# ANTIGRAVITY.md — guided coding in Google Antigravity

How Priyanshu + agent run this build. Checked against Antigravity
rules/skills docs and Gravitas repo on 25 Dec 2026. Product behaviour
changes; if Antigravity docs disagree with this file, docs win and
this file gets updated in the same task.

## 1. One-time setup (owner)

1. Copy this pack into the SetupKit repo root (keep `.agents/`).
2. Open the repo folder in Antigravity as the workspace. Rules files
   must sit at workspace root or a parent up to repo root —
   Antigravity does not look in subfolders for root rules.
3. Install Gravitas core skill:

   ```bash
   npx skills add udaysharmadev/Gravitas --skill gravitas --agent antigravity --yes
   python3 .agents/skills/gravitas/scripts/doctor.py
   ```

   Optional native hooks (stronger enforcement, owner decision):

   ```bash
   git clone --depth 1 https://github.com/udaysharmadev/Gravitas.git
   cd Gravitas && bash scripts/build-native-bundle.sh
   agy plugin install "$PWD/dist/gravitas-antigravity"
   agy plugin validate "$PWD/dist/gravitas-antigravity"
   ```

   Gravitas is MIT, research preview. Adopt its invariants/contract/
   evidence workflow; do not assume unmeasured performance claims.
   Hooks are workflow controls, not a sandbox.
4. Karpathy guidelines are already baked into `AGENTS.md` (source:
   multica-ai/andrej-karpathy-skills, MIT). No separate install
   needed; do not duplicate them into GEMINI.md.
5. Verify loading: start a session, ask the agent to list the rules
   and skills it can see. Missing rule = check front matter trigger
   spelling and folder level before blaming the model.

## 2. Rules vs skills (do not mix them up)

| Kind | Test | Location | Loading |
|---|---|---|---|
| Rule | Constraint that must always hold ("verified IDs only") | `AGENTS.md`, `GEMINI.md`, `.agents/rules/*.md` | Always on / trigger |
| Skill | Procedure for one kind of task ("verify a catalog app") | `.agents/skills/<name>/SKILL.md` | On demand by description |
| Spec | Product/design truth | `docs/BLUEPRINT.md`, `docs/DESIGN.md`, `docs/TASKS.md` | Read when task names it |

Budgets: 24,000 bytes per rule file, ~20,000-token shared rules
budget, separate budget for skills/tools. Symptom of overflow:
rules silently demoted/truncated. Fix by moving detail to spec/skill,
never by shrinking the law into vague slogans.

This pack's scoped rules:
- `.agents/rules/catalog-safety.md` — glob on data/catalog paths
- `.agents/rules/design-law.md` — glob on component/style paths
- `.agents/rules/security.md` — model_decision for auth/API/ingest

Skills in this pack: `setupkit-task` (contract workflow),
`catalog-verify`, `design-review`, `release-check`.

## 3. Session workflow (every session)

1. **Ground.** Agent reads AGENTS.md + task's docs/BLUEPRINT.md /
   docs/DESIGN.md section + READ FIRST files. It reports current state from
   `git status` / `git log -5`, not from memory of last session.
2. **Contract.** Agent writes the task contract. Owner approves
   contract for any non-trivial task. `/plan` first for wide changes.
3. **One change.** Implement the smallest slice that satisfies one
   criterion group. No drive-by refactors, no "while I'm here".
4. **Verify fresh.** Validators run after last edit. UI = screenshots
   desktop+mobile, light+dark, keyboard walk. Data = catalog check.
5. **Report.** Verdict / Evidence / Changed / Unverified / Next.
   Stop at OWNER GATEs in docs/TASKS.md. Do not start the next task
   unasked after a gate.
6. **Commit** only when owner asks or task contract says so; one
   task = one commit, message names task ID + outcome.

Model routing: strongest reasoning model for plan/architecture/
review/verification; faster model only to execute an approved
mechanical plan. If the fast model hits ambiguity, it stops and
escalates — it does not guess.

## 4. Tool stack the agent may use

| Need | Tool | Rule |
|---|---|---|
| Search code | `rg`, repo file read | Ground before editing; cite file:line in plan |
| Package/docs truth | Official docs, manager indexes (winget/Homebrew/Flathub) | Never invent IDs/APIs; record source + date |
| UI components | shadcn CLI copy-in, Radix, Lucide | Own the code; strip slop from any registry block |
| Tests | Vitest, Playwright, axe, Lighthouse CI | Gates, not warnings |
| Lint/format/types | Biome, `tsc --noEmit` strict | Zero new errors |
| Security | Dependabot, CodeQL, gitleaks, Zod boundaries | See docs/BLUEPRINT.md §18 |
| Browser evidence | Antigravity browser/screenshots | Drive real flows, not just render |
| Catalog ingest | GitHub Actions scripts in `scripts/` | Diff/PR output, never silent main push |

New dependency/tool = justify in contract: purpose, size, licence,
maintenance, alternative considered. No tool installs itself into
the owner's global config without owner approval.

## 5. Failure protocol

- Validator fails: read the actual error, state diagnosis, change
  strategy. Identical retry is banned (Gravitas invariant 4).
- Two failed attempts at same approach: stop, report attempts +
  evidence + options. Owner decides.
- Blocked by missing info/access: name exactly what is needed and
  what work can continue without it. Continue independent work.
- Scope pressure ("also fix X"): park X as a new task in docs/TASKS.md
  notes; finish current contract first.
- Context running long: write state into the task report / docs/TASKS.md
  checkbox notes before compaction loses it. Next session grounds
  from repo + files, not chat memory.

## 6. What "world class" means here

Not more features. It means: every claim evidenced, every pixel
token-driven and screenshot-judged, every package ID verified,
every script deterministic and golden-tested, every task scoped
and reversible, and honest UNVERIFIED labels where proof is missing.
That is the bar. Anything less gets sent back.
