import type { Preset } from "@setupkit/catalog-schema";
import {
  CheckCircle2,
  Cloud,
  Code2,
  Coffee,
  Download,
  Gamepad2,
  Globe,
  GraduationCap,
  Laptop,
  Monitor,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { HomeSearch } from "@/components/home/home-search";
import { Badge } from "@/components/ui/badge";
import { NumberTicker } from "@/components/ui/number-ticker";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { deriveCatalogCounts, loadCatalog } from "@/lib/catalog";

const PRESET_META: ReadonlyArray<{
  id: Preset;
  label: string;
  description: string;
  icon: typeof Sparkles;
}> = [
  {
    id: "minimal",
    label: "Minimal",
    description: "Browser, terminal, editor, notes, password manager, media.",
    icon: Sparkles,
  },
  {
    id: "developer",
    label: "Developer",
    description: "Git, runtimes, Docker, VS Code / Cursor, and AI tools.",
    icon: Code2,
  },
  {
    id: "developer-no-ai",
    label: "Developer (No AI)",
    description: "Focused coding essentials without AI assistants.",
    icon: Terminal,
  },
  {
    id: "web",
    label: "Web",
    description: "Node, pnpm, Bun, Deno, and API clients.",
    icon: Globe,
  },
  {
    id: "java",
    label: "Java",
    description: "Temurin JDK, Maven, Gradle, and IntelliJ IDEA.",
    icon: Coffee,
  },
  {
    id: "devops",
    label: "DevOps",
    description: "Docker, kubectl, Terraform, and cloud CLIs.",
    icon: Cloud,
  },
  {
    id: "designer",
    label: "Designer",
    description: "Figma, Canva, illustration, and diagram tools.",
    icon: Palette,
  },
  {
    id: "student",
    label: "Student",
    description: "Notes, Zotero, office, light coding, and chat.",
    icon: GraduationCap,
  },
  {
    id: "gamer",
    label: "Gamer",
    description: "Steam, launchers, Discord, and streaming tools.",
    icon: Gamepad2,
  },
];

const TIERS = [
  {
    variant: "verified" as const,
    icon: CheckCircle2,
    label: "Verified install",
    tier: "Tier A",
    featured: true,
    detail:
      "Package ID checked against official upstream registries (winget, Scoop, Chocolatey, Homebrew, Flathub, apt, dnf, pacman). Included in generated commands and scripts.",
  },
  {
    variant: "official" as const,
    icon: Download,
    label: "Official download",
    tier: "Tier B",
    featured: false,
    detail:
      "No package-manager entry yet. Shown in a separate manual checklist with the official download link.",
  },
  {
    variant: "discovery" as const,
    icon: Search,
    label: "GitHub release",
    tier: "Tier C",
    featured: false,
    detail:
      "Discovery listings from GitHub releases (Phase 2). Badged and excluded from scripts until promoted.",
  },
  {
    variant: "dev" as const,
    icon: Wrench,
    label: "Dev package",
    tier: "Tier D",
    featured: false,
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
    <div className="flex flex-col">
      {/* Hero with subtle token-only grid background */}
      <section className="relative overflow-hidden border-b border-border bg-background">
        <div
          aria-hidden="true"
          className="bg-subtle-grid pointer-events-none absolute inset-0 opacity-60"
        />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-12 sm:px-6 sm:py-16">
          <div className="flex max-w-2xl flex-col gap-3">
            <h1 className="text-3xl font-semibold tracking-tighter text-foreground sm:text-5xl">
              Every app. Official source. One setup.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Pick verified apps from official registries, build a kit for your
              machine, and get one transparent command or script for Windows,
              macOS, or Linux. Free, no account needed.
            </p>
          </div>

          <HomeSearch />

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground tabular-nums">
            <Badge variant="verified">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <NumberTicker value={counts.verifiedInstallOptions} /> verified
              install options
            </Badge>
            <span>
              <NumberTicker value={counts.total} /> curated apps
            </span>
            <span>{counts.manual} manual links</span>
          </div>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-12 sm:px-6 sm:py-16">
        <section
          aria-label="Quick start"
          className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-5 shadow-l1"
        >
          <div className="flex flex-col gap-0.5">
            <h2 className="text-base font-semibold tracking-tight">
              New here? Start in 60 seconds
            </h2>
            <p className="text-sm text-muted-foreground">
              Follow the getting-started guide or jump straight into a verified
              preset kit.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/guides/getting-started"
              className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-surface-muted px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Read quick guide
            </Link>
            <Link
              href="/kit?preset=minimal"
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Load Minimal preset
            </Link>
          </div>
        </section>

        <section id="platforms" className="flex flex-col gap-4 scroll-mt-20">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-semibold tracking-tight">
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
                <SpotlightCard key={platform.id}>
                  <Link
                    href={platform.href}
                    className="flex h-full flex-col gap-3 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2">
                        <Icon
                          className="h-5 w-5 text-primary"
                          aria-hidden="true"
                        />
                        <h3 className="text-base font-semibold text-foreground">
                          {platform.name}
                        </h3>
                      </div>
                      <span className="font-mono text-base font-semibold text-foreground tabular-nums">
                        <NumberTicker value={platform.count} />
                      </span>
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">
                      {platform.managers}
                    </p>
                  </Link>
                </SpotlightCard>
              );
            })}
          </div>
        </section>

        <section id="presets" className="flex flex-col gap-4 scroll-mt-20">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-semibold tracking-tight">
              Preset kits
            </h2>
            <p className="text-sm text-muted-foreground">
              Curated starting kits you can review and customize.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PRESET_META.map((preset) => {
              const count = counts.byPreset[preset.id] ?? 0;
              const Icon = preset.icon;
              return (
                <SpotlightCard key={preset.id} className="h-full">
                  <Link
                    href={`/kit?preset=${preset.id}`}
                    className="flex h-full flex-col gap-2 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2">
                        <Icon
                          className="h-4 w-4 text-primary"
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
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {preset.description}
                    </p>
                  </Link>
                </SpotlightCard>
              );
            })}
          </div>
        </section>

        <section id="how-it-works" className="flex flex-col gap-4 scroll-mt-20">
          <h2 className="text-2xl font-semibold tracking-tight">
            How it works
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 shadow-l1">
              <span className="font-mono text-xs font-medium text-primary">
                01
              </span>
              <h3 className="text-base font-semibold">Discover</h3>
              <p className="text-sm text-muted-foreground">
                Search curated apps and check each install source and trust
                badge.
              </p>
            </div>
            <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 shadow-l1">
              <span className="font-mono text-xs font-medium text-primary">
                02
              </span>
              <h3 className="text-base font-semibold">Build your kit</h3>
              <p className="text-sm text-muted-foreground">
                Pick a preset or individual apps for Windows, macOS, or Linux.
              </p>
            </div>
            <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 shadow-l1">
              <span className="font-mono text-xs font-medium text-primary">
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
            <h2 className="text-2xl font-semibold tracking-tight">
              Trust tiers &amp; verification
            </h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              Currently tracking {counts.verifiedInstallOptions} verified Tier A
              package options across {counts.byTier.A} apps, plus{" "}
              {counts.byTier.B} manual-only official apps.
            </p>
          </div>

          {/* Clean asymmetric bento layout (no dashboard clutter) */}
          <div className="grid gap-3 md:grid-cols-3">
            {TIERS.map((tier) => {
              const Icon = tier.icon;
              return (
                <div
                  key={tier.tier}
                  className={`flex flex-col justify-between gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1 ${
                    tier.featured ? "md:col-span-2" : ""
                  }`}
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
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {tier.detail}
                  </p>
                  {tier.featured && (
                    <div className="flex flex-wrap items-center gap-4 border-t border-border pt-3 text-xs text-muted-foreground tabular-nums">
                      <span>
                        <strong className="font-mono text-foreground">
                          <NumberTicker value={counts.verifiedInstallOptions} />
                        </strong>{" "}
                        verified options
                      </span>
                      <span>
                        <strong className="font-mono text-foreground">
                          {counts.byTier.A}
                        </strong>{" "}
                        Tier A apps
                      </span>
                      <span>
                        <strong className="font-mono text-foreground">
                          {counts.unverifiedInstallOptions}
                        </strong>{" "}
                        unverified
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
