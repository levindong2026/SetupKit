# SetupKit

**Every app. Official source. One setup.**

Live site: https://setupkit-preview.vercel.app

Cross-platform setup kit builder for **Windows** (`winget`, `scoop`, `choco`), **macOS** (`brew` cask + formula), and **Linux** (`apt`, `dnf`, `pacman`, `flatpak`). Anonymous core, transparent commands, verified package IDs only.

## Features

- **Verified catalog (Tier A / B):** `176` curated apps (`172` Tier A, `4` Tier B manual-only), `662` verified install options (`0` unverified) across Windows (`153`), macOS (`153`), and Linux (`72`).
- **GitHub Releases discovery (Tier C):** `100` non-archived desktop FOSS repositories (`1,214` classified desktop assets across Windows/macOS/Linux; `23` matched to Tier A apps, `77` net-new unmatched) kept strictly separate from Tier A counts and excluded from generated scripts.
- **Kit builder (`/kit`):** Shareable URL state + `localStorage`, preset kits, platform/manager selection, and **4 modes** (`install`, `update`, `uninstall` with destructive confirmation gate, `check`). Outputs one-line commands, full `.ps1`/`.sh` scripts with per-app error tracking, native manifests (`winget-import.json`, `Brewfile`), and manual checklists.
- **Submit checker (`/submit`):** Paste any `https://github.com/owner/repo` or `owner/repo` to check licence SPDX, stars, archive/fork status, latest release, desktop assets, checksums, and catalog/discovery duplicates. SSRF-guarded (`github.com` allowlist only), no data stored, no account required, outputs a copyable `seed.yaml` snippet for eligible repos.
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
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical base URL for `metadataBase`, `sitemap.xml`, and OG tags (defaults to `https://setupkit.app`). |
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
- Run `pnpm check:catalog --online`, `pnpm test`, `pnpm lint`, and `pnpm typecheck` before opening a PR.

## Licence

Copyright (c) 2026 Priyanshu Agarwal. Licensed under **GNU General Public License v3.0 or later** — see [LICENSE](LICENSE). Third-party attributions live in [THIRD_PARTY.md](THIRD_PARTY.md).
