"use client";

import type { Category, Platform } from "@setupkit/catalog-schema";
import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCategoryLabel } from "@/lib/format";

const SELECT_CLS =
  "h-9 rounded-md border border-input bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function DiscoveryControls({
  categories,
  initialQuery,
  initialPlatform,
  initialCategory,
  totalFiltered,
}: {
  categories: readonly Category[];
  initialQuery: string;
  initialPlatform: Platform | "all";
  initialCategory: Category | "all";
  totalFiltered: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(initialQuery);

  useEffect(() => {
    setQ(initialQuery);
  }, [initialQuery]);

  function updateParams(patch: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("page");
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === "all") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `/discover?${qs}` : "/discover", { scroll: false });
  }

  const hasFilters =
    Boolean(initialQuery) ||
    initialPlatform !== "all" ||
    initialCategory !== "all";

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-l1">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          className="relative flex w-full min-w-0 flex-1 items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ q: q.trim() || undefined });
          }}
        >
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search GitHub releases (localsend, bruno, zed...)"
              aria-label="Search GitHub discovery apps"
              className="h-9 pl-9"
            />
          </div>
          <Button
            type="submit"
            size="sm"
            variant="outline"
            className="shrink-0"
          >
            Filter
          </Button>
        </form>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <label htmlFor="discover-platform" className="sr-only">
            Platform
          </label>
          <select
            id="discover-platform"
            className={`${SELECT_CLS} w-full sm:w-auto`}
            value={initialPlatform}
            onChange={(e) => updateParams({ platform: e.target.value })}
          >
            <option value="all">All platforms</option>
            <option value="windows">Windows</option>
            <option value="macos">macOS</option>
            <option value="linux">Linux</option>
          </select>

          <label htmlFor="discover-category" className="sr-only">
            Category
          </label>
          <select
            id="discover-category"
            className={`${SELECT_CLS} w-full sm:w-auto`}
            value={initialCategory}
            onChange={(e) => updateParams({ category: e.target.value })}
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {formatCategoryLabel(cat)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="tabular-nums">
          Showing {totalFiltered} Tier C GitHub release{" "}
          {totalFiltered === 1 ? "app" : "apps"}
        </span>
        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 px-2 text-xs"
            onClick={() => {
              setQ("");
              router.replace("/discover", { scroll: false });
            }}
          >
            <X className="h-3 w-3" aria-hidden="true" />
            Clear filters
          </Button>
        )}
      </div>
    </div>
  );
}
