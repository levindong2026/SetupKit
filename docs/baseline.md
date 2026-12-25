# SetupKit — T0 Baseline Audit

**Date:** 25 December 2026  
**Audit target:** `refrence/SetupKit/` (local read-only snapshot; no live-site/network checks performed in T0)  
**Secondary reference inspected:** `refrence/getfoss/LICENSE` (attribution check only)  
**Authority:** `AGENTS.md`, `docs/BLUEPRINT.md`, `docs/DESIGN.md`, `docs/TASKS.md`

Labels used throughout:
- **Observed** — directly read or computed from files in this workspace during T0.
- **Inferred** — reasonable conclusion drawn from observed facts; not directly tested.
- **Unverified** — could not be checked locally in T0 (no network, no runtime/browser check).

---

## 1. Locked Owner Decisions (25 Dec 2026)

| Decision | Value |
| :--- | :--- |
| Remake strategy | New repository at `d:\Project\SetupKit` (not in-place) |
| Hosting | Vercel |
| Product name | SetupKit |
| V1 scope | Desktop-only (Windows / macOS / Linux) |
| Schedule | T1 scaffold starts only after the 28 Dec 2026 TOC exam |
| Reference repos | `refrence/` ignored via `.gitignore`, strictly read-only |

---

## 2. Repository & Stack Baseline (`refrence/SetupKit/`)

**Observed**
- Monorepo using `pnpm@9.15.9` workspaces (`pnpm-workspace.yaml`), `typescript@^5.8.2`.
- Workspaces:
  - `apps/web`: Vite 6 + React 19 + React Router 7 SPA (`motion`, Playwright e2e configured).
  - `packages/core`: Zod 4 (`^4.6.7`), `yaml` (`^2.7.0`), Vitest (`^5.1.2`), command builders, URL codec, importers, catalog scripts (`export-catalog`, `verify-catalog`, `fetch-icons`, `refresh-brand-icons`, `enrich-catalog`).
  - `packages/cli`: Node CLI wrapping `@setupkit/core`.
  - `catalog/apps/*.yaml`: single source of truth exported to `apps/web/src/generated/catalog.json`.
- CI workflows (`.github/workflows/`):
  - `ci.yml`: push/PR build, `pnpm audit --audit-level=high`, core build/export, lint, typecheck, test, CLI build, offline `verify-catalog`, web build, conditional Cloudflare Browser Run Playwright smoke test. **Not pinned to commit SHAs** (`actions/checkout@v4`, `pnpm/action-setup@v4`, `actions/setup-node@v4`).
  - `verify-catalog.yml`: weekly Monday 06:00 UTC schedule (`0 6 * * 1`), runs live `verify-catalog` and opens a GitHub issue on failure. **Not pinned to commit SHAs** (`actions/github-script@v7`, etc.).
- Existing tests found: `packages/core/test/{catalog,commands,importers,url-state}.test.ts` and `apps/web/e2e/smoke.spec.ts`. (Not executed in T0.)

---

## 3. Exact Derived Catalog Counts

**Observed** — computed directly via Node script from `refrence/SetupKit/apps/web/src/generated/catalog.json` (cross-checked against directory file counts):

| Metric | Count |
| :--- | ---: |
| YAML files in `catalog/apps/` | **176** |
| Entries in `generated/catalog.json` | **176** |
| Duplicate IDs | **0** |
| Local icon files in `apps/web/public/icons/` | **176** (0 apps missing a local icon file) |
| Apps with `packages.brew` (macOS) | **154** (125 cask, 29 formula) |
| Apps with `winget` / `scoop` / `choco` (Windows) | **153** (`winget`: 150, `scoop`: 135, `choco`: 118) |
| Apps with `apt` / `dnf` / `pacman` / `flatpak` (Linux) | **75** (`apt`: 27, `dnf`: 24, `pacman`: 26, `flatpak`: 53) |
| Apps with `manual` entry | **12** (**4** manual-only: `aerospace`, `excalidraw`, `plexo`, `xcode`) |
| Apps with no package and no manual entry | **0** |
| Status `active` / `sunset` | **175** / **1** (`arc`: `statusUntil: "2026-12-22"`) |

### OS coverage combinations (Observed)
- `MWL` (all 3 OS): **70**
- `MW` (macOS + Windows only): **66**
- `M` (macOS only): **16**
- `W` (Windows only): **15**
- `NONE` (manual-only): **4**
- `ML` (macOS + Linux only): **2**
- `WL` (Windows + Linux only): **2**
- `L` (Linux only): **1**

