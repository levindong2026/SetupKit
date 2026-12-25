# Reference Gap Audit: `refrence/getfoss` & `refrence/SetupKit` vs Current SetupKit

- **Date:** 2026-12-25
- **Mode:** Strictly read-only inspection of `refrence/getfoss` and `refrence/SetupKit` (no code changes made).
- **Current baseline:** `main` at `91bb361` — `176` curated apps (`172` Tier A, `4` Tier B, `662` verified options) + `100` Tier C GitHub discovery repos (`1,214` desktop assets, `23` matched / `77` unmatched).

---

## 1. Repository Profiles (Stack, Licence, Inventory)

### A. `refrence/getfoss` (GetFoss)
- **Stack:** npm workspaces (`apps/*`, `packages/*`), Next.js `^16.5.0` App Router, React `19.3.0`, TypeScript `^7.0.2`, Expo mobile app (`apps/mobile`), OpenNext Cloudflare adapter (`@opennextjs/cloudflare`), `react-markdown` + `remark-gfm`, DynamoDB (optional prod admin store) or local JSON.
  - Evidence: `refrence/getfoss/package.json:21-43`, `refrence/getfoss/apps/web/package.json:1-34`.
- **Licence (quoted verbatim from `refrence/getfoss/LICENSE:1-13`):**
  > `MIT License`
  > `Copyright (c) 2026 Nitheesh Rajendran and Setups Works`
  > `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:`
  > `The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.`
  - Compatible with SetupKit's **GPL-3.0-or-later** when copyright & MIT notice are preserved in `THIRD_PARTY.md`.
- **Routes & key files:**
  - Public site (`refrence/getfoss/apps/web/app/(site)/`): `/`, `/app/[owner]/[repo]`, `/categories`, `/category/[slug]`, `/platform/[slug]`, `/developer/[login]`, `/search`, `/submit`, `/guides`, `/guides/[slug]`, `/command-line`, `/agent-skills`, `/get-app`, `/sponsor`, `/about`, `/contact`, `/privacy`, `/terms`, `/refund`.
  - SEO/feeds: `sitemap.ts`, `robots.ts`, `manifest.ts`, `llms.txt/route.ts`, `llms-full.txt/route.ts`, `feed.xml/route.ts`, `.well-known/security.txt/route.ts`.
  - APIs (`apps/web/app/api/`): `check`, `config`, `more`, `releases`, `scan`, `sponsor/{order,verify,webhook}`, `stars`, `submit`, `suggest`, `track`, `translate`, plus mobile `v1/{apps,categories,developers,home,ping,search}`.
  - Admin (`apps/web/app/(admin)/admin/`): dashboard, `add`, `analytics`, `app-installs`, `apps`, `blocklist`, `integrations`, `security`, `sponsors`, `sponsorships`, `submissions`, `login`.
  - Libs (`apps/web/lib/`): `graphql.ts`, `github.ts`, `downloads.ts`, `llms.ts`, `ratelimit.ts`, `diskcache.ts`, `liveSearch.ts`, `ecosystems.ts`, `seo.ts`, `security.ts`, `i18n.ts`, `razorpay.ts`, `playstore.ts`.
  - Workflows: `.github/workflows/{android,deploy-aws,ingest}.yml`.

### B. `refrence/SetupKit` (Old SetupKit)
- **Stack:** pnpm `9.15.9` workspaces (`apps/web`, `packages/core`, `packages/cli`), Vite `^6.0.7` + React `^19.0.0` + `react-router-dom` `^7.0.0`, `motion` `^14.14.0`, TypeScript `^5.8.2`, Playwright `^1.51.0`.
  - Evidence: `refrence/SetupKit/package.json:1-29`, `refrence/SetupKit/apps/web/package.json:1-34`, `refrence/SetupKit/packages/cli/package.json:1-22`.
- **Licence (quoted verbatim from `refrence/SetupKit/LICENSE:1-2`):**
  > `GNU GENERAL PUBLIC LICENSE`
  > `Version 3, 29 June 2007`
  - `package.json:6`: `"license": "GPL-3.0-or-later"`. Same licence as current SetupKit.
- **Routes & key files:**
  - Pages (`refrence/SetupKit/apps/web/src/pages/`): `HomePage.tsx`, `AppPage.tsx`, `SetupPage.tsx`, `BestPage.tsx`, `ComparePage.tsx`, `GuidesPage.tsx`, `PrivacyPage.tsx`, `SponsorPage.tsx`, `NotFoundPage.tsx`.
  - Packages: `packages/core/src/{catalog,commands,importers,index,schema,url-state}.ts`, `packages/cli/src/index.ts`.
  - Workflows: `.github/workflows/{ci,verify-catalog}.yml`.

---

## 2. Feature Matrix

