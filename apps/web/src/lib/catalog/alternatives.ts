import type { CatalogApp } from "@setupkit/catalog-schema";

/**
 * Returns up to `max` active alternatives for `app`.
 * Prioritizes explicit `compareWith` peer IDs first, then same-category active apps.
 * Always excludes self, sunset, and discontinued apps.
 */
export function getAlternativesForApp(
  app: CatalogApp,
  catalog: readonly CatalogApp[],
  max = 6,
): CatalogApp[] {
  const byId = new Map<string, CatalogApp>(catalog.map((a) => [a.id, a]));
  const result: CatalogApp[] = [];
  const seen = new Set<string>([app.id]);

  // 1. Explicit curated compareWith peers first
  for (const peerId of app.compareWith) {
    if (result.length >= max) break;
    if (seen.has(peerId)) continue;
    const peer = byId.get(peerId);
    if (peer?.status !== "active") continue;
    seen.add(peerId);
    result.push(peer);
  }

  // 2. Fill remaining slots with active apps sharing at least one category
  if (result.length < max) {
    const appCats = new Set(app.categories);
    const candidates = catalog
      .filter(
        (candidate) =>
          !seen.has(candidate.id) &&
          candidate.status === "active" &&
          candidate.categories.some((c) => appCats.has(c)),
      )
      .sort((a, b) => a.name.localeCompare(b.name));

    for (const candidate of candidates) {
      if (result.length >= max) break;
      seen.add(candidate.id);
      result.push(candidate);
    }
  }

  return result;
}