### Category counts (Observed, multi-category apps counted in each)
- `dev-tools`: 64 · `utilities`: 59 · `media`: 21 · `editors`: 17 · `notes`: 13 · `security`: 12 · `design`: 11 · `communication`: 11 · `browsers`: 11 · `terminals`: 10 · `window-tools`: 6 · `ai`: 6 · `launchers`: 4

### Preset counts by OS (Observed)
| Preset | Total | macOS | Windows | Linux |
| :--- | ---: | ---: | ---: | ---: |
| `minimal` | 10 | 8 | 7 | 6 |
| `developer` | 23 | 21 | 19 | 13 |
| `developer-no-ai` | 20 | 17 | 17 | 13 |
| `web` | 17 | 16 | 14 | 10 |
| `java` | 12 | 11 | 10 | 6 |
| `devops` | 15 | 14 | 12 | 6 |
| `designer` | 17 | 15 | 12 | 8 |
| `student` | 19 | 18 | 19 | 17 |
| `gamer` | 11 | 9 | 11 | 7 |

### Manual apps list (Observed)
`aerospace` (`direct`, manual-only), `affine` (`direct`, MW), `appflowy` (`direct`, MW), `cap` (`direct`, M), `dia` (`direct`, M), `excalidraw` (`web-app`, manual-only), `hoppscotch` (`web-app`, M), `linear` (`direct`, M), `motrix` (`direct`, MW), `plexo` (`direct`, manual-only), `upscayl` (`direct`, MW), `xcode` (`app-store`, manual-only).

---

## 4. Schema Gaps vs Remake Spec (`docs/BLUEPRINT.md` §6.3)

**Observed** — union of all keys across all 176 entries in `catalog.json`:
`categories`, `compareWith`, `description`, `homepage`, `id`, `manual`, `name`, `packages`, `presets`, `status`, `statusNote`, `statusUntil`, `successors`, `tags`.

Missing relative to `docs/BLUEPRINT.md` §6.3 (must be added or explicitly left empty/unverified during T3):
- No `tier` (A / B / C / D)
- No `verified_at` per package entry
- No `arch` (e.g. x64 / arm64)
- No `licence` / `license` or `price`
- No `repo` or `github` metadata (`stars`, `last_release`, `archived`, `licence_spdx`)
- No `anti_features`
- No `icon` field in YAML (resolved implicitly by `apps/web/src/lib/icons.ts` filename + CDN fallback chain)
- No `screenshots`
- No `quality` score/flags

---

## 5. Audit of Known Bugs & Gaps (`docs/BLUEPRINT.md` §1)

| Item | Status | Evidence |
| :--- | :--- | :--- |
| **Inconsistent counts** | **CONFIRMED** | `refrence/SetupKit/docs/DECISIONS.md` L3 & L22 state **162** apps; `refrence/SetupKit/README.md` L58 & L64 state **176** apps; `docs/BLUEPRINT.md` §1 quotes **Mac 158, Windows 160, Linux 86** (3 Dec audit) while local `catalog.json` actually has **macOS 154, Windows 153, Linux 75** (176 total). Also `docs/DECISIONS.md` has two separate ADRs both numbered `ADR-012`. |
| **Thin Linux catalog** | **CONFIRMED** | Only **75 / 176** (42.6%) apps have any Linux package (`apt`: 27, `dnf`: 24, `pacman`: 26, `flatpak`: 53), vs 154 macOS and 153 Windows. Linux parity drops sharply in `devops` (6/15), `java` (6/12), `designer` (8/17). |
| **Sunset app past cutoff** | **CONFIRMED** | `arc` has `status: "sunset"` and `statusUntil: "2026-12-22"` (3 days before today, 25 Dec 2026). |
| **Broken "Request an app" link** | **UNVERIFIED** (wired locally) | `Sidebar.tsx` L415 calls `buildSubmitAppUrl()` (`apps/web/src/data/catalog.ts` L118–126) pointing to `${GITHUB_REPO_URL}/issues/new?template=new-app.yml...`. `.github/ISSUE_TEMPLATE/new-app.yml` exists locally. Whether the live link 404s (e.g. env override, repo visibility, or URL issue) was not checked without network access. |
| **Blank icons** | **INFERRED** (partial risk) | All 176 apps have a local file in `apps/web/public/icons/`, and `Icon.tsx` has a `LetterAvatar` fallback. However, `Icon.tsx` renders `<img>` with lazy fallback chaining (PNG → WebP → SVG → ICO → Simple Icons CDN → Google s2 → DuckDuckGo). Runtime visual appearance / broken SVG rendering was not checked in a browser (**Unverified**). |
| **Badge/mode/export state leaks** | **UNVERIFIED** | Static inspection saw `SelectionContext.tsx` and `CommandPanel.tsx` managing `mode`, `autoUpdate`, `silent`, and `setupkit-advanced-modes` via URL hash/query + `localStorage`. No runtime UI interaction or test suite was executed in T0. |
| **Hardcoded hex & glass/gradient CSS in old UI** | **CONFIRMED** | `apps/web/src/styles.css` contains `--glass: rgba(247, 248, 250, 0.86)`, hardcoded `#b86120`, and `linear-gradient(...)` rules. Do not port into the remake (`docs/DESIGN.md` §1). |
| **GitHub Actions not SHA-pinned** | **CONFIRMED** | Both `.github/workflows/ci.yml` and `verify-catalog.yml` use floating major tags (`@v4`, `@v7`), conflicting with remake `AGENTS.md` / `.agents/rules/security.md`. |
| **No GitHub/FOSS discovery layer, rich app pages, ratings, favourites, named kits** | **CONFIRMED** | Absent from `packages/core/src/schema.ts` and `apps/web/src/pages/`. |
| **Package ID allow-list regex exists** | **CONFIRMED (strength to keep)** | `packages/core/src/schema.ts` L26 defines `PACKAGE_ID_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9._/@+-]*$/` and Zod validation. |
| **Package manager bootstrap & honest manual fallback exist** | **CONFIRMED (strength to keep)** | `packages/core/src/commands.ts` defines `ManualAppItem` (`reason: "no-package" \| "unsupported-manager"`) and `BootstrapNotice`. |