| Feature | `refrence/getfoss` | Old `refrence/SetupKit` | Current SetupKit | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Catalog size** | `591` total (`363` desktop) in `apps/web/data/catalog.json` | `176` curated YAML files in `catalog/` (recursive) | `176` curated (`662` verified options) + `100` Tier C discovery (`1,214` assets) | **have** (stronger verification; smaller discovery breadth than GetFoss) |
| **Search / filters** | Multi-tab Apps/Repos/Developers + platform + live ecosyste.ms lookup (`lib/liveSearch.ts`) | Client search box (`SearchBox.tsx`) | Ranked in-memory search (`/apps`, Ctrl+K) + URL filters/sort; `/discover` search + platform/category | **better** than old; **missing** developer/repo search |
| **App detail** | `/app/[owner]/[repo]`, release notes MD, release history popup, README screenshots, dev link | `AppPage.tsx` (SPA client meta) | 176 SSG `/apps/[id]` + 100 SSG `/discover/[id]`, install table, quick cmd, JSON-LD, OG image | **better** for Tier A trust; **missing** release notes MD & screenshots |
| **Screenshots / icons** | Real repo icons + README screenshots | Local icons (`src/lib/icons.ts`) | `176` local icons + initial-tile fallback; no app screenshots yet | **missing** app screenshots |
| **Kit / presets / share** | None (download-only) | Selection context + URL state + `ImportModal.tsx` (Brewfile/winget/etc.) | `/kit` URL codec + `localStorage` + 9 presets + Tier C manual-only + uninstall gate | **better** core UX; **missing** manifest import (`importers.ts`) |
| **Generator modes** | README-scraped install cmds (not verified) | `commands.ts` (939 lines): install/update/uninstall/check + manifests | Pure deterministic `generateKit` (`8 managers × 4 modes`), 32 golden files, `PACKAGE_ID_REGEX` | **better** (pure + tested + safer) |
| **Discovery / ingest** | Daily GraphQL ingest (`lib/graphql.ts`, 25 repos/req) | None | Daily REST ingest (`scripts/ingest/github-discovery.mjs`), 100 repos, `.github/workflows/discovery.yml` | **have** (REST works; GraphQL batching would scale better) |
| **Submit flow** | `/submit` + `/api/submit` + admin queue | None | `/submit` + SSRF-guarded `/api/check-repo`, pass/warn/fail, prefilled `seed.yaml` snippet | **have** (no DB/admin queue by design for anonymous core) |
| **SEO** | `sitemap.ts`, `robots.ts`, `manifest.ts`, `llms.txt`, `llms-full.txt`, `feed.xml` | `write-seo.mjs` + client `usePageMeta` (`lib/seo.ts`) | SSG metadata, JSON-LD, OG images, `sitemap.ts`, `robots.ts`, Lighthouse SEO `100` | **better** than old; **missing** `llms.txt`, `llms-full.txt`, `feed.xml` |
| **Analytics** | Built-in cookie-less `/api/track` + admin dashboard | None | None | **missing** |
| **CLI / packages** | Expo mobile app (`apps/mobile`) | `@setupkit/cli` (`packages/cli/src/index.ts`) | No CLI package yet | **missing** (`@setupkit/cli`) |
| **Tests / CI** | Typecheck only (`apps/web/package.json:11`) | `lint` & `test` aliased to `tsc -b` (`apps/web/package.json:13-14`) | Biome + strict TS + Vitest (`83` tests + 32 goldens) + Playwright/axe + `check:catalog` | **better** |
| **Design components** | Hand-written CSS (`globals.css`), no UI lib | Custom SPA components + `motion` | Tailwind v4 OKLCH tokens + owned Radix/shadcn primitives + Geist + `motion` | **better** |
| **Compare / Best-of pages** | `/guides`, `/command-line` | `ComparePage.tsx`, `BestPage.tsx`, `GuidesPage.tsx` | Not yet built (Phase 2 T17) | **missing** |

---

## 3. Data Coverage Check (Observed Counts Only)

- **Old `refrence/SetupKit/catalog/`:** `176` recursive YAML files. Missing from current `176` curated catalog: **`0`**.
- **`refrence/getfoss/apps/web/data/catalog.json`:** `591` total apps, **`363` desktop apps** (Windows/macOS/Linux).
  - Desktop apps in GetFoss **not matched** in current `176` curated + `100` discovery: **`338`**.
  - Representative high-star genuine desktop FOSS candidates (excluding non-desktop/debloat/rejected items like `Win11Debloat`, `react-native`, `ClickHouse`):
    - `Genymobile/scrcpy` (`159k`★, win/linux)
    - `ventoy/Ventoy` (`82k`★, win/linux)
    - `usememos/memos` (`65k`★, win/linux)
    - `tw93/Pake` (`65k`★, win/mac/linux)
    - `FiloSottile/mkcert` (`60k`★, win)
    - `WerWolv/ImHex` (`56k`★, win/mac/linux)
    - `skylot/jadx` (`52k`★, win/mac)
    - `team-spotube/spotube` (`51k`★, win/mac/linux/mobile)
    - `nvm-windows/nvm` (`48k`★, win)
    - `2dust/v2rayN` (`123k`★, win/mac/linux)
    - `clash-verge-rev/clash-verge-rev` (`167k`★, win/mac/linux)

