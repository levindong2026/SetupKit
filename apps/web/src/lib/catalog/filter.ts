import type {
  CatalogApp,
  Category,
  Platform,
  Preset,
  Tier,
} from "@setupkit/catalog-schema";
import { matchesWordPrefix } from "../search/match";

export type PlatformFilter = Platform | "all";
export type SortOption = "name" | "managers" | "verified";

export interface CatalogFilterParams {
  q: string;
  platform: PlatformFilter;
  category: Category | "all";
  tier: Tier | "all";
  preset: Preset | "all";
  sort: SortOption;
}

const VALID_PLATFORMS = new Set<string>(["windows", "macos", "linux"]);
const VALID_TIERS = new Set<string>(["A", "B", "C", "D"]);
const VALID_SORTS = new Set<string>(["name", "managers", "verified"]);

export const ALL_CATEGORIES: readonly Category[] = [
  "browsers",
  "launchers",
  "terminals",
  "editors",
  "ai",
  "design",
  "window-tools",
  "notes",
  "utilities",
  "media",
  "dev-tools",
  "communication",
  "security",
] as const;

export const ALL_PRESETS: readonly Preset[] = [
  "minimal",
  "developer",
  "developer-no-ai",
  "web",
  "java",
  "devops",
  "designer",
  "student",
  "gamer",
] as const;

const CATEGORY_SET = new Set<string>(ALL_CATEGORIES);
const PRESET_SET = new Set<string>(ALL_PRESETS);

export function parseCatalogFilterParams(
  raw: Record<string, string | string[] | undefined>,
): CatalogFilterParams {
  const first = (v: string | string[] | undefined): string => {
    if (Array.isArray(v)) return v[0] ?? "";
    return v ?? "";
  };

  const q = first(raw.q).trim();
  const p = first(raw.platform).toLowerCase();
  const c = first(raw.category).toLowerCase();
  const t = first(raw.tier).toUpperCase();
  const pr = first(raw.preset).toLowerCase();
  const s = first(raw.sort).toLowerCase();

  return {
    q,
    platform: VALID_PLATFORMS.has(p) ? (p as Platform) : "all",
    category: CATEGORY_SET.has(c) ? (c as Category) : "all",
    tier: VALID_TIERS.has(t) ? (t as Tier) : "all",
    preset: PRESET_SET.has(pr) ? (pr as Preset) : "all",
    sort: VALID_SORTS.has(s) ? (s as SortOption) : "name",
  };
}

function scoreMatch(app: CatalogApp, queryLower: string): number {
  const id = app.id.toLowerCase();
  const name = app.name.toLowerCase();
  const tags = app.tags.map((t) => t.toLowerCase());

  if (id === queryLower || name === queryLower) return 100;
  if (tags.includes(queryLower)) return 90;
  if (name.startsWith(queryLower) || id.startsWith(queryLower)) return 75;
  if (tags.some((t) => t.startsWith(queryLower))) return 60;
  if (
    matchesWordPrefix(app.name, queryLower) ||
    matchesWordPrefix(app.id, queryLower)
  ) {
    return 45;
  }
  if (app.tags.some((t) => matchesWordPrefix(t, queryLower))) return 30;
  if (matchesWordPrefix(app.summary, queryLower)) return 15;
  return 0;
}

function countManagersForPlatform(
  app: CatalogApp,
  platform: PlatformFilter,
): number {
  if (platform === "all") {
    return (
      (app.install.windows?.length ?? 0) +
      (app.install.macos?.length ?? 0) +
      (app.install.linux?.length ?? 0)
    );
  }
  return app.install[platform]?.length ?? 0;
}

function latestVerifiedDate(app: CatalogApp): string {
  let latest = "";
  for (const p of ["windows", "macos", "linux"] as const) {
    for (const opt of app.install[p] ?? []) {
      if (opt.verified_at && opt.verified_at > latest) {
        latest = opt.verified_at;
      }
    }
  }
  return latest;
}

/**
 * Pure, deterministic filter + ranked search + sort over the catalog.
 * Ranking when `q` is present: exact > prefix > substring across id/name/tags/summary.
 * Sunset/discontinued apps always sort after active apps.
 */
export function filterCatalogApps(
  apps: readonly CatalogApp[],
  params: CatalogFilterParams,
): CatalogApp[] {
  const queryLower = params.q.trim().toLowerCase();

  const scored: Array<{ app: CatalogApp; score: number }> = [];

  for (const app of apps) {
    if (params.platform !== "all" && !app.platforms.includes(params.platform)) {
      continue;
    }
    if (
      params.category !== "all" &&
      !app.categories.includes(params.category)
    ) {
      continue;
    }
    if (params.tier !== "all" && app.tier !== params.tier) {
      continue;
    }
    if (params.preset !== "all" && !app.presets.includes(params.preset)) {
      continue;
    }

    if (queryLower.length > 0) {
      const score = scoreMatch(app, queryLower);
      if (score === 0) continue;
      scored.push({ app, score });
    } else {
      scored.push({ app, score: 0 });
    }
  }

  scored.sort((a, b) => {
    // Sunset / discontinued always sort last
    const aActive = a.app.status === "active" ? 0 : 1;
    const bActive = b.app.status === "active" ? 0 : 1;
    if (aActive !== bActive) return aActive - bActive;

    // When searching, rank by match quality first
    if (queryLower.length > 0 && a.score !== b.score) {
      return b.score - a.score;
    }

    if (params.sort === "managers") {
      const diff =
        countManagersForPlatform(b.app, params.platform) -
        countManagersForPlatform(a.app, params.platform);
      if (diff !== 0) return diff;
    } else if (params.sort === "verified") {
      const aDate = latestVerifiedDate(a.app);
      const bDate = latestVerifiedDate(b.app);
      if (aDate !== bDate) return bDate.localeCompare(aDate);
    }

    return a.app.name.localeCompare(b.app.name);
  });

  return scored.map((s) => s.app);
}
