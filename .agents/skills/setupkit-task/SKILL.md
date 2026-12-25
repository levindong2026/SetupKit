---
name: setupkit-task
description: Run any SetupKit build task with contract, scope, fresh evidence and owner gates. Use at the start of every coding task in this repo.
---

# SetupKit task workflow

1. Ground: read AGENTS.md, task section in docs/BLUEPRINT.md /
   docs/DESIGN.md, READ FIRST files; `git status`, `git log -5`.
2. Contract: TASK / OBJECTIVE / WRITE SCOPE / READ FIRST /
   CRITERIA / VALIDATORS / OUT OF SCOPE / ROLLBACK. Owner approves
   non-trivial contracts before edits.
3. Implement smallest slice; surgical changes; no drive-by edits;
   no new dependency without justification.
4. Verify fresh after last edit: typecheck, lint, tests, build,
   plus task validators (screenshots UI / catalog check data).
5. Report: Verdict / Evidence / Changed / Unverified / Next.
   Stop at OWNER GATEs. One task = one commit when owner asks.
