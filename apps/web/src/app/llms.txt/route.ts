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
    "# SetupKit",
    "",
    `> Every app. Official source. One setup. ${cCounts.total} curated apps (${cCounts.verifiedInstallOptions} verified install options across Windows, macOS, and Linux) plus ${dCounts.total} GitHub Releases discovery apps (Tier C). Free, no account needed.`,
    "",
    "Only verified Tier A package IDs enter generated install commands and scripts. Tier B entries are manual official links. Tier C GitHub discovery entries provide direct github.com links and are excluded from scripts until verified.",
    "",
    "## Browse",
    `- [Verified Catalog](${SITE_URL}/apps): ${cCounts.total} curated apps (Windows ${cCounts.byPlatform.windows}, macOS ${cCounts.byPlatform.macos}, Linux ${cCounts.byPlatform.linux})`,
    `- [Discover GitHub Releases (Tier C)](${SITE_URL}/discover): ${dCounts.total} open-source repos (${dCounts.totalAssets} desktop assets)`,
    `- [Kit Builder](${SITE_URL}/kit): build a shareable setup command or script (install, update, uninstall, check)`,
    `- [Submit Checker](${SITE_URL}/submit): check whether a GitHub repository is eligible for Tier C discovery`,
    "",
    "## Site information",
    `- [Trust & Verification](${SITE_URL}/trust)`,
    `- [About](${SITE_URL}/about)`,
    `- [Privacy](${SITE_URL}/privacy)`,
    `- [Changelog](${SITE_URL}/changelog)`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    `- [RSS Feed](${SITE_URL}/feed.xml)`,
    "",
    "## Top verified apps",
    ...catalog
      .slice(0, 20)
      .map((a) => `- [${a.name}](${SITE_URL}/apps/${a.id}): ${a.summary}`),
    "",
    "## Optional",
    `- [Full catalog](${SITE_URL}/llms-full.txt): every curated app and Tier C discovery repo`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
