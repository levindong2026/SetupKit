import type { Preset } from "@setupkit/catalog-schema";
import {
  CheckCircle2,
  Download,
  Laptop,
  Layers,
  Monitor,
  Search,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { HomeSearch } from "@/components/home/home-search";
import { Badge } from "@/components/ui/badge";
import { deriveCatalogCounts, loadCatalog } from "@/lib/catalog";

const PRESET_META: ReadonlyArray<{
  id: Preset;
  label: string;
  description: string;
}> = [
  {
    id: "minimal",
    label: "Minimal",
    description: "Browser, terminal, editor, notes, password manager, media.",
  },
  {
    id: "developer",
    label: "Developer",
    description: "Git, runtimes, Docker, VS Code / Cursor, and AI tools.",
  },
  {
    id: "developer-no-ai",
    label: "Developer (No AI)",
    description: "Focused coding essentials without AI assistants.",
  },
  {
    id: "web",
    label: "Web",
    description: "Node, pnpm, Bun, Deno, and API clients.",
  },
  {
    id: "java",
    label: "Java",
    description: "Temurin JDK, Maven, Gradle, and IntelliJ IDEA.",
  },
  {
    id: "devops",
    label: "DevOps",
    description: "Docker, kubectl, Terraform, and cloud CLIs.",
  },
  {
    id: "designer",
    label: "Designer",
    description: "Figma, Canva, illustration, and diagram tools.",
  },
  {
    id: "student",
    label: "Student",
    description: "Notes, Zotero, office, light coding, and chat.",
  },
  {
    id: "gamer",
    label: "Gamer",
    description: "Steam, launchers, Discord, and streaming tools.",
  },
];

const TIERS = [
  {
    variant: "verified" as const,
    icon: CheckCircle2,
    label: "Verified install",
    tier: "Tier A",
    detail:
      "Package ID checked against official upstream registries. Included in generated commands and scripts.",
  },
  {
    variant: "official" as const,
    icon: Download,
    label: "Official download",
    tier: "Tier B",
    detail:
      "No package-manager entry yet. Shown in a manual checklist with the official download link.",
  },
  {
    variant: "discovery" as const,
    icon: Search,
    label: "GitHub release",
    tier: "Tier C",
    detail:
      "Discovery listings from GitHub releases (Phase 2). Badged and excluded from scripts until promoted.",
  },
  {
    variant: "dev" as const,
    icon: Wrench,
    label: "Dev package",
    tier: "Tier D",
    detail:
      "Ecosystem packages (npm/pip/cargo/go) kept strictly separated from desktop app scripts.",
  },
];

export default function HomePage() {
  const apps = loadCatalog();
  const counts = deriveCatalogCounts(apps);

  const platforms = [
    {
      id: "windows",
      name: "Windows",
      icon: Monitor,
      count: counts.byPlatform.windows,
      managers: "winget · scoop · choco",
      href: "/apps?platform=windows",
    },
    {
      id: "macos",
      name: "macOS",
      icon: Laptop,
      count: counts.byPlatform.macos,
      managers: "Homebrew (cask + formula)",
      href: "/apps?platform=macos",
    },
    {
      id: "linux",
      name: "Linux",
      icon: Terminal,
      count: counts.byPlatform.linux,
      managers: "apt · dnf · pacman · flatpak",
      href: "/apps?platform=linux",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-10 sm:px-6 sm:py-14">
      <section className="flex flex-col gap-6">
        <div className="flex max-w-2xl flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Every app. Official source. One setup.
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Pick verified apps from official registries, build a kit for your
            machine, and get one transparent command or script for Windows,
            macOS, or Linux. Free, no account needed.
          </p>
        </div>

        <HomeSearch />

        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground tabular-nums">
          <Badge variant="verified">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {counts.verifiedInstallOptions} verified install options
          </Badge>
          <span>{counts.total} curated apps</span>
          <span>{counts.manual} manual links</span>
        </div>
      </section>

      <section id="platforms" className="flex flex-col gap-4 scroll-mt-20">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold tracking-tight">
            Choose your platform
          </h2>
          <p className="text-sm text-muted-foreground">
            Counts are derived directly from the verified catalog.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {platforms.map((platform) => {
            const Icon = platform.icon;
            return (
              <Link
                key={platform.id}
                href={platform.href}
                className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                    <h3 className="text-base font-semibold text-foreground">
                      {platform.name}
                    </h3>
                  </div>
                  <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                    {platform.count}
                  </span>
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                  {platform.managers}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="presets" className="flex flex-col gap-4 scroll-mt-20">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold tracking-tight">Preset kits</h2>
          <p className="text-sm text-muted-foreground">
            Curated starting kits you can review and customize.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PRESET_META.map((preset) => {
            const count = counts.byPreset[preset.id] ?? 0;
            return (
              <Link
                key={preset.id}
                href={`/apps?preset=${preset.id}`}
                className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 shadow-l1 transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2">
                    <Layers
                      className="h-4 w-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-foreground">
                      {preset.label}
                    </h3>
                  </div>
                  <Badge variant="secondary" className="tabular-nums">
                    {count} apps
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {preset.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="flex flex-col gap-4 scroll-mt-20">
        <h2 className="text-xl font-semibold tracking-tight">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 shadow-l1">
            <span className="font-mono text-xs font-medium text-muted-foreground">
              01
            </span>
            <h3 className="text-base font-semibold">Discover</h3>
            <p className="text-sm text-muted-foreground">
              Search curated apps and check each install source and trust badge.
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 shadow-l1">
            <span className="font-mono text-xs font-medium text-muted-foreground">
              02
            </span>
            <h3 className="text-base font-semibold">Build your kit</h3>
            <p className="text-sm text-muted-foreground">
              Pick a preset or individual apps for Windows, macOS, or Linux.
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 shadow-l1">
            <span className="font-mono text-xs font-medium text-muted-foreground">
              03
            </span>
            <h3 className="text-base font-semibold">Review &amp; run</h3>
            <p className="text-sm text-muted-foreground">
              Copy one transparent command or script. Manual apps stay clearly
              separated.
            </p>
          </div>
        </div>
      </section>

      <section id="trust" className="flex flex-col gap-4 scroll-mt-20">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-semibold tracking-tight">
            Trust tiers &amp; verification
          </h2>
          <p className="text-sm text-muted-foreground tabular-nums">
            Currently tracking {counts.verifiedInstallOptions} verified Tier A
            package options across {counts.byTier.A} apps, plus{" "}
            {counts.byTier.B} manual-only official apps.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {TIERS.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.tier}
                className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 shadow-l1"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={tier.variant}>
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {tier.label}
                  </Badge>
                  <span className="font-mono text-xs text-muted-foreground">
                    {tier.tier}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{tier.detail}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
