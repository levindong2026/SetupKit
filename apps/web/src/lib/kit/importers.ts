/*
 * SetupKit - Cross-platform application setup command generator
 * Copyright (C) 2026 SetupKit Contributors
 *
 * Adapted from refrence/SetupKit/packages/core/src/importers.ts
 * Licensed under GNU General Public License v3.0 or later.
 */

import type { CatalogApp } from "@setupkit/catalog-schema";

export type ImportFormat =
  "brewfile" | "winget-json" | "scoop" | "choco" | "flatpak" | "plain";

export interface ImportMatch {
  id: string;
  name: string;
  matchedBy: string;
}

export interface ImportResult {
  format: ImportFormat;
  matched: ImportMatch[];
  unmatched: string[];
}

function buildIndexes(catalog: readonly CatalogApp[]) {
  const byBrewKey = new Map<string, CatalogApp>();
  const byManagerId = new Map<string, CatalogApp>();
  const byAppId = new Map<string, CatalogApp>();
  const byAppName = new Map<string, CatalogApp>();

  for (const app of catalog) {
    byAppId.set(app.id.toLowerCase(), app);
    byAppName.set(app.name.trim().toLowerCase(), app);

    for (const platform of ["windows", "macos", "linux"] as const) {
      for (const opt of app.install[platform] ?? []) {
        const pkg = opt.package_id.toLowerCase();
        byManagerId.set(`${opt.manager}:${pkg}`, app);
        if (opt.manager === "brew-cask" || opt.manager === "brew-formula") {
          const kind = opt.manager === "brew-cask" ? "cask" : "formula";
          byBrewKey.set(`${kind}:${pkg}`, app);
        }
      }
    }
  }

  return { byBrewKey, byManagerId, byAppId, byAppName };
}

