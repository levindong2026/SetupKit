import type { MetadataRoute } from "next";
import { loadCatalog } from "@/lib/catalog";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://setupkit.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/apps",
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

  return [...staticRoutes, ...appRoutes];
}
