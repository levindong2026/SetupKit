import type { Metadata } from "next";
import Link from "next/link";
import { AppCard } from "@/components/catalog/app-card";
import {
  CatalogSidebar,
  CatalogToolbar,
} from "@/components/catalog/catalog-controls";
import { DiscoveryResultCard } from "@/components/discovery/discovery-result-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ALL_CATEGORIES,
  ALL_PRESETS,
  type CatalogFilterParams,
  getLocalIconMap,
  loadCatalog,
  parseCatalogFilterParams,
} from "@/lib/catalog";
import { loadDiscovery } from "@/lib/discovery";
import { searchUnified } from "@/lib/search";

export const metadata: Metadata = {
  title: "Catalog — SetupKit",
  description:
    "Browse verified official and open-source apps for Windows, macOS, and Linux.",
};

const DISCOVERY_PREVIEW_LIMIT = 12;

function buildDiscoverHref(params: CatalogFilterParams): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  if (params.platform !== "all") sp.set("platform", params.platform);
  if (params.category !== "all") sp.set("category", params.category);
  const qs = sp.toString();
  return qs ? `/discover?${qs}` : "/discover";
}

export default async function AppsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const params = parseCatalogFilterParams(rawParams);
  const allApps = loadCatalog();
  const discoveryApps = loadDiscovery().apps;
  const { catalog: filtered, discovery: discoveryMatches } = searchUnified(
    allApps,
    discoveryApps,
    params,
  );
  const iconMap = getLocalIconMap();
  const hasAnyResults = filtered.length > 0 || discoveryMatches.length > 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Catalog</h1>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            Showing {filtered.length} of {allApps.length} curated apps
            {params.platform !== "all" ? ` on ${params.platform}` : ""}.
          </p>
        </div>
        {params.q && (
          <p className="font-mono text-xs text-muted-foreground">
            Search: &ldquo;{params.q}&rdquo;
          </p>
        )}
      </header>

      <CatalogToolbar
        params={params}
        resultCount={filtered.length}
        categories={ALL_CATEGORIES}
        presets={ALL_PRESETS}
      />

      <div className="flex items-start gap-6">
        <CatalogSidebar
          params={params}
          categories={ALL_CATEGORIES}
          presets={ALL_PRESETS}
        />

        <div className="flex min-w-0 flex-1 flex-col gap-8">
          {filtered.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((app) => (
                <AppCard
                  key={app.id}
                  app={app}
                  iconSrc={iconMap.get(app.id)}
                  platform={params.platform}
                />
              ))}
            </div>
          )}

          {discoveryMatches.length > 0 && (
            <section
              aria-labelledby="discover-results-heading"
              className="flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2
                    id="discover-results-heading"
                    className="text-lg font-semibold tracking-tight"
                  >
                    Found in Discover (Tier C)
                  </h2>
                  <Badge variant="discovery">Tier C</Badge>
                </div>
                <Link
                  href={buildDiscoverHref(params)}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  View all {discoveryMatches.length} in Discover
                </Link>
              </div>
              <p className="text-sm text-muted-foreground">
                GitHub Releases matches are listed separately from curated apps
                and never enter generated install scripts until verified.
              </p>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {discoveryMatches
                  .slice(0, DISCOVERY_PREVIEW_LIMIT)
                  .map((app) => (
                    <DiscoveryResultCard key={app.id} app={app} />
                  ))}
              </div>
            </section>
          )}

          {!hasAnyResults && (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-surface p-10 text-center">
              <p className="text-base font-semibold text-foreground">
                No matching apps found
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                No curated catalog apps or Tier C GitHub releases matched your
                search. Try clearing filters, or ask us to add the app.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Button asChild>
                  <Link href="/request">Request an app</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/submit">Submit an app</Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link href="/apps">Clear all filters</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
