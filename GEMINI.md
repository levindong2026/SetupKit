# GEMINI.md — SetupKit (Antigravity-specific)

Shared project law lives in `AGENTS.md`. This file adds only
Antigravity/Gemini workflow rules. If they conflict, stop and ask.

## Before every task

1. Read `AGENTS.md`, then the relevant `docs/BLUEPRINT.md` / `docs/DESIGN.md`
   section, then every file in the task's READ FIRST list.
2. Write the task contract (AGENTS.md format). For anything with
   many steps or wide changes, start with `/plan` and get the plan
   approved before editing.
3. Confirm write scope. Files outside scope are read-only this task.

## Antigravity mechanics (checked 25 Dec 2026)

- Rules: root `AGENTS.md` / `GEMINI.md` are always on, no front
  matter. Modular rules in `.agents/rules/*.md` MUST start with YAML
  front matter with a valid `trigger`
  (`always_on | model_decision | glob | manual`, snake_case exactly)
  or Antigravity silently drops the file. Only one folder level is
  scanned.
- Skills: `.agents/skills/<name>/SKILL.md` with `description` front
  matter saying what it does and when to use it. Loaded on demand —
  procedures go in skills, constraints go in rules.
- Budgets: 24,000 bytes per rule file; ~20,000-token shared rules
  budget. Keep always-on files lean; push detail into docs/BLUEPRINT.md /
  docs/DESIGN.md / skills. This pack is sized for those budgets — do not
  paste docs/BLUEPRINT.md into AGENTS.md.
- Legacy Markdown workflows are deprecated; use skills.
- Model choice: strongest reasoning model for planning, architecture,
  code review and final verification; faster model only for executing
  an already-approved, mechanical plan. Never let a fast model make
  an unreviewed architecture/design decision.

## Gravitas in Antigravity

Install (owner runs once, see docs/ANTIGRAVITY.md):

```bash
npx skills add udaysharmadev/Gravitas --skill gravitas --agent antigravity --yes
python3 .agents/skills/gravitas/scripts/doctor.py
```

Where Gravitas hooks are active, obey their denials: a denied action
means fix the contract/scope, never route around the hook. Where not
installed, follow the six invariants manually (AGENTS.md).

## Evidence, Antigravity style

- Use Artifacts/screenshots for UI evidence: desktop + mobile,
  light + dark, before/after when changing existing UI.
- Browser verification: drive the real flow (preset -> kit -> switch
  OS -> copy command; add Tier C app -> confirm excluded from
  command). A screenshot of a page you did not interact with is not
  flow evidence.
- Terminal evidence: paste exact validator commands and outcomes.
  Evidence must post-date the last edit or it is stale.
- End every task with the AGENTS.md reporting format. Mark anything
  you could not verify as UNVERIFIED.
