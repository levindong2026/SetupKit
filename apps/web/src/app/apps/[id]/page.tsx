import type { Platform } from "@setupkit/catalog-schema";
import {
  AlertTriangle,
  ChevronRight,
  Download,
  ExternalLink,
  Flag,
  Layers,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppCard } from "@/components/catalog/app-card";
import { AppIcon } from "@/components/catalog/app-icon";
import { CopyInlineButton } from "@/components/catalog/copy-inline-button";
import {
  type QuickCommandEntry,
  QuickCommandPanel,
} from "@/components/catalog/quick-command-panel";
import { StaleBadge, TierBadge } from "@/components/catalog/tier-badge";
import { AddToKitButton } from "@/components/kit/add-to-kit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getAlternativesForApp,
  getAppById,
  getLocalIconMap,
  loadCatalog,
} from "@/lib/catalog";
import { formatCategoryLabel, formatPresetLabel } from "@/lib/format";
import { type GeneratorManager, generateKit } from "@/lib/generate";

const PLATFORM_LABELS: Record<Platform, string> = {
  windows: "Windows",
  macos: "macOS",
  linux: "Linux",
};

const TIER_EXPLANATIONS: Record<string, string> = {
  A: "Package ID checked against official upstream registries. Eligible for generated commands and scripts.",
  B: "No verified package-manager entry yet. Distributed as a manual official download link.",
  C: "GitHub release discovery entry. Excluded from generated scripts until promoted.",
  D: "Developer ecosystem package kept separate from desktop setup scripts.",
};

const QUICK_MANAGER_BY_PLATFORM: Record<Platform, GeneratorManager> = {
  windows: "winget",
  macos: "brew",
  linux: "flatpak",
};

