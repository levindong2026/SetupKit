import type { Platform } from "@setupkit/catalog-schema";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Download,
  ExternalLink,
  GitBranch,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddDiscoveryToKitButton } from "@/components/discovery/add-discovery-to-kit-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { loadCatalog } from "@/lib/catalog";
import {
  formatBytes,
  formatStars,
  getDiscoveryAppById,
  loadDiscovery,
  matchDiscoveryToCatalog,
} from "@/lib/discovery";
import { formatCategoryLabel } from "@/lib/format";

const PLATFORM_LABELS: Record<Platform, string> = {
  windows: "Windows",
  macos: "macOS",
  linux: "Linux",
};

export function generateStaticParams() {
  return loadDiscovery().apps.map((app) => ({ id: app.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const app = getDiscoveryAppById(id);
  if (!app) return {};
  return {
    title: `${app.name} (GitHub Release) — SetupKit`,
    description: app.summary,
    alternates: { canonical: `/discover/${app.id}` },
  };
}

export default async function DiscoveryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const app = getDiscoveryAppById(id);
  if (!app) notFound();
  const matched = matchDiscoveryToCatalog(app, loadCatalog());

  const grouped = (["windows", "macos", "linux"] as Platform[])
    .map((platform) => ({
      platform,
      assets: app.assets.filter((a) => a.platform === platform),
    }))
    .filter((g) => g.assets.length > 0);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/discover" className="hover:text-foreground">
          Discover
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          href={`/discover?category=${app.category}`}
          className="hover:text-foreground"
        >
          {formatCategoryLabel(app.category)}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground">{app.name}</span>
      </nav>

      <header className="flex flex-col gap-4 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="discovery">Tier C · GitHub release</Badge>
          <Badge variant="outline">{formatCategoryLabel(app.category)}</Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {app.repo}
          </span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight">{app.name}</h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          {app.summary}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Star className="h-4 w-4" aria-hidden="true" />
            {formatStars(app.stars)} stars
          </span>
          {app.licence_spdx && (
            <span className="inline-flex items-center gap-1.5">
              <Scale className="h-4 w-4" aria-hidden="true" />
              {app.licence_spdx}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <GitBranch className="h-4 w-4" aria-hidden="true" />
            {app.release_tag}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4" aria-hidden="true" />
            Released {app.last_release}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <AddDiscoveryToKitButton discoveryId={app.id} name={app.name} />
          <Button asChild variant="outline">
            <a href={app.repo_url} target="_blank" rel="noopener noreferrer">
              View repository
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
          <Button asChild variant="outline">
            <a href={app.release_url} target="_blank" rel="noopener noreferrer">
              Latest release
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
          {app.homepage && (
            <Button asChild variant="ghost">
              <a href={app.homepage} target="_blank" rel="noopener noreferrer">
                Homepage
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </Button>
          )}
        </div>
      </header>

      {matched && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-verified/30 bg-verified-bg p-4 text-sm text-verified">
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Verified install available</p>
              <p className="text-xs opacity-90">
                {matched.name} is already in the verified Tier A catalog with
                package-manager commands.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href={`/apps/${matched.id}`}>View verified app</Link>
          </Button>
        </div>
      )}

      <div
        role="note"
        className="flex items-start gap-3 rounded-md border border-warning/30 bg-warning-bg p-4 text-sm text-warning"
      >
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Not in scripts until verified</p>
          <p className="mt-1 text-xs opacity-90">
            This entry comes directly from GitHub Releases (Tier C discovery).
            Adding it to your kit places it in the{" "}
            <span className="font-medium">Manual checklist</span> only — it is
            excluded from generated commands and scripts until verified in a
            package manager.
          </p>
        </div>
      </div>

      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight">
            Release assets ({app.release_tag})
          </h2>
          <span className="text-xs text-muted-foreground">
            Direct developer downloads from github.com · fetched{" "}
            {app.fetched_at}
          </span>
        </div>

        <div className="flex flex-col gap-5">
          {grouped.map(({ platform, assets }) => (
            <div
              key={platform}
              className="rounded-lg border border-border bg-surface p-4 shadow-l1"
            >
              <h3 className="mb-3 text-sm font-semibold">
                {PLATFORM_LABELS[platform]} ({assets.length})
              </h3>
              <ul className="flex flex-col gap-2">
                {assets.map((asset) => (
                  <li
                    key={asset.name}
                    className="flex flex-col gap-2 rounded-md border border-border bg-surface-muted p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="break-all font-mono text-xs font-medium text-foreground">
                        {asset.name}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                        <Badge variant="outline" className="text-xs">
                          {asset.format}
                        </Badge>
                        {asset.arch && (
                          <Badge variant="secondary" className="text-xs">
                            {asset.arch}
                          </Badge>
                        )}
                        <span>{formatBytes(asset.size_bytes)}</span>
                      </div>
                    </div>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                    >
                      <a
                        href={asset.download_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Download
                      </a>
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {app.checksum_assets.length > 0 && (
        <section className="rounded-lg border border-border bg-surface p-4 shadow-l1">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-verified" aria-hidden="true" />
            <h2 className="text-sm font-semibold">
              Published checksums &amp; signatures
            </h2>
          </div>
          <ul className="flex flex-col gap-2">
            {app.checksum_assets.map((chk) => (
              <li
                key={chk.name}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface-muted px-3 py-2 text-xs"
              >
                <span className="break-all font-mono">{chk.name}</span>
                <a
                  href={chk.download_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                >
                  Download ({formatBytes(chk.size_bytes)})
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
