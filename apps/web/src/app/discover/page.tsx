import type { Category, Platform } from "@setupkit/catalog-schema";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Scale,
  ShieldAlert,
  Star,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AppCard } from "@/components/catalog/app-card";
import { DiscoveryControls } from "@/components/discovery/discovery-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  filterCatalogApps,
  getLocalIconMap,
  loadCatalog,
  parseCatalogFilterParams,
} from "@/lib/catalog";
import {
  deriveDiscoveryCounts,
  filterDiscoveryApps,
  formatStars,
  loadDiscovery,
  matchDiscoveryToCatalog,
} from "@/lib/discovery";
import { formatCategoryLabel } from "@/lib/format";

export const metadata: Metadata = {
  title: "Discover GitHub Releases (Tier C) — SetupKit",
  description:
    "Browse open-source desktop apps directly from GitHub Releases. Tier C entries are never injected into generated install scripts until verified.",
};

const PLATFORM_LABELS: Record<Platform, string> = {
  windows: "Windows",
  macos: "macOS",
  linux: "Linux",
};

const PAGE_SIZE = 36;
const CATALOG_PREVIEW_LIMIT = 12;

function buildDiscoverHref(
  params: { q: string; platform: string; category: string },
  page: number,
): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.platform !== "all") sp.set("platform", params.platform);
  if (params.category !== "all") sp.set("category", params.category);
  if (page > 1) sp.set("page", String(page));
  const qs = sp.toString();
  return qs ? `/discover?${qs}` : "/discover";
}

