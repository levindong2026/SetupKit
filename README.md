# SetupKit

**Every app. Official source. One setup.**

Live site: https://setupkit-preview.vercel.app

Cross-platform setup kit builder for **Windows** (`winget`, `scoop`, `choco`), **macOS** (`brew` cask + formula), and **Linux** (`apt`, `dnf`, `pacman`, `flatpak`). Anonymous core, transparent commands, verified package IDs only.

## Local setup

**Prerequisites:** Node.js `>=22` (local dev: `v26.13.1`) and `pnpm` (`12.18.0`).

```bash
pnpm install
pnpm dev
```

## Scripts

```bash
pnpm dev            # Next.js dev server (apps/web)
pnpm build          # Production build (SSG all 176 app pages)
pnpm typecheck      # Strict TypeScript check across workspace
pnpm lint           # Biome lint + format check
pnpm test           # Vitest unit + golden-file tests
pnpm check:catalog  # Verify all Tier A entries carry verified_at
pnpm check:catalog --online  # Re-verify package IDs upstream
pnpm test:e2e       # Playwright end-to-end skeleton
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

## Contributing to the catalog

1. Add or edit one YAML file under `data/curated/<id>.yaml` matching `packages/catalog-schema`.
2. Never invent package IDs, dates, sizes, or ratings. Use `unverified: true` until checked.
3. Run `pnpm check:catalog --online`, `pnpm test`, `pnpm lint`, and `pnpm typecheck`.

## Licence

Copyright (c) 2026 Priyanshu Agarwal. Licensed under **GNU General Public License v3.0 or later** — see [LICENSE](LICENSE). Third-party attributions live in [THIRD_PARTY.md](THIRD_PARTY.md).
