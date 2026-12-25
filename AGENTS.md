# AGENTS.md — SetupKit

Rules for any coding agent (Antigravity, Claude Code, Codex, Cursor,
OpenCode) working in this repo. Read this file before your first edit.
Product spec: `docs/BLUEPRINT.md`. Design law: `docs/DESIGN.md`.
Host workflow: `docs/ANTIGRAVITY.md`. Task list: `docs/TASKS.md`.
Copy-paste prompts: `docs/PROMPTS.md`.

If this file conflicts with `docs/BLUEPRINT.md` or `docs/DESIGN.md`, stop and ask
the owner. Do not silently pick one.

## What SetupKit is

**SetupKit — Every app. Official source. One setup.**
Discover any official, FOSS or GitHub app, add it to a kit, get one
transparent command/script for Windows, macOS or Linux. Free, no
sign-up to get value.

Remake stack (locked): Next.js + TypeScript strict (App Router),
Tailwind + shadcn/ui copy-in components on Radix primitives,
catalog-as-code (curated YAML -> generated `catalog.json`),
Pagefind search first, Vitest + Playwright + axe + Lighthouse CI.
Supabase only in Phase 4 (accounts/public kits/admin), never for the
anonymous core. Full detail: `docs/BLUEPRINT.md` §6.

Current live site (old Vite build) is reference only. Do not port its
bugs: inconsistent counts, broken request-app link, thin Linux catalog,
badge/mode/export state leaks, blank icons.

## The four principles (Karpathy guidelines)

Source: multica-ai/andrej-karpathy-skills (MIT), derived from Andrej
Karpathy's observations on LLM coding pitfalls. Checked 25 Dec 2026.

1. **Think before coding.** Don't assume. Don't hide confusion.
   Surface tradeoffs. State assumptions explicitly; if a requirement
   has two readings, present both and ask; if a simpler approach
   exists, say so before building the complex one; if confused, name
   what is unclear and stop.
2. **Simplicity first.** Minimum code that solves the problem.
   Nothing speculative. No feature beyond the task, no abstraction
   for single-use code, no configurability nobody requested, no error
   handling for impossible states. If 200 lines could be 50, rewrite
   before submitting.
3. **Surgical changes.** Touch only what you must. Clean up only
   your own mess. Do not improve adjacent code, comments or
   formatting. Match existing style. Mention unrelated dead code,
   do not delete it. Every changed line traces to the task contract.
4. **Goal-driven execution.** Define success criteria. Loop until
   verified. Convert tasks into checkable goals:
   `[step] -> verify: [check]`. "Make it work" is not a criterion.

These bias toward caution over speed. Trivial typo fixes do not need
the full ceremony; everything else does.

## The six invariants (Gravitas)

Source: udaysharmadev/Gravitas (MIT), checked 25 Dec 2026. Enforced
by the Gravitas skill/hooks where installed (see `docs/ANTIGRAVITY.md`);
where not installed, follow manually. Gravitas is a research preview:
its workflow is adopted, its performance claims are not assumed.

1. **Ground before editing.** Read every file you will change, plus
   its callers, before changing it. Never edit a file you have not
   opened this session. Never invent an API, package ID, component
   prop or library feature — find it in the codebase, the catalog,
   or the official docs first.
2. **Keep changes in scope.** Each task declares an allowed write
   scope (exact paths). Writing outside it needs a new contract.
3. **Verify the task.** Every acceptance criterion needs a fresh
   PASS from its assigned validator, run after the last relevant
   edit. Evidence from before your last change is stale.
4. **Learn from failures.** Never retry an identical failed action.
   Change diagnosis, context or strategy first, and say what
   changed. Two failed attempts at the same approach = stop, report.
5. **Satisfy the contract.** Done = criteria pass with evidence,
   not "code looks finished". Self-review is not verification.
6. **Mark uncertainty.** Missing/unverifiable evidence is reported
   as UNVERIFIED, never as a pass. Separate observed from inferred.

## Task contract (required before any edit)

```text
TASK:         <one sentence, from docs/TASKS.md>
OBJECTIVE:    <user-visible outcome>
WRITE SCOPE:  <exact files/dirs you may modify>
READ FIRST:   <files you will inspect before editing>
CRITERIA:     <numbered, each independently checkable>
VALIDATORS:   <exact command or manual check per criterion>
OUT OF SCOPE: <nearby things you will NOT touch>
ROLLBACK:     <how this change is undone; usually one git revert>
```

No contract, no edit. Vague instruction ("make it premium") -> convert
to a contract, get owner approval on the contract, then code. One task
at a time; finish or explicitly park before starting the next. One
change per task; verify before the next change.

## Action policy

