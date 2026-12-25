# SetupKit Agent Pack — how to use

World-class guided-coding pack for building the SetupKit remake in
Google Antigravity (also works with Claude Code / Codex / Cursor /
OpenCode). Created 25 Dec 2026.

## Files

| File | What it is | Where it goes |
|---|---|---|
| `AGENTS.md` | Always-on agent law: Karpathy 4 principles, Gravitas 6 invariants, task contract, product/design/code/verification law | Repo root |
| `GEMINI.md` | Antigravity-specific workflow, rules/skills mechanics, budgets | Repo root |
| `BLUEPRINT.md` | Complete product + architecture spec: competitors, tiers, routes, data model, ingest, security, SEO, phases | Repo root (read on demand) |
| `DESIGN.md` | Design/UX law: tokens, components, anti-slop bans, accessibility, screenshot gates | Repo root (read on demand) |
| `ANTIGRAVITY.md` | Setup: Gravitas install, rules/skills layout, tool stack, session workflow | Repo root |
| `TASKS.md` | Ordered task list T0–T24 with scope, criteria, validators, stop gates | Repo root |
| `PROMPTS.md` | Copy-paste prompt for every task + fix prompts | Repo root |
| `.agents/rules/*.md` | Scoped Antigravity rules with valid trigger front matter | Repo `.agents/rules/` |
| `.agents/skills/*/SKILL.md` | On-demand procedures: task, catalog-verify, design-review, release-check | Repo `.agents/skills/` |

Note: the file is `AGENTS.md` (plural) because that is what
Antigravity and other agents actually load. A file named `AGENT.md`
would be ignored.

## Install into the SetupKit repo

1. Copy everything in this pack to the repo root, keeping the
   `.agents/` folder structure.
2. Install Gravitas core skill (ANTIGRAVITY.md §2) and run its doctor.
3. Open the repo in Antigravity. First prompt: use PROMPTS.md
   "Session start" prompt. It forces grounding + contract before code.
4. Work TASKS.md in order. One task, one contract, fresh evidence,
   stop at every gate marked OWNER GATE.

## Non-negotiables baked into this pack

- Think before coding, simplicity first, surgical changes,
  goal-driven execution (Karpathy).
- Ground before editing, scope, fresh evidence, learn from failures,
  satisfy the contract, mark uncertainty (Gravitas).
- Verified package IDs only in scripts; tiers never mix silently;
  counts derived; unknown stays unknown; no account wall.
- Zero AI slop: no decorative gradients/glow/glass/mascot/bento
  clutter; tokens, Radix/shadcn components, WCAG 2.2 AA,
  screenshot-judged at desktop + mobile.
- Start Phase 0 after the 28 Dec 2026 TOC exam. Exams first.
