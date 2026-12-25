import type { Metadata } from "next";
import Link from "next/link";
import { AppCard } from "@/components/catalog/app-card";
import {
  CatalogSidebar,
  CatalogToolbar,
} from "@/components/catalog/catalog-controls";
import { Button } from "@/components/ui/button";
import {
  ALL_CATEGORIES,
  ALL_PRESETS,
  filterCatalogApps,
  getLocalIconMap,
  loadCatalog,
  parseCatalogFilterParams,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Catalog — SetupKit",
  description:
    "Browse verified official and open-source apps for Windows, macOS, and Linux.",
};

export default async function AppsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const params = parseCatalogFilterParams(rawParams);
  const allApps = loadCatalog();
  const filtered = filterCatalogApps(allApps, params);
  const iconMap = getLocalIconMap();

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

        <div className="min-w-0 flex-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-surface p-10 text-center">
              <p className="text-base font-semibold text-foreground">
                No matching apps found
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                Try clearing filters or broadening your search. Missing an
                official app? Request it via a GitHub issue so we can verify its
                package IDs first.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Button asChild variant="outline">
                  <Link href="/apps">Clear all filters</Link>
                </Button>
                <Button asChild>
                  <a
                    href="https://github.com/PriyanshuVault/SetupKit/issues/new?template=new-app.yml"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Request an app
                  </a>
                </Button>
              </div>
            </div>
          ) : (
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
        </div>
      </div>
    </div>
  );
}