function isUnsafeToken(value: string): boolean {
  return !value || value.length > 160 || /[;`$|<>]|\$\(|[\r\n]/.test(value);
}

export function detectImportFormat(raw: string): ImportFormat {
  const trimmed = raw.trim();
  if (trimmed.startsWith("{") && trimmed.includes("PackageIdentifier")) {
    return "winget-json";
  }
  if (/^\s*(brew|cask)\s+["'][^"']+["']/m.test(trimmed)) {
    return "brewfile";
  }
  if (
    /^\s*flatpak\s+install\b/m.test(trimmed) ||
    /^[a-z0-9_-]+\.[a-z0-9_-]+\.[a-z0-9_.-]+$/im.test(trimmed)
  ) {
    return "flatpak";
  }
  if (/^\s*scoop\s+install\b/m.test(trimmed)) {
    return "scoop";
  }
  if (/^\s*choco\s+install\b/m.test(trimmed)) {
    return "choco";
  }
  return "plain";
}

function parseWingetJson(
  raw: string,
  catalog: readonly CatalogApp[],
): ImportResult {
  const { byManagerId } = buildIndexes(catalog);
  const matchedMap = new Map<string, ImportMatch>();
  const unmatched: string[] = [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      format: "winget-json",
      matched: [],
      unmatched: ["(invalid JSON)"],
    };
  }

  const sources =
    typeof parsed === "object" &&
    parsed !== null &&
    "Sources" in parsed &&
    Array.isArray((parsed as { Sources: unknown }).Sources)
      ? (parsed as { Sources: unknown[] }).Sources
      : [];

  for (const src of sources) {
    const pkgs =
      typeof src === "object" &&
      src !== null &&
      "Packages" in src &&
      Array.isArray((src as { Packages: unknown }).Packages)
        ? (src as { Packages: unknown[] }).Packages
        : [];
    for (const pkg of pkgs) {
      const id =
        typeof pkg === "object" &&
        pkg !== null &&
        "PackageIdentifier" in pkg &&
        typeof (pkg as { PackageIdentifier: unknown }).PackageIdentifier ===
          "string"
          ? (pkg as { PackageIdentifier: string }).PackageIdentifier.trim()
          : "";
      if (!id) continue;
      if (isUnsafeToken(id)) {
        unmatched.push(id.slice(0, 80));
        continue;
      }
      const app = byManagerId.get(`winget:${id.toLowerCase()}`);
      if (app) {
        matchedMap.set(app.id, {
          id: app.id,
          name: app.name,
          matchedBy: `winget:${id}`,
        });
      } else {
        unmatched.push(id);
      }
    }
  }

  return {
    format: "winget-json",
    matched: [...matchedMap.values()].sort((a, b) => a.id.localeCompare(b.id)),
    unmatched: [...new Set(unmatched)].sort(),
  };
}

function parseBrewfile(
  raw: string,
  catalog: readonly CatalogApp[],
): ImportResult {
  const { byBrewKey } = buildIndexes(catalog);
  const matchedMap = new Map<string, ImportMatch>();
  const unmatched: string[] = [];
  const lineRegex = /^\s*(brew|cask)\s+["']([^"']+)["']/;

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = lineRegex.exec(trimmed);
    if (!match) continue;
    const kind = match[1] === "cask" ? "cask" : "formula";
    const rawName = (match[2] ?? "").trim();
    if (!rawName || isUnsafeToken(rawName)) {
      if (rawName) unmatched.push(rawName.slice(0, 80));
      continue;
    }
    const shortName = rawName.includes("/")
      ? (rawName.split("/").pop() ?? rawName).toLowerCase()
      : rawName.toLowerCase();

    const app =
      byBrewKey.get(`${kind}:${rawName.toLowerCase()}`) ??
      byBrewKey.get(`${kind}:${shortName}`);
    if (app) {
      matchedMap.set(app.id, {
        id: app.id,
        name: app.name,
        matchedBy: `${kind}:${rawName}`,
      });
    } else {
      unmatched.push(`${kind}:${rawName}`);
    }
  }

  return {
    format: "brewfile",
    matched: [...matchedMap.values()].sort((a, b) => a.id.localeCompare(b.id)),
    unmatched: [...new Set(unmatched)].sort(),
  };
}

function parsePackageList(
  raw: string,
  catalog: readonly CatalogApp[],
  format: "scoop" | "choco" | "flatpak" | "plain",
): ImportResult {
  const { byManagerId, byAppId, byAppName } = buildIndexes(catalog);
  const matchedMap = new Map<string, ImportMatch>();
  const unmatched: string[] = [];

  for (const line of raw.split(/\r?\n/)) {
    let trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    // Strip common command prefixes
    if (format === "scoop") {
      trimmed = trimmed.replace(/^scoop\s+install\s+/i, "");
    } else if (format === "choco") {
      trimmed = trimmed
        .replace(/^choco\s+install\s+/i, "")
        .replace(/\s+-y\b/gi, "");
    } else if (format === "flatpak") {
      trimmed = trimmed.replace(
        /^flatpak\s+install(\s+-y)?(\s+flathub)?\s+/i,
        "",
      );
    }

    const tokens =
      format === "plain"
        ? trimmed.split(/,/).map((t) => t.trim())
        : trimmed.split(/\s+/).map((t) => t.trim());

    for (const rawToken of tokens) {
      if (!rawToken || rawToken.startsWith("-")) continue;
      if (isUnsafeToken(rawToken)) {
        unmatched.push(rawToken.slice(0, 80));
        continue;
      }

      // Handle bucket/pkg for scoop (e.g. extras/vscode)
      const shortToken =
        format === "scoop" && rawToken.includes("/")
          ? (rawToken.split("/").pop() ?? rawToken)
          : rawToken;
      const lower = shortToken.toLowerCase();

      let app: CatalogApp | undefined;
      let matchedBy = shortToken;

      if (format === "scoop") {
        app = byManagerId.get(`scoop:${lower}`);
        matchedBy = `scoop:${shortToken}`;
      } else if (format === "choco") {
        app = byManagerId.get(`choco:${lower}`);
        matchedBy = `choco:${shortToken}`;
      } else if (format === "flatpak") {
        app = byManagerId.get(`flatpak:${lower}`);
        matchedBy = `flatpak:${shortToken}`;
      } else {
        app =
          byAppId.get(lower) ??
          byAppName.get(lower) ??
          byManagerId.get(`winget:${lower}`) ??
          byManagerId.get(`brew-cask:${lower}`) ??
          byManagerId.get(`brew-formula:${lower}`) ??
          byManagerId.get(`flatpak:${lower}`) ??
          byManagerId.get(`apt:${lower}`) ??
          byManagerId.get(`dnf:${lower}`) ??
          byManagerId.get(`pacman:${lower}`) ??
          byManagerId.get(`scoop:${lower}`) ??
          byManagerId.get(`choco:${lower}`);
      }

      if (app) {
        matchedMap.set(app.id, { id: app.id, name: app.name, matchedBy });
      } else {
        unmatched.push(rawToken);
      }
    }
  }

  return {
    format,
    matched: [...matchedMap.values()].sort((a, b) => a.id.localeCompare(b.id)),
    unmatched: [...new Set(unmatched)].sort(),
  };
}

/**
 * Pure client-side importer for Brewfile, winget export JSON, scoop/choco list,
 * flatpak list, or plain app names/IDs. Never uploads data to any server.
 */
export function importKitFromText(
  raw: string,
  catalog: readonly CatalogApp[],
  explicitFormat?: ImportFormat | "auto",
): ImportResult {
  const format =
    !explicitFormat || explicitFormat === "auto"
      ? detectImportFormat(raw)
      : explicitFormat;

  if (format === "winget-json") return parseWingetJson(raw, catalog);
  if (format === "brewfile") return parseBrewfile(raw, catalog);
  return parsePackageList(raw, catalog, format);
}
