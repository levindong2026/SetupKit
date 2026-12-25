import type { CatalogApp, Platform } from "@setupkit/catalog-schema";
import { ChevronRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppIcon } from "@/components/catalog/app-icon";
import { TierBadge } from "@/components/catalog/tier-badge";
import { AddToKitButton } from "@/components/kit/add-to-kit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommandBlock } from "@/components/ui/command-block";
import { getLocalIconMap, loadCatalog } from "@/lib/catalog";
import { type GeneratorManager, generateKit } from "@/lib/generate";
import { getComparePairBySlug, loadComparePairs } from "@/lib/guides";

export function generateStaticParams() {
  return loadComparePairs().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pair = getComparePairBySlug(slug);
  if (!pair) return {};
  return {
    title: `${pair.appA.name} vs ${pair.appB.name} — SetupKit`,
    description: pair.summary,
    alternates: { canonical: `/compare/${pair.slug}` },
  };
}

function getQuickCommand(
  app: CatalogApp,
  catalog: readonly CatalogApp[],
): { label: string; command: string } | null {
  const candidates: { platform: Platform; manager: GeneratorManager }[] = [
    { platform: "windows", manager: "winget" },
    { platform: "macos", manager: "brew" },
    { platform: "linux", manager: "flatpak" },
    { platform: "linux", manager: "apt" },
  ];
  for (const c of candidates) {
    const res = generateKit({
      appIds: [app.id],
      catalog,
      platform: c.platform,
      manager: c.manager,
      mode: "install",
      generatedAt: "2026-12-25",
    });
    if (!res.isEmpty) {
      return { label: `${c.platform} · ${c.manager}`, command: res.command };
    }
  }
  return null;
}

function managerList(app: CatalogApp): string {
  const list = [
    ...(app.install.windows ?? []),
    ...(app.install.macos ?? []),
    ...(app.install.linux ?? []),
  ].map((o) => o.manager);
  return [...new Set(list)].join(", ") || "manual only";
}

export default async function ComparePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pair = getComparePairBySlug(slug);
  if (!pair) notFound();

  const catalog = loadCatalog();
  const iconMap = getLocalIconMap();
  const cmdA = getQuickCommand(pair.appA, catalog);
  const cmdB = getQuickCommand(pair.appB, catalog);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/guides" className="hover:text-foreground">
          Guides
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground">
          {pair.appA.name} vs {pair.appB.name}
        </span>
      </nav>

      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <Badge variant="outline" className="w-fit">
          Side-by-side comparison
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight">
          {pair.appA.name} vs {pair.appB.name}
        </h1>
        <p className="text-sm text-muted-foreground">{pair.summary}</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {[
          { app: pair.appA, cmd: cmdA },
          { app: pair.appB, cmd: cmdB },
        ].map(({ app, cmd }) => (
          <section
            key={app.id}
            className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-l1"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <AppIcon name={app.name} src={iconMap.get(app.id)} />
                <div>
                  <Link
                    href={`/apps/${app.id}`}
                    className="text-lg font-semibold tracking-tight hover:text-primary"
                  >
                    {app.name}
                  </Link>
                  <div className="mt-1">
                    <TierBadge tier={app.tier} />
                  </div>
                </div>
              </div>
              <AddToKitButton appId={app.id} appName={app.name} />
            </div>

            <p className="text-sm text-muted-foreground">{app.summary}</p>

            <dl className="grid grid-cols-2 gap-3 rounded-md border border-border bg-surface-muted p-3 text-xs">
              <div>
                <dt className="text-muted-foreground">Platforms</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {app.platforms
                    .map((p) =>
                      p === "macos"
                        ? "macOS"
                        : p === "windows"
                          ? "Windows"
                          : "Linux",
                    )
                    .join(", ") || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Licence</dt>
                <dd className="mt-0.5 font-medium text-foreground">
                  {app.licence?.spdx ?? app.licence?.type ?? "—"}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-muted-foreground">Verified managers</dt>
                <dd className="mt-0.5 font-mono text-foreground">
                  {managerList(app)}
                </dd>
              </div>
            </dl>

            {cmd && <CommandBlock title={cmd.label} code={cmd.command} />}

            <div className="mt-auto flex flex-wrap gap-2 pt-2">
              <Button asChild size="sm" variant="outline">
                <Link href={`/apps/${app.id}`}>View app page</Link>
              </Button>
              <Button asChild size="sm" variant="ghost">
                <a
                  href={app.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official site
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
