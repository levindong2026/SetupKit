import { loadCatalog } from "@/lib/catalog";
import { loadDiscovery } from "@/lib/discovery";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://setupkit.app";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function GET() {
  const discovery = loadDiscovery().apps;
  const catalog = loadCatalog();

  const items = [
    ...discovery.slice(0, 30).map((d) => ({
      title: `${d.name} ${d.release_tag} (Tier C)`,
      link: `${SITE_URL}/discover/${d.id}`,
      description: d.summary,
      date: new Date(`${d.last_release}T00:00:00Z`).toUTCString(),
    })),
    ...catalog.slice(0, 20).map((a) => ({
      title: `${a.name} (Tier ${a.tier})`,
      link: `${SITE_URL}/apps/${a.id}`,
      description: a.summary,
      date: new Date("2026-12-25T00:00:00Z").toUTCString(),
    })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "<channel>",
    "<title>SetupKit</title>",
    `<link>${escapeXml(SITE_URL)}</link>`,
    "<description>Verified cross-platform setup kits and GitHub Releases discovery.</description>",
    "<language>en</language>",
    ...items.map(
      (i) =>
        `<item><title>${escapeXml(i.title)}</title><link>${escapeXml(i.link)}</link><guid>${escapeXml(i.link)}</guid><description>${escapeXml(i.description)}</description><pubDate>${escapeXml(i.date)}</pubDate></item>`,
    ),
    "</channel>",
    "</rss>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