---

## 6. Licence & Third-Party Notices

**Observed**
- **`refrence/SetupKit/`**:
  - `LICENSE`: **GNU General Public License v3.0 or later (GPL-3.0-or-later)**.
  - `package.json` L6 & `README.md` L176–177: `Copyright (c) 2026 Priyanshu Agarwal`, licensed `GPL-3.0-or-later`.
  - `docs/DECISIONS.md` ADR-008 records the deliberate GPL-3.0-or-later choice.
  - `THIRD_PARTY.md`: documents verification-only registries (Homebrew API BSD 2-Clause, `winget-pkgs` CLA / `winget-cli` MIT, Scoop Unlicense/MIT, Chocolatey community feed, Flathub AppStream API) and Simple Icons CDN (**CC0**).
- **`refrence/getfoss/`**:
  - `LICENSE`: **MIT License**, `Copyright (c) 2026 Nitheesh Rajendran and Setups Works`.
  - Any code reused from GetFoss in future tasks must preserve the copyright and MIT permission notice (`docs/BLUEPRINT.md` §10).

**Inferred**
- Because the old SetupKit repo is owned by Priyanshu Agarwal (`Copyright (c) 2026 Priyanshu Agarwal`), the owner can choose whether the new remake repo stays `GPL-3.0-or-later` or adopts a different licence (confirm before T1 public release). Note: do not mix external GPL-3.0 code (e.g. Obtainium) without preserving GPL obligations.

---

## 7. Unverified Items (T0 Limits)

- Live site (`https://setupkit-flax.vercel.app/`) behaviour, broken "Request an app" link on live deployment, and live GitHub issue URL accessibility.
- Whether `refrence/SetupKit/` matches the exact commit deployed to `setupkit-flax.vercel.app`.
- Existing unit tests (`packages/core/test/*.test.ts`) and e2e tests (`apps/web/e2e/smoke.spec.ts`) — not run in T0 (no `pnpm install` / network).
- Visual rendering of icons, badge/mode/export state leaks in a real browser.
- Upstream package ID existence against live registries (handled later in T4 `pnpm check:catalog`).

---

## 8. OWNER GATE — Before T1

Locked already:
- [x] Remake in this new repo (`d:\Project\SetupKit`)
- [x] Hosting: **Vercel**
- [x] Name: **SetupKit**
- [x] V1 scope: **desktop-only (Windows/macOS/Linux)**
- [x] T1 scaffold starts after **28 Dec 2026** TOC exam

Decisions to confirm when starting T1:
1. Licence for the new repo (`GPL-3.0-or-later` like the old repo, or MIT?).
2. Initial commit: commit the agent pack + `.gitignore` + `docs/baseline.md` before T1?
3. T1 next step: ready to scaffold `apps/web` (Next.js + TS strict + pnpm + Tailwind + Biome + Vitest + Playwright) after 28 Dec 2026.
