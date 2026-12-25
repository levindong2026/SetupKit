import fs from "node:fs";
import path from "node:path";
import {
  type DiscoveryApp,
  type DiscoveryGeneratedFile,
  type Platform,
  parseDiscoveryGeneratedJson,
} from "@setupkit/catalog-schema";

let cachedFile: DiscoveryGeneratedFile | null = null;
let cachedById: ReadonlyMap<string, DiscoveryApp> | null = null;

function resolveDiscoveryJsonPath(): string {
  const candidates = [
    path.resolve(process.cwd(), "data/discovery/generated.json"),
    path.resolve(process.cwd(), "../../data/discovery/generated.json"),
  ];
  for (const file of candidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ file)) return file;
  }
  throw new Error("Could not locate data/discovery/generated.json");
}

/**
 * Loads and Zod-validates Tier C GitHub discovery data separately from Tier A.
 * Tier C apps never enter loadCatalog() or deriveCatalogCounts().
 */
export function loadDiscovery(): DiscoveryGeneratedFile {
  if (cachedFile) return cachedFile;
  const file = resolveDiscoveryJsonPath();
  const raw = fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8");
  const parsed = parseDiscoveryGeneratedJson(raw);
  cachedFile = parsed;
  cachedById = new Map(parsed.apps.map((a) => [a.id, a]));
  return parsed;
}

export function getDiscoveryAppById(id: string): DiscoveryApp | undefined {
  if (!cachedById) loadDiscovery();
  return cachedById?.get(id);
}

export interface DiscoveryCounts {
  total: number;
  windows: number;
  macos: number;
  linux: number;
  withChecksums: number;
  totalAssets: number;
  generatedAt: string;
}

export function deriveDiscoveryCounts(
  data: DiscoveryGeneratedFile = loadDiscovery(),
): DiscoveryCounts {
  const byPlatform = (p: Platform) =>
    data.apps.filter((a) => a.platforms.includes(p)).length;
  return {
    total: data.apps.length,
    windows: byPlatform("windows"),
    macos: byPlatform("macos"),
    linux: byPlatform("linux"),
    withChecksums: data.apps.filter((a) => a.checksum_assets.length > 0).length,
    totalAssets: data.apps.reduce((sum, a) => sum + a.assets.length, 0),
    generatedAt: data.generated_at,
  };
}
