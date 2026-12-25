import type { Metadata } from "next";
import { KitBuilder } from "@/components/kit/kit-builder";
import { getAppsByPreset, getLocalIconMap, loadCatalog } from "@/lib/catalog";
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
  const validIds = new Set(catalog.map((a) => a.id));
  const initialDecoded = decodeKitFromSearchParams(rawParams, validIds);
  const presetAppIds = initialDecoded.preset
    ? getAppsByPreset(initialDecoded.preset).map((a) => a.id)
    : undefined;
  const iconEntries = [...getLocalIconMap().entries()];
  const generatedAt = new Date().toISOString().slice(0, 10);

  return (
    <KitBuilder
      catalog={catalog}
      iconEntries={iconEntries}
      initialDecoded={initialDecoded}
      presetAppIds={presetAppIds}
      generatedAt={generatedAt}
    />
  );
}
