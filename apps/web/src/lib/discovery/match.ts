import type { CatalogApp, DiscoveryApp } from "@setupkit/catalog-schema";

function normalizeHomepage(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "github.com") return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const cleanPath = parsed.pathname.replace(/\/+$/, "").toLowerCase();
    return `${host}${cleanPath}`;
  } catch {
    return null;
  }
}

function normalizeGitHubRepo(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.toLowerCase() !== "github.com") return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return `${parts[0]}/${parts[1]}`.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Exact entity match between a Tier C GitHub discovery app and a Tier A
 * verified catalog app. Checks repo slug, id, name, or homepage — never fuzzy.
 */
export function matchDiscoveryToCatalog(
  discovery: DiscoveryApp,
  catalog: readonly CatalogApp[],
): CatalogApp | undefined {
  const tierA = catalog.filter((a) => a.tier === "A");
  const dRepo = discovery.repo.toLowerCase();
  const dId = discovery.id.toLowerCase();
  const dName = discovery.name.trim().toLowerCase();
  const dHome = normalizeHomepage(discovery.homepage);

  return tierA.find((app) => {
    const aRepo = normalizeGitHubRepo(app.repo?.url);
    if (aRepo && aRepo === dRepo) return true;
    if (app.id.toLowerCase() === dId) return true;
    if (app.name.trim().toLowerCase() === dName) return true;
    if (dHome) {
      const aHome = normalizeHomepage(app.homepage);
      if (aHome && aHome === dHome) return true;
    }
    return false;
  });
}
