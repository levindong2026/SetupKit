import type { Category } from "@setupkit/catalog-schema";
import type { MetadataRoute } from "next";
import { loadCatalog } from "@/lib/catalog";
import { loadDiscovery } from "@/lib/discovery";
import { GUIDES, loadComparePairs } from "@/lib/guides";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://setupkit.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const catalog = loadCatalog();
  const staticRoutes = [
    "",
    "/apps",
    "/discover",
    "/guides",
    "/submit",
    "/kit",
    "/trust",
    "/privacy",
    "/about",
    "/changelog",
    "/request",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  const appRoutes = catalog.map((app) => ({
    url: `${SITE_URL}/apps/${app.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const discoveryRoutes = loadDiscovery().apps.map((app) => ({
    url: `${SITE_URL}/discover/${app.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  const guideRoutes = GUIDES.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const catCounts = new Map<Category, number>();
  for (const app of catalog) {
    for (const c of app.categories) {
      catCounts.set(c, (catCounts.get(c) ?? 0) + 1);
    }
  }
  const bestRoutes = [...catCounts.entries()]
    .filter(([, count]) => count >= 5)
    .map(([cat]) => ({
      url: `${SITE_URL}/best/${cat}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  const compareRoutes = loadComparePairs().map((p) => ({
    url: `${SITE_URL}/compare/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...appRoutes,
    ...discoveryRoutes,
    ...guideRoutes,
    ...bestRoutes,
    ...compareRoutes,
  ];
}
