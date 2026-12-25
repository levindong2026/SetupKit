import type { Category } from "@setupkit/catalog-schema";
import { ArrowRight, BookOpen, GitCompare, ListChecks } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { loadCatalog } from "@/lib/catalog";
import { formatCategoryLabel } from "@/lib/format";
import { GUIDES, loadComparePairs } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Guides, Best-of & Comparisons — SetupKit",
  description:
    "Step-by-step setup guides for Windows, macOS, and Linux, category lists derived from verified catalog data, and side-by-side app comparisons.",
};

export default function GuidesIndexPage() {
  const catalog = loadCatalog();
  const catCounts = new Map<Category, number>();
  for (const app of catalog) {
    for (const c of app.categories) {
      catCounts.set(c, (catCounts.get(c) ?? 0) + 1);
    }
  }
  const bestCategories = [...catCounts.entries()]
    .filter(([, count]) => count >= 5)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const pairs = loadComparePairs();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <Badge variant="outline" className="w-fit">
          Guides &amp; docs
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight">
          Guides, Best-of &amp; Comparisons
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Practical setup guides generated from real catalog data. No invented
          ratings, no paid rankings, no fake commands.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-xl font-semibold tracking-tight">
            Setup guides ({GUIDES.length})
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="group flex h-full flex-col gap-2 rounded-lg border border-border bg-surface p-5 shadow-l1 transition-colors hover:border-foreground/25"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{g.audience}</span>
                <span className="tabular-nums">{g.readMinutes} min read</span>
              </div>
              <h3 className="text-base font-semibold tracking-tight group-hover:text-primary">
                {g.title}
              </h3>
              <p className="text-sm text-muted-foreground">{g.summary}</p>
              <span className="mt-auto inline-flex items-center gap-1 pt-2 text-xs font-medium text-primary">
                Read guide
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-xl font-semibold tracking-tight">
            Best by category ({bestCategories.length})
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {bestCategories.map(([cat, count]) => (
            <Link
              key={cat}
              href={`/best/${cat}`}
              className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-4 py-3 text-sm font-medium shadow-l1 transition-colors hover:border-foreground/25 hover:text-primary"
            >
              <span>Best {formatCategoryLabel(cat)}</span>
              <Badge variant="secondary" className="tabular-nums">
                {count}
              </Badge>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <GitCompare className="h-5 w-5 text-primary" aria-hidden="true" />
          <h2 className="text-xl font-semibold tracking-tight">
            Side-by-side comparisons ({pairs.length})
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {pairs.map((p) => (
            <Link
              key={p.slug}
              href={`/compare/${p.slug}`}
              className="flex flex-col gap-1 rounded-md border border-border bg-surface p-4 shadow-l1 transition-colors hover:border-foreground/25"
            >
              <span className="text-sm font-semibold text-foreground">
                {p.a} vs {p.b}
              </span>
              <span className="text-xs text-muted-foreground">{p.summary}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
