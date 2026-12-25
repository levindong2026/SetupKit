import type { Category } from "@setupkit/catalog-schema";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddAllToKitButton } from "@/components/catalog/add-all-to-kit-button";
import { AppCard } from "@/components/catalog/app-card";
import { Badge } from "@/components/ui/badge";
import { getLocalIconMap, loadCatalog } from "@/lib/catalog";
import { formatCategoryLabel } from "@/lib/format";

function getQualifiedCategories() {
  const catalog = loadCatalog();
  const counts = new Map<Category, number>();
  for (const app of catalog) {
    for (const c of app.categories) {
      counts.set(c, (counts.get(c) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count >= 5)
    .map(([cat]) => cat);
}

export function generateStaticParams() {
  return getQualifiedCategories().map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const label = formatCategoryLabel(category);
  return {
    title: `Best ${label} — SetupKit`,
    description: `Verified ${label.toLowerCase()} in SetupKit, ordered deterministically by verified install coverage and name. Zero paid rankings.`,
    alternates: { canonical: `/best/${category}` },
  };
}

export default async function BestCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const catalog = loadCatalog();
  const apps = catalog
    .filter(
      (a) =>
        a.categories.includes(category as Category) && a.status !== "sunset",
    )
    .sort((a, b) => {
      const countA =
        (a.install.windows?.length ?? 0) +
        (a.install.macos?.length ?? 0) +
        (a.install.linux?.length ?? 0);
      const countB =
        (b.install.windows?.length ?? 0) +
        (b.install.macos?.length ?? 0) +
        (b.install.linux?.length ?? 0);
      return countB - countA || a.name.localeCompare(b.name);
    });

  if (apps.length < 5) notFound();

  const iconMap = getLocalIconMap();
  const label = formatCategoryLabel(category);
  const tierAIds = apps.filter((a) => a.tier === "A").map((a) => a.id);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/guides" className="hover:text-foreground">
          Guides
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground">Best {label}</span>
      </nav>

      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">Derived list · no paid ranking</Badge>
            <span className="text-xs text-muted-foreground tabular-nums">
              {apps.length} active apps
            </span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">
            Best {label}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Sorted deterministically by{" "}
            <span className="font-medium text-foreground">
              verified package-manager coverage, then alphabetically
            </span>
            . No invented scores or sponsored positions.
          </p>
        </div>
        {tierAIds.length > 0 && (
          <AddAllToKitButton
            appIds={tierAIds}
            label={`Add all Tier A (${tierAIds.length}) to kit`}
          />
        )}
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {apps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            iconSrc={iconMap.get(app.id)}
            platform="all"
          />
        ))}
      </div>
    </div>
  );
}