---

## 4. Code Worth Reusing vs Ideas-Only

### Safe to reuse / port
| Source file | Licence | Attribution needed? | Effort | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `refrence/SetupKit/packages/core/src/importers.ts` (`272` lines) | GPL-3.0-or-later | Same licence/author; keep header | **S** | Brewfile / manifest parser for "Clone my PC" import |
| `refrence/SetupKit/packages/cli/src/index.ts` | GPL-3.0-or-later | Same licence/author | **M** | Foundation for `@setupkit/cli` consuming `@setupkit/catalog-schema` |
| `refrence/SetupKit/apps/web/src/pages/{ComparePage,BestPage}.tsx` | GPL-3.0-or-later | Same licence/author | **M** | Pattern for quality-gated `/compare/[a]-vs-[b]` and `/best/[category]` |
| `refrence/getfoss/apps/web/lib/llms.ts` (`64` lines) | MIT | Yes (`THIRD_PARTY.md`: Setups Works / Nitheesh Rajendran) | **S** | Generates `/llms.txt` and `/llms-full.txt` from catalog |
| `refrence/getfoss/apps/web/lib/graphql.ts` (`138` lines) | MIT | Yes (`THIRD_PARTY.md`) | **M** | Batches 25 repos/request for faster Tier C ingest |
| `refrence/getfoss/apps/web/lib/ratelimit.ts` (`25` lines) | MIT | Yes (`THIRD_PARTY.md`) | **S** | Bounded sliding-window cleanup (`buckets.size > 5000` prune) |

### Ideas-only (do not port directly)
- **GetFoss admin panel, Razorpay sponsorships, DynamoDB layer** (`apps/web/app/(admin)/`, `lib/razorpay.ts`): SetupKit explicitly defers accounts/admin to Phase 4 (`docs/BLUEPRINT.md`), and sponsors never buy rank (`AGENTS.md` invariant 8).
- **GetFoss `llms`/`catalog` unverified README command scraping**: violates SetupKit's "verified IDs only in scripts" invariant (`AGENTS.md`).
- **GetFoss `Win11Debloat` / debloat listings**: explicitly parked/rejected in `docs/TASKS.md`.

---

## 5. Bugs / Risks in Reference Repos (Do NOT Port)

1. **Old `refrence/SetupKit` fake `lint`/`test` scripts:** `apps/web/package.json:13-14` runs `tsc -b --pretty false` for both `lint` and `test` — zero real unit tests or linter checks.
2. **Old `refrence/SetupKit` SPA-only SEO:** `usePageMeta` in `ComparePage.tsx:24` / `BestPage.tsx:29` mutates `<head>` client-side instead of SSR/SSG metadata.
3. **GetFoss `any` in GraphQL mapper:** `refrence/getfoss/apps/web/lib/graphql.ts:26` uses `type Node = any;` (violates SetupKit TS strict / Zod boundary rule).
4. **GetFoss unbounded local file/JSON admin fallback:** `.data/admin.json` is fragile on ephemeral serverless filesystems (Vercel).
5. **GetFoss README-scraped install commands:** can drift or surface unverified package IDs directly to users.

---

## 6. Ranked Top 10 Gaps to Close Next

| Rank | Gap | User value | Effort | Proven by |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **Clone-my-PC importer** (Brewfile, winget JSON → editable kit) | High (fastest onboarding) | **S** | Old `packages/core/src/importers.ts` |
| **2** | **`/llms.txt` + `/llms-full.txt` + `/feed.xml`** | Medium-High (AI/RSS discovery) | **S** | GetFoss `lib/llms.ts` |
| **3** | **Expand Tier C discovery** (`100 → 250+` curated desktop gems from the `338` unmatched GetFoss list) | High (breadth) | **S** | GetFoss `data/catalog.json` |
| **4** | **Bounded rate-limit pruning** in `/api/check-repo` | Medium (hardening) | **S** | GetFoss `lib/ratelimit.ts:17` |
| **5** | **GraphQL batched ingest** (25 repos/req in `scripts/ingest/`) | Medium (scales ingest cleanly) | **M** | GetFoss `lib/graphql.ts` |
| **6** | **Compare & Best-of SEO pages** (`/compare/[a]-vs-[b]`, `/best/[category]`) | High (organic search) | **M** | Old `ComparePage.tsx`, `BestPage.tsx` |
| **7** | **Tier C release notes & asset SHA-256 display** (from GitHub release body/digest) | Medium (trust before download) | **M** | GetFoss `lib/graphql.ts:19-42` |
| **8** | **App screenshots** (curated/opt-in for Tier A pages) | Medium (visual confidence) | **M** | GetFoss `README.md` |
| **9** | **`@setupkit/cli` package** (terminal kit generator) | Medium (power users) | **M** | Old `packages/cli/src/index.ts` |
| **10** | **Developer pages** (`/developer/[owner]` grouping Tier C repos) | Low-Medium (discovery) | **S** | GetFoss `(site)/developer/[login]` |
