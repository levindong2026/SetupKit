import fs from "node:fs";
import path from "node:path";
import type { CatalogApp } from "@setupkit/catalog-schema";
import { getAppById } from "@/lib/catalog";

export interface ComparePair {
  slug: string;
  a: string;
  b: string;
  summary: string;
}

export interface ResolvedComparePair extends ComparePair {
  appA: CatalogApp;
  appB: CatalogApp;
}

function resolvePairsPath(): string {
  const candidates = [
    path.resolve(process.cwd(), "data/compare/pairs.yaml"),
    path.resolve(process.cwd(), "../../data/compare/pairs.yaml"),
  ];
  for (const file of candidates) {
    if (fs.existsSync(/*turbopackIgnore: true*/ file)) return file;
  }
  throw new Error("Could not locate data/compare/pairs.yaml");
}

function parsePairsYaml(source: string): ComparePair[] {
  const pairs: ComparePair[] = [];
  let current: Partial<ComparePair> | null = null;
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line === "pairs:") continue;
    if (line.startsWith("- a:")) {
      if (current?.a && current.b) {
        pairs.push({
          slug: `${current.a}-vs-${current.b}`,
          a: current.a,
          b: current.b,
          summary: current.summary ?? "",
        });
      }
      current = { a: line.slice(4).trim() };
    } else if (line.startsWith("b:") && current) {
      current.b = line.slice(2).trim();
    } else if (line.startsWith("summary:") && current) {
      current.summary = line.slice(8).trim();
    }
  }
  if (current?.a && current.b) {
    pairs.push({
      slug: `${current.a}-vs-${current.b}`,
      a: current.a,
      b: current.b,
      summary: current.summary ?? "",
    });
  }
  return pairs;
}

let cachedPairs: readonly ComparePair[] | null = null;

export function loadComparePairs(): readonly ComparePair[] {
  if (cachedPairs) return cachedPairs;
  const raw = fs.readFileSync(
    /*turbopackIgnore: true*/ resolvePairsPath(),
    "utf8",
  );
  cachedPairs = parsePairsYaml(raw);
  return cachedPairs;
}

export function getComparePairBySlug(
  slug: string,
): ResolvedComparePair | undefined {
  const pair = loadComparePairs().find((p) => p.slug === slug);
  if (!pair) return undefined;
  const appA = getAppById(pair.a);
  const appB = getAppById(pair.b);
  if (!appA || !appB) return undefined;
  return { ...pair, appA, appB };
}
