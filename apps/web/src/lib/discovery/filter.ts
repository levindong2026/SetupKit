import type {
  Category,
  DiscoveryApp,
  Platform,
} from "@setupkit/catalog-schema";
import { matchesWordPrefix } from "../search/match";

export interface DiscoveryFilterParams {
  q?: string;
  platform?: Platform | "all";
  category?: Category | "all";
}

function matchScore(app: DiscoveryApp, q: string): number {
  const id = app.id.toLowerCase();
  const name = app.name.toLowerCase();
  if (id === q || name === q) return 100;
  if (name.startsWith(q) || id.startsWith(q)) return 80;
  if (
    matchesWordPrefix(app.name, q) ||
    matchesWordPrefix(app.id, q) ||
    matchesWordPrefix(app.repo, q)
  ) {
    return 60;
  }
  if (matchesWordPrefix(app.summary, q) || matchesWordPrefix(app.note, q)) {
    return 30;
  }
  return 0;
}

export function filterDiscoveryApps(
  apps: readonly DiscoveryApp[],
  params: DiscoveryFilterParams,
): DiscoveryApp[] {
  const q = params.q?.trim().toLowerCase() ?? "";
  const platform = params.platform ?? "all";
  const category = params.category ?? "all";

  const filtered = apps.filter((app) => {
    if (platform !== "all" && !app.platforms.includes(platform)) return false;
    if (category !== "all" && app.category !== category) return false;
    if (q && matchScore(app, q) === 0) return false;
    return true;
  });

  if (q) {
    return [...filtered].sort(
      (a, b) =>
        matchScore(b, q) - matchScore(a, q) ||
        b.stars - a.stars ||
        a.name.localeCompare(b.name),
    );
  }
  return [...filtered].sort(
    (a, b) => b.stars - a.stars || a.name.localeCompare(b.name),
  );
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return "—";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  const kb = bytes / 1024;
  return `${Math.round(kb)} KB`;
}

export function formatStars(stars: number): string {
  if (stars >= 1000) return `${(stars / 1000).toFixed(1)}k`;
  return String(stars);
}
