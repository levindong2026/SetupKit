import type { CatalogApp, DiscoveryApp } from "@setupkit/catalog-schema";
import { type CatalogFilterParams, filterCatalogApps } from "../catalog";
import { filterDiscoveryApps } from "../discovery";

export interface UnifiedSearchResults {
  catalog: CatalogApp[];
  discovery: DiscoveryApp[];
}

/**
 * Runs catalog search and, when a query is active, Tier C discovery search
 * separately. Results are never merged so catalog counts stay catalog-only.
 */
export function searchUnified(
  catalog: readonly CatalogApp[],
  discovery: readonly DiscoveryApp[],
  params: CatalogFilterParams,
): UnifiedSearchResults {
  const catalogResults = filterCatalogApps(catalog, params);

  const discoveryEligible =
    params.q.trim().length > 0 &&
    params.preset === "all" &&
    (params.tier === "all" || params.tier === "C");

  const discoveryResults = discoveryEligible
    ? filterDiscoveryApps(discovery, {
        q: params.q,
        platform: params.platform,
        category: params.category,
      })
    : [];

  return { catalog: catalogResults, discovery: discoveryResults };
}
