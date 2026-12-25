import type { CatalogApp } from "@setupkit/catalog-schema";
import type { Metadata } from "next";
import { KitBuilder } from "@/components/kit/kit-builder";
import { getAppsByPreset, getLocalIconMap, loadCatalog } from "@/lib/catalog";
import { loadDiscovery } from "@/lib/discovery";
import { decodeKitFromSearchParams } from "@/lib/kit";

export const metadata: Metadata = {
  title: "My Kit — SetupKit",
  description:
    "Build your cross-platform setup kit and generate one transparent command or script.",
};

export default async function KitPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const rawParams = await searchParams;
  const catalog = loadCatalog();
  const discoveryApps = loadDiscovery().apps;
  const tierCShims: CatalogApp[] = discoveryApps.map((d) => ({
    id: `gh:${d.id}`,
    name: d.name,
    summary: d.summary,
    homepage: d.homepage ?? d.repo_url,
    categories: [d.category],
    tags: [],
    tier: "C",
    platforms: d.platforms,
    install: {},
    manual: {
      type: "direct",
      url: d.release_url,
      reason:
        "GitHub release (Tier C discovery) — download directly from the developer. Excluded from scripts until verified.",
    },
    anti_features: [],
    status: "active",
    successors: [],
    compareWith: [],
    presets: [],
  }));
  const combinedCatalog = [...catalog, ...tierCShims];
  const validIds = new Set(combinedCatalog.map((a) => a.id));
  const initialDecoded = decodeKitFromSearchParams(rawParams, validIds);
  const presetAppIds = initialDecoded.preset
    ? getAppsByPreset(initialDecoded.preset).map((a) => a.id)
    : undefined;
  const iconEntries = [...getLocalIconMap().entries()];
  const generatedAt = new Date().toISOString().slice(0, 10);

  return (
    <KitBuilder
      catalog={combinedCatalog}
      iconEntries={iconEntries}
      initialDecoded={initialDecoded}
      presetAppIds={presetAppIds}
      generatedAt={generatedAt}
    />
  );
}
