import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Changelog — SetupKit",
  description: "Real milestone log for the SetupKit remake (T0–T9).",
};

const ENTRIES = [
  {
    id: "T9",
    date: "2026-12-25",
    title: "Static app detail pages with JSON-LD",
    detail:
      "SSG detail pages for all 176 apps, install options table grouped by platform, cursor Homebrew rename note, sunset banner with successors, Trust panel, quick install commands, and alternatives.",
  },
  {
    id: "T8.5",
    date: "2026-12-25",
    title: "Design upgrade: Geist fonts & token motion",
    detail:
      "Self-hosted Geist and Geist Mono, geometric BrandMark logo, Simple Icons GitHub mark, uniform light icon tiles in dark mode, equal-height cards, category display names, CommandBlock syntax tint, subtle hero grid, and NumberTicker.",
  },
  {
    id: "T8",
    date: "2026-12-25",
    title: "Kit builder with shareable URL state",
    detail:
      "KitProvider with localStorage persistence, shareable /kit URL codec (drops invalid IDs with notice), Add-to-kit buttons, header count badge, mobile sticky kit bar, uninstall confirm gate, and /request page.",
  },
  {
    id: "T7",
    date: "2026-12-25",
    title: "Catalog grid, filters, and ranked search",
    detail:
      "Server-rendered /apps grid of 176 apps, 176 local icons (zero broken), URL searchParams filters/sort, ranked in-memory search, sunset apps sorted last, and Turbopack fs tracing warnings cleared.",
  },
  {
    id: "T6",
    date: "2026-12-25",
    title: "App shell and home page",
    detail:
      "Global Header, Footer, light/dark/system ThemeToggle, Ctrl+K Command palette, tool-first home page with derived counts, 9 presets, how-it-works, and trust tiers.",
  },
  {
    id: "T5",
    date: "2026-12-25",
    title: "Pure script generator with 32 golden fixtures",
    detail:
      "Deterministic generator across 8 package managers × 4 modes (install/update/uninstall/check), PACKAGE_ID_REGEX gate, per-app error handling, Brewfile & winget JSON manifests, and owner-gate safety fixes.",
  },
  {
    id: "T4.1",
    date: "2026-12-25",
    title: "Catalog verification cleanup (662/662 green)",
    detail:
      "Upgraded checker (winget-pkgs fallback, Debian/Ubuntu binary check, Scoop 6-bucket trees, Fedora SRPM mapping), applied 13 verified renames/swaps/bucket fixes, removed 25 confirmed-gone options.",
  },
  {
    id: "T4",
    date: "2026-12-25",
    title: "Catalog validator and derived counts",
    detail:
      "Added single deriveCatalogCounts source of truth in lib/catalog and scripts/verify/check-catalog.mjs wired into CI.",
  },
  {
    id: "T3",
    date: "2026-12-25",
    title: "Catalog schema and 176-app curated seed",
    detail:
      "Defined strict Zod schema in packages/catalog-schema and migrated all 176 curated YAML apps with zero invented fields.",
  },
  {
    id: "T2",
    date: "2026-12-25",
    title: "OKLCH design tokens and UI primitives",
    detail:
      "Light/dark semantic OKLCH tokens verified WCAG 2.2 AA and 10 owned Radix primitives with /dev/primitives verification.",
  },
  {
    id: "T1",
    date: "2026-12-25",
    title: "Next.js monorepo scaffold and SHA-pinned CI",
    detail:
      "pnpm workspace, Next.js 16, React 19, TypeScript strict, Tailwind 4, Biome, Vitest, Playwright skeleton, and SHA-pinned GitHub Actions.",
  },
  {
    id: "T0",
    date: "2026-12-25",
    title: "Baseline audit",
    detail:
      "Local read-only audit of reference repository documenting exact counts, bugs, schema gaps, licences, and locked owner decisions.",
  },
];

export default function ChangelogPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12 sm:px-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-3xl font-semibold tracking-tight">Changelog</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Build milestones for the SetupKit remake.
        </p>
      </header>

      <ol className="flex flex-col gap-3">
        {ENTRIES.map((entry) => (
          <li
            key={entry.id}
            className="flex flex-col gap-1.5 rounded-lg border border-border bg-surface p-4 shadow-l1"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <Badge variant="outline" className="font-mono text-xs">
                  {entry.id}
                </Badge>
                <h2 className="text-sm font-semibold text-foreground">
                  {entry.title}
                </h2>
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {entry.date}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {entry.detail}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
