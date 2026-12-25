# SetupKit

**Every app. Official source. One setup.**

[![Live site](https://img.shields.io/badge/live-setupkit--preview.vercel.app-black)](https://setupkit-preview.vercel.app)
[![Architecture](https://img.shields.io/badge/architecture-GitDiagram-blue)](https://gitdiagram.com/priyanshuagarwal1407/setupkit)
[![Licence](https://img.shields.io/badge/licence-GPL--3.0--or--later-green)](LICENSE)

Cross-platform setup kit builder for **Windows** (`winget`, `scoop`, `choco`), **macOS** (`brew` cask + formula), and **Linux** (`apt`, `dnf`, `pacman`, `flatpak`). Anonymous core, transparent commands, verified package IDs only. No account, no installer downloads, no `curl | bash`.

**Live:** https://setupkit-preview.vercel.app · **Architecture diagram:** https://gitdiagram.com/priyanshuagarwal1407/setupkit

## Features

- **Verified catalog (Tier A / B):** `176` curated apps (`172` Tier A, `4` Tier B manual-only), `662` verified install options (`0` unverified) across Windows (`153`), macOS (`153`), and Linux (`72`). Every package ID is verified against its official upstream registry.
- **GitHub Releases discovery (Tier C):** `260` non-archived desktop FOSS repositories (`2,614` classified desktop assets; `24` matched to Tier A apps, `236` net-new unmatched) with search, filters, and pagination. Kept strictly separate from Tier A counts and excluded from generated scripts until verified.
- **Kit builder (`/kit`):** Shareable URL state + `localStorage`, 9 preset kits, platform/manager selection, and **4 modes** (`install`, `update`, `uninstall` with destructive confirmation gate, `check`). Outputs one-line commands, full `.ps1`/`.sh` scripts with per-app error tracking, native manifests (`winget-import.json`, `Brewfile`), and manual checklists.
- **Clone-my-PC importer:** Paste or upload a `Brewfile`, `winget export` JSON, Scoop/Chocolatey/Flatpak list, or plain app names. Parsed entirely in your browser (nothing uploaded), matched by exact package ID, with matched/unmatched lists before anything is added to your kit.
- **Guides, best-of & comparisons:** 8 setup guides (`/guides`) for new Windows/Mac/Linux machines, cloning a setup, and manager choices; 12 derived best-of category pages (`/best/[category]`, no paid ranking); 10 curated head-to-head comparisons (`/compare/[a]-vs-[b]`) with real install commands for both sides.
- **Submit checker (`/submit`):** Paste any `https://github.com/owner/repo` or `owner/repo` to check licence SPDX, stars, archive/fork status, latest release, desktop assets, checksums, and catalog/discovery duplicates. SSRF-guarded (`github.com` allowlist only), rate-limited, no data stored, no account required, outputs a copyable `seed.yaml` snippet for eligible repos.
- **Machine-readable:** [`/llms.txt`](https://setupkit-preview.vercel.app/llms.txt), [`/llms-full.txt`](https://setupkit-preview.vercel.app/llms-full.txt), and [`/feed.xml`](https://setupkit-preview.vercel.app/feed.xml) generated from the catalog and discovery data.
- **Clear trust tiers:**
  - **Tier A — Verified install:** package ID verified against its official upstream registry; allowed in generated commands/scripts.
  - **Tier B — Official direct:** manual checklist with official developer URL and reason.
  - **Tier C — GitHub release:** discovered via GitHub Releases with direct `github.com` downloads and checksums; never injected into scripts until verified.
- **Daily discovery ingest:** Scheduled GitHub Actions workflow (`.github/workflows/discovery.yml`) runs daily with SHA-pinned actions and opens a PR only when `data/discovery/generated.json` changes.

## Screenshots

### Home
![SetupKit home page](docs/screenshots/home.png)

### Kit builder
![SetupKit kit builder](docs/screenshots/kit.png)

### Discover GitHub Releases (Tier C)
![SetupKit Tier C GitHub discovery](docs/screenshots/discover.png)

## Local setup

**Prerequisites:** Node.js `>=22` (local dev: `v26.13.1`) and `pnpm` (`12.18.0`).

```bash
pnpm install
pnpm dev
```

## Environment variables

Copy `.env.example` to `.env.local` if you need local overrides (both variables are optional):

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical base URL for `metadataBase`, `sitemap.xml`, and OG tags. |
| `GITHUB_TOKEN` | Server only | Optional fine-grained GitHub token (**public repositories read-only**) to raise API rate limits for `/api/check-repo` and `scripts/ingest/github-discovery.mjs`. Never expose to the client or commit a value. |

## Scripts

```bash
pnpm dev                     # Next.js dev server (apps/web)
pnpm build                   # Production build (SSG catalog + discovery routes)
pnpm typecheck               # Strict TypeScript check across workspace
pnpm lint                    # Biome lint + format check
pnpm test                    # Vitest unit + golden-file tests
pnpm check:catalog           # Verify all Tier A entries carry verified_at
pnpm check:catalog --online  # Re-verify package IDs upstream
pnpm test:e2e                # Playwright end-to-end skeleton
node scripts/ingest/github-discovery.mjs  # Refresh Tier C discovery data
```

## Exact stack versions

| Tool / Package | Version |
| :--- | :--- |
| Node.js (local) | `v26.13.1` (`engines`: `>=22`) |
| pnpm | `12.18.0` |
| Next.js | `16.5.3` |
| React / React DOM | `19.3.1` |
| TypeScript | `7.1.2` (`strict`, `noUncheckedIndexedAccess`) |
| Tailwind CSS | `4.3.5` |
| Biome | `2.6.12` |
| Vitest | `5.1.2` |
| Playwright | `1.66.1` |
| Geist / Geist Mono | OFL-1.1 via `next/font/google` |

## Contributing

- Check whether a GitHub repository is eligible for Tier C discovery using the live [Submit Checker](https://setupkit-preview.vercel.app/submit) (no account required).
- For Tier A catalog additions, add or edit one YAML file under `data/curated/<id>.yaml` matching `packages/catalog-schema`. Never invent package IDs, dates, sizes, or ratings; use `unverified: true` until checked.
- Planning docs live in [`docs/`](docs/) (`BLUEPRINT.md`, `DESIGN.md`, `TASKS.md`); agent rules are in `AGENTS.md`.
- Run `pnpm check:catalog --online`, `pnpm test`, `pnpm lint`, and `pnpm typecheck` before opening a PR.

## Licence

Copyright (c) 2026 Priyanshu Agarwal. Licensed under **GNU General Public License v3.0 or later** — see [LICENSE](LICENSE). Third-party attributions live in [THIRD_PARTY.md](THIRD_PARTY.md).
