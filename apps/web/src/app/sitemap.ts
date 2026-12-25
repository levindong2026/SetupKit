import type { MetadataRoute } from "next";
import { loadCatalog } from "@/lib/catalog";
import { loadDiscovery } from "@/lib/discovery";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://setupkit.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/apps",
    "/discover",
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

  const appRoutes = loadCatalog().map((app) => ({
    url: `${SITE_URL}/apps/${app.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const discoveryRoutes = loadDiscovery().apps.map((app) => ({
    url: `${SITE_URL}/discover/${app.id}`,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...appRoutes, ...discoveryRoutes];
}
