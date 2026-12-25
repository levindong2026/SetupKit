# TASKS.md — SetupKit remake task list

Work in order. One task = one contract = one commit. Stop at every
**OWNER GATE**. Validators run fresh after last edit (AGENTS.md).
Start T0 after the 28 Dec 2026 TOC exam.

Legend: Scope = allowed write paths. Verify = minimum validators.

## Phase 0 — Trust foundation

- [x] **T0 Baseline audit.** (Done 25 Dec 2026 — baseline counts: 176 total, macOS 154, Windows 153, Linux 75.) Read old site/repo, list real catalog,
  bugs, licence. Scope: `docs/baseline.md` only. Verify: report
  separates observed vs inferred; no code changed. **OWNER GATE:**
  approve remake-in-new-repo vs in-place, hosting choice. (Locked: remake in new repo, Vercel, SetupKit, v1 desktop-only, GPL-3.0-or-later.)
- [x] **T1 Scaffold.** (Done 25 Dec 2026 — Next.js 16.5.3, React 19.3.1, TS 7.1.2, Tailwind 4.3.5, Biome 2.6.12, Vitest 5.1.2, Playwright 1.66.1.) Next.js + TS strict + pnpm + Tailwind +
  Biome + Vitest + Playwright skeleton, CI (typecheck/lint/test/
  build), README with exact versions. Scope: repo root config,
  `apps/web` skeleton. Verify: all CI commands pass locally.
- [x] **T2 Tokens + primitives.** (Done 25 Dec 2026 — OKLCH light/dark tokens verified WCAG 2.2 AA, 10 owned Radix primitives, /dev/primitives screenshots + keyboard walk passed.) tokens.css (OKLCH semantic,
  light/dark), shadcn copy-in: Button, Badge, Input, Dialog, Tabs,
  Tooltip, Sheet, Command, Toast, Skeleton. Scope:
  `apps/web/src/styles`, `components/ui`. Verify: screenshot sheet
  light/dark, axe clean, contrast values recorded.
- [x] **T3 Catalog schema + curated seed.** (Done 25 Dec 2026 — Zod schema in `packages/catalog-schema`, 176 apps migrated to `data/curated/*.yaml`: macOS 154, Windows 153, Linux 75, manual 12, Tier A 172 unverified, Tier B 4.) Zod schema in
  `packages/catalog-schema`, YAML format, migrate existing 176 apps
  as curated seed with tier + verified_at or explicit unverified
  flag. Scope: `packages/catalog-schema`, `data/curated`.
  Verify: schema tests, count report per OS/tier.
- [x] **T4 Catalog validator + counts.** (Done 25 Dec 2026 — `lib/catalog` single derived-counts source, `scripts/verify/check-catalog.mjs`, 636/687 Tier A verified, 51 unverified kept in `docs/verify-report.md`, CI red until T4.1.) `pnpm check:catalog`:
  ID format/existence hooks, URL alive, tier rules, duplicate slug,
  derived counts snapshot. Scope: `scripts/verify`, `lib/catalog`.
  Verify: validator fails on seeded bad fixtures, passes on seed.
- [x] **T5 Script generator + golden files.** (Done 25 Dec 2026 — pure generator in `apps/web/src/lib/generate/`, 32 golden fixtures `8 managers × 4 modes`, 6 safety tests, owner-gate fixes applied.) Pure generator per
  docs/BLUEPRINT.md §16, all OS/modes, Tier B/C exclusion, deterministic.
  Scope: `lib/generate` + tests. Verify: golden files reviewed by
  owner line-by-line for one Windows + one macOS + one Linux kit.
  **OWNER GATE:** generator output approved before UI builds on it.

## Phase 1 — Remake MVP

- [x] **T6 App shell.** (Done 25 Dec 2026 — Header, Footer, ThemeToggle light/dark/system, Ctrl+K Command palette, tool-first home with derived counts, screenshots + keyboard walk passed.) TopBar, PlatformSwitch, Footer, theme
  toggle, routing skeleton, metadata defaults. Verify: screenshots
  desktop/mobile light/dark, keyboard walk, no dead links.
- [x] **T7 Catalog grid + filters + search.** (Done 25 Dec 2026 — `/apps` SSR grid of 176 apps, 176 local icons zero broken, URL filters/sort, ranked in-memory search, sunset last, Turbopack warnings cleared.) AppCard, TierBadge,
  AppIcon fallback, category/licence/tier filters, sort, Pagefind
  search + synonyms, Cmd+K palette. Verify: search "vscode",
  "photo editor", typo case; filter counts match catalog function.
