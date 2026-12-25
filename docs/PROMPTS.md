# PROMPTS.md — copy-paste prompts for Antigravity

Use one prompt per task. Replace `<...>` before sending. Every prompt
assumes AGENTS.md/GEMINI.md are loaded; if the agent cannot list the
rules it sees, fix setup first (docs/ANTIGRAVITY.md §1).

## Session start (every session)

```text
Ground yourself before any edit. Read AGENTS.md, GEMINI.md, and the
docs/BLUEPRINT.md + docs/DESIGN.md sections for task <T?> in docs/TASKS.md.
Run git status and git log -5. Report: (1) current repo state from
evidence, (2) the task contract for <T?> in AGENTS.md format,
(3) assumptions and anything unclear. Do not edit files until I
approve the contract.
```

## Generic task prompt (T0–T24)

```text
Task <T?> from docs/TASKS.md: <task title>.
Follow AGENTS.md law: Karpathy 4 principles, Gravitas 6 invariants,
task contract first, one change, surgical scope.
Write scope: <exact paths>. Out of scope: everything else.
Read first: <files>. Criteria: <numbered, checkable>.
Validators: <exact commands/checks>.
Implement the smallest slice that satisfies the criteria. No new
dependency without justification in the contract. No AI slop
(docs/DESIGN.md bans). After your last edit, run validators fresh and
report in AGENTS.md format: Verdict / Evidence / Changed /
Unverified / Next. Stop at the OWNER GATE if this task has one.
```

## UI task add-on (paste with any UI task)

```text
Design law: docs/DESIGN.md. Tokens only, no hardcoded hex/arbitrary
values, shadcn/Radix primitives, one primary CTA, 5 states per
interactive component, WCAG 2.2 AA, reduced-motion respected.
After implementation, screenshot desktop 1440 + mobile 390,
light + dark, plus the changed interactive state. Keyboard-walk
the flow. Compare against docs/DESIGN.md and the approved prototype.
If any banned slop pattern appears, remove it before reporting.
```

## Catalog task add-on

```text
Catalog law: verified IDs only, tiers never mix silently, counts
derived, unknown stays unknown. Every new/changed app needs source
+ verified_at or an explicit unverified flag. Run pnpm check:catalog
and show the count diff per OS/tier. Tier C must be proven excluded
from generator output by test, not by claim.
```

## Generator task add-on

```text
Generator law: pure, deterministic, golden-file locked. Show me the
exact generated command/script/manifest/manual output for the test
kit before calling it done. Tier B/C exclusion, per-app failure
continuation, header with catalog version, and mode warnings are
criteria, not nice-to-haves.
```

## Fix prompts

### Fix: agent broke something / regression

```text
Stop. Do not retry the same approach. Report: what changed
(git diff --stat), which validator now fails with exact output,
your diagnosis, and two repair options with tradeoffs. Wait for my
choice. Rollback option must be one git revert.
```

### Fix: design looks like AI slop

```text
This UI violates docs/DESIGN.md. List every banned pattern present
(gradient/glow/glass/bento/arbitrary values/hardcoded hex/div-soup/
emoji icons/fake counts). Remove them, rebuild with semantic tokens
+ Radix/shadcn primitives, one accent, real icons. Re-screenshot
desktop + mobile, light + dark. Do not add features to compensate.
```

### Fix: agent invented data/API/package ID

```text
You invented <thing>. Remove it. Replace only with a checked source:
official docs or manager index, with source + date recorded in the
catalog/code comment. If no checked source exists, leave it empty/
UNVERIFIED and say so. Then grep the diff for any other invented
values and report them.
```

### Fix: scope creep

```text
You touched files outside the contract scope: <list>. Revert those
changes only, keep in-scope work, re-run validators fresh, and park
the extra work as a proposed new task. Every changed line must trace
to the contract.
```

### Fix: stale evidence / claimed done without proof

```text
Your evidence predates your last edit / does not cover the criteria.
Re-run every validator now, after the final edit, and report exact
commands + results per criterion. Anything you cannot verify, mark
UNVERIFIED. Self-review does not count as verification.
```

## Review prompt (before merge/launch)

```text
Review this change as a hostile reviewer. Check: contract scope
(git diff --stat), Karpathy surgical rule, tier/catalog invariants,
docs/DESIGN.md bans, accessibility, security (XSS/SSRF/secrets/supply
chain), performance budgets, test quality (golden files meaningful,
not snapshot-rubber-stamped). List findings by severity with
file:line. Do not fix anything until I approve the fix list.
```

## Release prompt

```text
Run the release-check skill. Verify: CI green on exact commit,
catalog validator, Lighthouse/axe gates, link check, changelog
updated, counts derived, no placeholder/dead links, privacy/trust
pages accurate, rollback plan named. Report Verdict / Evidence /
Unverified. Do not deploy until I say deploy.
```