export function generateStaticParams() {
  return loadCatalog().map((app) => ({ id: app.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const app = getAppById(id);
  if (!app) {
    return { title: "App not found — SetupKit" };
  }
  return {
    title: `${app.name} — SetupKit`,
    description: app.summary,
    alternates: { canonical: `/apps/${app.id}` },
    openGraph: {
      title: `${app.name} — SetupKit`,
      description: app.summary,
      type: "website",
    },
  };
}

export default async function AppDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const catalog = loadCatalog();
  const app = getAppById(id);
  if (!app) notFound();

  const iconMap = getLocalIconMap();
  const iconSrc = iconMap.get(app.id);
  const primaryCategory = app.categories[0] ?? "utilities";
  const categoryLabel = formatCategoryLabel(primaryCategory);

  // Compute verified count & latest verified_at for this app only
  let verifiedCount = 0;
  let lastVerified = "";
  for (const p of ["windows", "macos", "linux"] as const) {
    for (const opt of app.install[p] ?? []) {
      if (opt.verified_at && !opt.unverified) {
        verifiedCount++;
        if (opt.verified_at > lastVerified) lastVerified = opt.verified_at;
      }
    }
  }

  // Generate one-app quick commands strictly via lib/generate
  const generatedAt = new Date().toISOString().slice(0, 10);
  const quickCommands: QuickCommandEntry[] = [];
  for (const platform of ["windows", "macos", "linux"] as const) {
    if (!app.platforms.includes(platform)) continue;
    let manager: GeneratorManager = QUICK_MANAGER_BY_PLATFORM[platform];
    if (
      platform === "linux" &&
      !(app.install.linux ?? []).some((o) => o.manager === "flatpak")
    ) {
      const firstLinux = app.install.linux?.[0]?.manager;
      if (
        firstLinux === "apt" ||
        firstLinux === "dnf" ||
        firstLinux === "pacman"
      ) {
        manager = firstLinux;
      }
    }
    const gen = generateKit({
      appIds: [app.id],
      catalog,
      platform,
      manager,
      mode: "install",
      generatedAt,
    });
    if (!gen.isEmpty && gen.command) {
      quickCommands.push({ platform, manager, command: gen.command });
    }
  }

  const alternatives = getAlternativesForApp(app, catalog, 6);
  const successors = app.successors
    .map((sid) => getAppById(sid))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  // SoftwareApplication JSON-LD using real catalog fields only
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    description: app.summary,
    url: app.homepage,
    applicationCategory: categoryLabel,
    ...(app.platforms.length > 0
      ? {
          operatingSystem: app.platforms
            .map((p) => PLATFORM_LABELS[p])
            .join(", "),
        }
      : {}),
  };

  const hasInstallOptions =
    (app.install.windows?.length ?? 0) > 0 ||
    (app.install.macos?.length ?? 0) > 0 ||
    (app.install.linux?.length ?? 0) > 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: serialized JSON-LD from validated catalog
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/apps" className="hover:text-foreground">
          Catalog
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          href={`/apps?category=${primaryCategory}`}
          className="hover:text-foreground"
        >
          {categoryLabel}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground">{app.name}</span>
      </nav>

      {/* Sunset / Stale warning banner */}
      {app.status === "sunset" && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-lg border border-warning/30 bg-warning-bg p-4 text-sm text-warning"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <p className="font-semibold">
                Stale / Sunset
                {app.statusUntil ? ` (cutoff: ${app.statusUntil})` : ""}
              </p>
              {app.statusNote && (
                <p className="text-xs opacity-90">{app.statusNote}</p>
              )}
              <p className="text-xs opacity-90">
                Excluded from generated install scripts after the cutoff date.
              </p>
            </div>
          </div>
          {successors.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
              <span className="font-medium">Suggested alternatives:</span>
              {successors.map((s) => (
                <Link
                  key={s.id}
                  href={`/apps/${s.id}`}
                  className="rounded-sm border border-warning/40 bg-surface px-2 py-0.5 font-medium text-foreground hover:bg-surface-muted"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Header */}
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-start gap-4">
          <AppIcon name={app.name} src={iconSrc} />
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {app.name}
              </h1>
              <TierBadge tier={app.tier} />
              {app.status === "sunset" && <StaleBadge label="Stale (sunset)" />}
            </div>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {app.summary}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{categoryLabel}</span>
              {app.platforms.length > 0 && (
                <>
                  <span>·</span>
                  <span>
                    {app.platforms.map((p) => PLATFORM_LABELS[p]).join(", ")}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AddToKitButton
            appId={app.id}
            appName={app.name}
            disabledReason={
              app.status === "sunset"
                ? `Sunset app${app.statusUntil ? ` (cutoff ${app.statusUntil})` : ""} — excluded from scripts`
                : app.status === "discontinued"
                  ? "Discontinued app — excluded from scripts"
                  : undefined
            }
          />
          {app.homepage && (
            <Button asChild variant="outline" size="sm">
              <a href={app.homepage} target="_blank" rel="noopener noreferrer">
                Official site
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Button>
          )}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          {hasInstallOptions && (
            <section className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-l1">
              <h2 className="text-base font-semibold">Install options</h2>

              {(["windows", "macos", "linux"] as const).map((platform) => {
                const options = app.install[platform] ?? [];
                if (options.length === 0) return null;
                return (
                  <div key={platform} className="flex flex-col gap-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {PLATFORM_LABELS[platform]}
                    </h3>
                    {/* Mobile stacked cards (no cut columns, no mid-token wrap) */}
                    <ul className="flex flex-col gap-2 md:hidden">
                      {options.map((opt) => {
                        const isCursorRename =
                          app.id === "cursor" &&
                          opt.manager === "brew-cask" &&
                          opt.package_id === "grok-build-app";
                        return (
                          <li
                            key={`${platform}-${opt.manager}-mob`}
                            className="flex flex-col gap-2 rounded-md border border-border bg-surface-muted p-3 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="whitespace-nowrap font-mono font-semibold text-foreground">
                                {opt.manager}
                                {opt.bucket ? ` (${opt.bucket})` : ""}
                              </span>
                              <span className="whitespace-nowrap font-mono text-muted-foreground tabular-nums">
                                {opt.verified_at ?? "Unverified"}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <code className="overflow-x-auto whitespace-nowrap font-mono text-foreground">
                                {opt.package_id}
                              </code>
                              <CopyInlineButton
                                text={opt.package_id}
                                label={`Copy ${opt.package_id}`}
                                toastDescription={`Copied package ID ${opt.package_id}.`}
                                size="icon"
                                variant="ghost"
                              />
                            </div>
                            {isCursorRename && (
                              <p className="text-xs text-warning">
                                Upstream Homebrew rename: old_tokens
                                &ldquo;cursor&rdquo; →
                                &ldquo;grok-build-app&rdquo; (official homepage
                                cursor.com).
                              </p>
                            )}
                            {opt.source?.startsWith("http") && (
                              <a
                                href={opt.source.split(" ")[0]}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex w-fit items-center gap-1 text-primary hover:underline"
                              >
                                Registry source
                                <ExternalLink
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ul>

                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto rounded-md border border-border md:block">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-border bg-surface-muted text-muted-foreground">
                          <tr>
                            <th className="px-3 py-2 font-medium">Manager</th>
                            <th className="px-3 py-2 font-medium">
                              Package ID
                            </th>
                            <th className="px-3 py-2 font-medium">Verified</th>
                            <th className="px-3 py-2 font-medium">Source</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {options.map((opt) => {
                            const isCursorRename =
                              app.id === "cursor" &&
                              opt.manager === "brew-cask" &&
                              opt.package_id === "grok-build-app";
                            return (
                              <tr key={`${platform}-${opt.manager}`}>
                                <td className="whitespace-nowrap px-3 py-2.5 font-mono font-medium">
                                  {opt.manager}
                                  {opt.bucket ? ` (${opt.bucket})` : ""}
                                </td>
                                <td className="px-3 py-2.5">
                                  <div className="flex items-center gap-2">
                                    <code className="whitespace-nowrap font-mono text-foreground">
                                      {opt.package_id}
                                    </code>
                                    <CopyInlineButton
                                      text={opt.package_id}
                                      label={`Copy ${opt.package_id}`}
                                      toastDescription={`Copied package ID ${opt.package_id}.`}
                                      size="icon"
                                      variant="ghost"
                                    />
                                  </div>
                                  {isCursorRename && (
                                    <p className="mt-1 text-xs text-warning">
                                      Upstream Homebrew rename: old_tokens
                                      &ldquo;cursor&rdquo; →
                                      &ldquo;grok-build-app&rdquo; (official
                                      homepage cursor.com).
                                    </p>
                                  )}
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5 font-mono text-muted-foreground tabular-nums">
                                  {opt.verified_at ?? "Unverified"}
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5">
                                  {opt.source?.startsWith("http") ? (
                                    <a
                                      href={opt.source.split(" ")[0]}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-primary hover:underline"
                                    >
                                      Registry
                                      <ExternalLink
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                      />
                                    </a>
                                  ) : (
                                    <span className="text-muted-foreground">
                                      —
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {app.manual && (
            <section className="flex flex-col gap-3 rounded-lg border border-official/30 bg-official-bg p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <Download
                    className="h-4 w-4 text-official"
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold text-foreground">
                    Official direct download
                  </h2>
                </div>
                <TierBadge tier="B" />
              </div>
              <p className="text-sm text-foreground">{app.manual.reason}</p>
              <div>
                <Button asChild variant="outline" size="sm">
                  <a
                    href={app.manual.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open official download
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </section>
          )}

          <QuickCommandPanel entries={quickCommands} />
        </div>

        {/* Side column: Trust panel + Presets */}
        <aside className="flex min-w-0 flex-col gap-5">
          <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
            <div className="inline-flex items-center gap-2">
              <ShieldCheck
                className="h-4 w-4 text-primary"
                aria-hidden="true"
              />
              <h2 className="text-base font-semibold">Trust panel</h2>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              {TIER_EXPLANATIONS[app.tier]}
            </p>

            <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Verified options</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-foreground tabular-nums">
                  {verifiedCount}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Last verified</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold text-foreground tabular-nums">
                  {lastVerified || "—"}
                </dd>
              </div>
            </dl>

            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/request">
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                Report wrong ID or link
              </Link>
            </Button>
          </section>

          {app.presets.length > 0 && (
            <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
              <div className="inline-flex items-center gap-2">
                <Layers
                  className="h-4 w-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-semibold">Included in presets</h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {app.presets.map((preset) => (
                  <Link key={preset} href={`/kit?preset=${preset}`}>
                    <Badge variant="secondary" className="hover:bg-border">
                      {formatPresetLabel(preset)}
                    </Badge>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      {/* Alternatives */}
      {alternatives.length > 0 && (
        <section className="flex flex-col gap-4 border-t border-border pt-6">
          <h2 className="text-xl font-semibold tracking-tight">Alternatives</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {alternatives.map((alt) => (
              <AppCard
                key={alt.id}
                app={alt}
                iconSrc={iconMap.get(alt.id)}
                platform="all"
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
