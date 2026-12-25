import fs from "node:fs";
import path from "node:path";
import {
  type CatalogApp,
  type Category,
  type Platform,
  type Preset,
  parseCatalogYaml,
} from "@setupkit/catalog-schema";

let cachedApps: readonly CatalogApp[] | null = null;
let cachedById: ReadonlyMap<string, CatalogApp> | null = null;

function resolveCuratedDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "data/curated"),
    path.resolve(process.cwd(), "../../data/curated"),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ dir)) return dir;
  }
  throw new Error("Could not locate data/curated directory");
}

/**
 * Loads and Zod-validates every curated YAML file once per process.
 */
export function loadCatalog(curatedDir?: string): readonly CatalogApp[] {
  if (!curatedDir && cachedApps) return cachedApps;

  const dir = curatedDir ?? resolveCuratedDir();
  const files = fs
    .readdirSync(/*turbopackIgnore: true*/ dir)
    .filter((f) => f.endsWith(".yaml"))
    .sort();

  const apps: CatalogApp[] = [];
  const seen = new Set<string>();

  for (const file of files) {
    const raw = fs.readFileSync(
      /*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ dir, file),
      "utf8",
    );
    const app = parseCatalogYaml(raw);
    if (seen.has(app.id)) {
      throw new Error(`Duplicate catalog app id "${app.id}" in ${file}`);
    }
    seen.add(app.id);
    apps.push(app);
  }

  if (!curatedDir) {
    cachedApps = apps;
    cachedById = new Map(apps.map((a) => [a.id, a]));
  }
  return apps;
}

export function getAppById(id: string): CatalogApp | undefined {
  if (!cachedById) loadCatalog();
  return cachedById?.get(id);
}

export function getAppsByPlatform(platform: Platform): readonly CatalogApp[] {
  return loadCatalog().filter((app) => app.platforms.includes(platform));
}

export function getAppsByCategory(category: Category): readonly CatalogApp[] {
  return loadCatalog().filter((app) => app.categories.includes(category));
}

export function getAppsByPreset(preset: Preset): readonly CatalogApp[] {
  return loadCatalog().filter((app) => app.presets.includes(preset));
}