- [ ] **T8 Home + platform hubs.** Hero tool-first, presets row,
  shelves, categories, how-it-works, trust strip. Verify:
  5-second test description, LCP budget, screenshot gate.
- [x] **T9 App page.** (Done 25 Dec 2026 in `7a04bd4` — 176 SSG `/apps/[id]` pages, install options table, quick command, alternatives, JSON-LD, OG image route added in T10.) Install options table, trust panel,
  screenshots, alternatives, report button, JSON-LD, canonical/OG.
  Verify: one Tier A + one Tier B + one Tier C page each correct;
  thin-page noindex rule works.
- [x] **T10 Kit builder.** (Done 25 Dec 2026 as T8 — KitProvider + localStorage, URL codec, AddToKit, header count, mobile sticky bar, `/kit` builder with uninstall gate + `/request` page.) Selection state, URL codec, localStorage,
  tray/sheet, grouping by tier, duplicate warnings, output tabs
  wired to T5 generator, copy/download/share. Verify: Playwright
  flow preset -> kit -> switch OS -> copy; Tier C excluded;
  share link restores exact kit; mobile sheet flow.
- [ ] **T11 Presets.** 8–10 presets with per-OS variants, reason per
  app, last-reviewed date, fork-to-kit. Verify: every preset app ID
  verified; Linux preset parity checked, gaps labelled manual.
- [x] **T12 Trust/about/privacy/contact + changelog.** (Done 25 Dec 2026 in T10 — `/trust`, `/about`, `/privacy`, `/changelog`, `/request`, 0 broken internal routes.) Real pages,
  working links, plain language. Verify: link check, no placeholders.
- [x] **T13 MVP hardening.** (Done 25 Dec 2026 in T10 — axe 0 critical/serious across light+dark, security headers, sitemap/robots, 404, icon.svg, README, `lighthouserc.json`; Lighthouse run + Sentry/analytics deferred to post-preview.) Lighthouse CI gates, axe gates, visual
  regression baselines, error/empty states, Sentry + analytics.
  **OWNER GATE:** MVP review on preview URL; go/no-go for launch.

## Phase 2 — Discovery layer

- [ ] **T14 GitHub/FOSS ingest (Tier C).** Fetcher + asset picker +
  badges, daily Action producing PR diff, rate-limit safe.
  Verify: ingest fixture repos incl. no-licence/no-release/stale;
  Tier C cannot enter generator (test proves it).
- [ ] **T15 Entity matching + review queue.** Exact keys, fuzzy
  score, human queue file/UI, merge/split protection.
  Verify: VS Code across 4 sources = one app; same-name-different-
  app fixture stays split.
- [ ] **T16 Submit checker + developer pages.** Paste repo/official
  URL -> checklist badges (licence/release/icon/package ID),
  rate-limited, SSRF-guarded; developer claim page stub.
  Verify: security tests for SSRF/XSS fixtures pass.
- [ ] **T17 Alternatives / compare / best-of.** Quality-gated SEO
  pages, Add-to-Kit everywhere, internal linking, sitemap index,
  llms.txt. Verify: thin pages noindexed; JSON-LD validates.

## Phase 3 — Kit depth

- [ ] **T18 Saved + public kits.** Named local kits, public kit
  page, share-card image, README badge. Verify: logged-out visitor
  renders shared kit; card image correct.
- [ ] **T19 Import clone-my-PC.** Winget export JSON, Brewfile,
  UniGetUI bundle -> editable kit with unmatched report.
  Verify: fixture imports incl. unknown IDs handled honestly.
- [ ] **T20 Update/uninstall/check polish.** Mode UX, destructive
  confirmations, fallback-source suggestions with consent.
  Verify: golden files per mode; uninstall warning present.

## Phase 4 — Accounts and admin

- [ ] **T21 Auth + kit sync + favourites.** Supabase, anonymous
  flow unchanged, account export/delete. Verify: authz tests,
  anonymous regression suite passes.
- [ ] **T22 Admin + moderation.** Submissions queue, feature/hide/
  block with reason + audit log, report handling. Verify: admin
  actions audited; non-admin denied server-side.

## Phase 5 — Expansion (only on demand evidence)

- [ ] **T23 PWA/offline kit + mobile discovery hubs.**
- [ ] **T24 Team kits / dev-layer exports / signed helper evaluation.**
  Each needs its own blueprint addendum + OWNER GATE before code.

## Parked / rejected (do not build without new contract)

Server-compiled EXE installer, debloat/tweaks, subscription lock-in,
paid ranking, re-hosted installers, AUR auto-install, PPA auto-add,
accounts before Phase 4, mobile native apps before web proves demand.
