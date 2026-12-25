---
trigger: model_decision
description: Use for auth, API routes, ingest fetching, submit checker, admin, secrets, dependencies, CI workflows, or any user-supplied URL/input handling in SetupKit
---

# Security rule

Full contract: docs/BLUEPRINT.md §18 (OWASP-mapped).

- Zod-validate every external input (API, URL kit state, ingest,
  submit form). Fail closed; plain-language errors; no stack traces.
- XSS: React escaping default; markdown/README sanitised, no raw
  HTML; SVG icons sanitised or img-only; CSP nonces in production.
- SSRF: fetch allow-listed hosts only; block private/link-local
  ranges; timeouts + size caps; never fetch arbitrary user URLs.
- Authz server-side on every request, deny by default; rate-limit
  submit/API; admin actions audited (Phase 4).
- Supply chain: lockfile, Dependabot, CodeQL, secret scanning,
  GitHub Actions pinned to SHA with least permissions. New
  dependency justified in contract (size/licence/maintenance).
- Secrets in env only, never repo/logs/client bundle. Destructive
  actions need owner approval every time (AGENTS.md action policy).