function buildCatalogHref(params: {
  q: string;
  platform: string;
  category: string;
}): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.platform !== "all") sp.set("platform", params.platform);
  if (params.category !== "all") sp.set("category", params.category);
  const qs = sp.toString();
  return qs ? `/apps?${qs}` : "/apps";
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const q = typeof raw.q === "string" ? raw.q : "";
  const platformParam =
    raw.platform === "windows" ||
    raw.platform === "macos" ||
    raw.platform === "linux"
      ? raw.platform
      : "all";
  const categoryParam =
    typeof raw.category === "string" && raw.category.length > 0
      ? (raw.category as Category | "all")
      : "all";

  const data = loadDiscovery();
  const catalog = loadCatalog();
  const counts = deriveDiscoveryCounts(data);
  const categories = [...new Set(data.apps.map((a) => a.category))].sort();
  const filtered = filterDiscoveryApps(data.apps, {
    q,
    platform: platformParam,
    category: categoryParam,
  });
  const catalogMatches =
    filtered.length === 0
      ? filterCatalogApps(
          catalog,
          parseCatalogFilterParams({
            q,
            platform: platformParam,
            category: categoryParam,
          }),
        )
      : [];
  const iconMap = getLocalIconMap();

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rawPage =
    typeof raw.page === "string" ? Number.parseInt(raw.page, 10) : 1;
  const page = Number.isFinite(rawPage)
    ? Math.min(Math.max(1, rawPage), totalPages)
    : 1;
  const startIdx = (page - 1) * PAGE_SIZE;
  const visibleApps = filtered.slice(startIdx, startIdx + PAGE_SIZE);
  const filterState = {
    q,
    platform: platformParam,
    category: categoryParam,
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-3 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="discovery">Tier C · GitHub release</Badge>
          <span className="text-xs text-muted-foreground tabular-nums">
            {counts.total} repos · {counts.totalAssets} desktop assets · synced{" "}
            {counts.generatedAt}
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Discover GitHub Releases
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Open-source desktop apps indexed directly from official GitHub
          Releases. These apps are kept{" "}
          <span className="font-medium text-foreground">separate</span> from the
          verified Tier A catalog and{" "}
          <span className="font-medium text-foreground">
            never enter generated install scripts
          </span>
          .
        </p>

        <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface-muted p-3 text-xs text-muted-foreground">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0 text-discovery"
            aria-hidden="true"
          />
          <p>
            Tier C entries provide direct{" "}
            <span className="font-mono">github.com</span> release links and
            checksums when published. Verify binaries before running. Looking
            for one-command verified installs?{" "}
            <Link
              href="/apps"
              className="font-medium text-primary hover:underline"
            >
              Browse the verified catalog
            </Link>
            .
          </p>
        </div>
      </header>

      <DiscoveryControls
        categories={categories}
        initialQuery={q}
        initialPlatform={platformParam}
        initialCategory={categoryParam}
        totalFiltered={filtered.length}
      />

      {filtered.length === 0 && catalogMatches.length > 0 && (
        <section
          aria-labelledby="catalog-results-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
            <h2
              id="catalog-results-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Found in Catalog
            </h2>
            <Link
              href={buildCatalogHref(filterState)}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all {catalogMatches.length} in Catalog
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            No Tier C GitHub releases matched, but these curated catalog apps
            did.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {catalogMatches.slice(0, CATALOG_PREVIEW_LIMIT).map((app) => (
              <AppCard
                key={app.id}
                app={app}
                iconSrc={iconMap.get(app.id)}
                platform={platformParam}
              />
            ))}
          </div>
        </section>
      )}

      {filtered.length === 0 && catalogMatches.length === 0 && (
        <section className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-surface p-10 text-center">
          <p className="text-base font-semibold">No matching apps found</p>
          <p className="max-w-md text-sm text-muted-foreground">
            No Tier C GitHub releases or curated catalog apps matched. Try
            clearing filters, or ask us to add the app.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <Button asChild>
              <Link href="/request">Request an app</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/submit">Submit an app</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/discover">Reset filters</Link>
            </Button>
          </div>
        </section>
      )}

      {filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleApps.map((app) => {
            const matched = matchDiscoveryToCatalog(app, catalog);
            return (
              <article
                key={app.id}
                className="flex h-full flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-l1 transition-colors hover:border-foreground/25"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/discover/${app.id}`}
                      className="block truncate text-base font-semibold tracking-tight hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {app.name}
                    </Link>
                    <p className="truncate font-mono text-xs text-muted-foreground">
                      {app.repo}
                    </p>
                  </div>
                  <Badge variant="discovery" className="shrink-0">
                    Tier C
                  </Badge>
                </div>

                {matched && (
                  <Link
                    href={`/apps/${matched.id}`}
                    className="inline-flex w-fit items-center gap-1 rounded-sm border border-verified/30 bg-verified-bg px-2 py-0.5 text-xs font-medium text-verified hover:underline"
                  >
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Verified install available
                  </Link>
                )}

                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {app.summary}
                </p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatStars(app.stars)}
                  </span>
                  {app.licence_spdx && (
                    <span className="inline-flex items-center gap-1">
                      <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                      {app.licence_spdx}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {app.last_release}
                  </span>
                </div>

                <div className="mt-auto flex flex-col gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline" className="text-xs">
                      {formatCategoryLabel(app.category)}
                    </Badge>
                    {app.platforms.map((p) => (
                      <Badge key={p} variant="secondary" className="text-xs">
                        {PLATFORM_LABELS[p]}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    <Link
                      href={`/discover/${app.id}`}
                      className="inline-flex min-w-0 items-center gap-1 text-xs font-medium text-primary hover:underline tabular-nums"
                    >
                      <GitBranch
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">
                        {app.release_tag} · {app.assets.length}{" "}
                        {app.assets.length === 1 ? "asset" : "assets"}
                      </span>
                    </Link>
                    <a
                      href={app.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                    >
                      Repo
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Discovery pagination"
          className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-sm"
        >
          <span className="text-muted-foreground tabular-nums">
            Showing {startIdx + 1}–
            {Math.min(startIdx + PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length} · Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Button asChild variant="outline" size="sm">
                <Link href={buildDiscoverHref(filterState, page - 1)}>
                  Previous
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
            )}
            {page < totalPages ? (
              <Button asChild variant="outline" size="sm">
                <Link href={buildDiscoverHref(filterState, page + 1)}>
                  Next
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
