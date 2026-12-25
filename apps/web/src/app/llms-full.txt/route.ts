/*
 * Adapted from GetFoss apps/web/lib/llms.ts
 * MIT License — Copyright (c) 2026 Nitheesh Rajendran and Setups Works
 */

import { deriveCatalogCounts, loadCatalog } from "@/lib/catalog";
import { deriveDiscoveryCounts, loadDiscovery } from "@/lib/discovery";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://setupkit.app";

export function GET() {
  const catalog = loadCatalog();
  const cCounts = deriveCatalogCounts(catalog);
  const discovery = loadDiscovery();
  const dCounts = deriveDiscoveryCounts(discovery);

  const lines = [
    "# SetupKit: full catalog",
    "",
    `> ${cCounts.total} curated apps (${cCounts.verifiedInstallOptions} verified options) + ${dCounts.total} Tier C GitHub discovery repos (${dCounts.totalAssets} desktop assets).`,
    "",
    "## Verified Catalog (Tier A / B)",
    "",
  ];

  for (const a of catalog) {
    lines.push(
      `### ${a.name}`,
      `URL: ${SITE_URL}/apps/${a.id}`,
      `Tier: ${a.tier}`,
      `Platforms: ${a.platforms.join(", ") || "none"}`,
      `Homepage: ${a.homepage}`,
      "",
      a.summary,
      "",
    );
  }

  lines.push("## GitHub Discovery (Tier C — excluded from scripts)", "");
  for (const d of discovery.apps) {
    lines.push(
      `### ${d.name}`,
      `URL: ${SITE_URL}/discover/${d.id}`,
      `Repository: ${d.repo_url}`,
      `Release: ${d.release_tag} (${d.last_release})`,
      `Platforms: ${d.platforms.join(", ")}`,
      `Stars: ${d.stars}`,
      ...(d.licence_spdx ? [`Licence: ${d.licence_spdx}`] : []),
      "",
      d.summary,
      "",
    );
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
