---
name: release-check
description: Pre-launch and release verification for SetupKit. Use before any deploy, publish or public share.
---

# Release check

1. Exact commit identified; CI green on that commit (typecheck,
   lint, unit, build, e2e, catalog, Lighthouse, axe).
2. Counts derived and snapshot-matched; no placeholder/dead links;
   trust/privacy/about accurate; changelog updated.
3. Security: secret scan clean, Dependabot/CodeQL triaged, CSP and
   headers present, rate limits on submit/API, env vars set without
   values in repo.
4. Performance budgets met on home/app/kit templates; screenshots
   desktop+mobile light+dark inspected.
5. Rollback plan named (previous deploy/commit). Report Verdict /
   Evidence / Unverified. Deploy only on explicit owner instruction.