| Level | Meaning | Examples | Rule |
|---|---|---|---|
| none | read-only | `git status`, `rg`, reading files | always allowed |
| write | named file change in scope | edit a named source file | inside contract scope |
| mutation | execution, possible side effects | tests, build, dev server, ingest | when named in contract |
| destructive | deletion, blind overwrite, infra change, running fetched code | `rm`, `git reset --hard`, `curl \| sh`, force push, DB migration on prod | owner approval first, every time |

Never commit secrets. Never push, publish, deploy or change repo
settings/metadata unless the task explicitly says so. Never run a
generated install script on the owner's machine to "test" it; test
generation with golden files, test scripts only in a VM/sandbox the
owner names.

## Product invariants (never break)

1. **Verified IDs only in scripts.** Only allow-listed package IDs
   from the catalog enter a command/script. Raw repo names, README
   text or user search text never enter a shell command.
2. **Tiers never mix silently.** A Verified Install (in command) ·
   B Official Direct (manual checklist) · C GitHub Discovery (badged,
   excluded from scripts until promoted) · D Dev Package (separate
   section). See `docs/BLUEPRINT.md` §4.2.
3. **Official source or label it.** No re-hosted installers, no
   download portals, no bundled offers, no fake "official" links.
4. **Counts derived, never typed.** Every number on the site comes
   from one catalog function at build time.
5. **Unknown stays unknown.** Size, version, rating, dates: if not
   from a checked source, leave empty. Never invent catalog data.
6. **No account wall.** Kit, script and share link work anonymously.
7. **Manual is honest.** No safe automation -> manual checklist with
   official link + reason. Never fake a command.
8. **Sponsors never buy rank.** Sponsored = labelled, excluded from
   "best" ordering. No paid ranking, ever.

## Design law (summary — full law in docs/DESIGN.md)

Premium = clean, faithful, proper. **Zero AI slop.**

Banned: decorative gradients, glow/neon orbs, glassmorphism panels,
mascot hero, dashboard-card clutter, floating capsule nav, bento-grid
for its own sake, stock/AI imagery, emoji as UI icons, arbitrary pixel
values, hardcoded hex in components, div-soup modals/menus.

Required: semantic design tokens (CSS variables, OKLCH), one accent,
semantic trust colours with text labels, real app icons with initial-
tile fallback (never blank), tabular numbers, mono only for
commands/IDs, 4px spacing scale, visible focus, WCAG 2.2 AA,
reduced-motion support, mobile bottom kit bar, no horizontal scroll,
no layout shift from icons. Use shadcn/Radix components where one
exists; never hand-roll dialog/menu/select/combobox.

Screenshot-judge every UI task at desktop + mobile width before
calling it done. If it would not sit comfortably beside Linear /
Flathub / GetFoss shelves, it is not done.

## Code law

- TypeScript strict. No `any` in production code; `unknown` + Zod at
  every external boundary (catalog ingest, API input, URL kit state).
- Server Components by default; client islands only for search/kit/
  interactive controls. Static/ISR for catalog pages.
- Script generator is a pure function: same kit + options =
  byte-identical output, locked by Vitest golden files.
- One component, one job. Variants via cva; class merge via `cn()`.
  No prop-monster components; compose.
- Dependencies: justify each new one in the contract (size, licence,
  maintenance, why existing deps cannot do it). Lockfile committed.
  Pin GitHub Actions to commit SHA; minimum workflow permissions.
- Errors: fail closed, plain-language user message, no stack traces
  or secrets in UI/logs. Per-app failure never kills a whole kit.

## Verification law

Run after the last edit, report exact commands + results:

```bash
pnpm typecheck        # tsc --noEmit, strict
pnpm lint             # Biome (lint + format check)
pnpm test             # Vitest unit + golden files
pnpm build            # Next.js production build, zero warnings goal
pnpm test:e2e         # Playwright critical flows (when UI changed)
pnpm check:catalog    # catalog validator (when catalog changed)
```

Plus, for UI tasks: desktop + mobile screenshots, keyboard walk
(Tab/Shift+Tab/Enter/Escape), axe check, dark + light.
For catalog tasks: ID existence, URL alive, tier rules, count snapshot.
Flaky test = quarantine + report same day; never retry-until-green
and call it verified.

## Reporting law

Every task report, in this order:

1. **Verdict** — done / partially done / blocked, one line.
2. **Evidence** — validators run after last edit, with results.
3. **Changed** — files, and what each change traces to in contract.
4. **Unverified** — what could not be checked, named plainly.
5. **Next** — the single next task, or the decision needed.

Never say "final", "perfect", "world-class" or "100% sure" about
unverified work. Name the riskiest part and the exact test for it.
