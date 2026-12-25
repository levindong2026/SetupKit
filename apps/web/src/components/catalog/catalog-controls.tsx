"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { CatalogFilterParams, SortOption } from "@/lib/catalog";
import { formatCategoryLabel, formatPresetLabel } from "@/lib/format";

interface CatalogControlsProps {
  params: CatalogFilterParams;
  resultCount: number;
  categories: readonly string[];
  presets: readonly string[];
}

function buildUrl(
  next: Partial<CatalogFilterParams>,
  base: CatalogFilterParams,
) {
  const merged: CatalogFilterParams = { ...base, ...next };
  const sp = new URLSearchParams();
  if (merged.q.trim()) sp.set("q", merged.q.trim());
  if (merged.platform !== "all") sp.set("platform", merged.platform);
  if (merged.category !== "all") sp.set("category", merged.category);
  if (merged.tier !== "all") sp.set("tier", merged.tier);
  if (merged.preset !== "all") sp.set("preset", merged.preset);
  if (merged.sort !== "name") sp.set("sort", merged.sort);
  const qs = sp.toString();
  return qs ? `/apps?${qs}` : "/apps";
}

function hasActiveFilters(p: CatalogFilterParams): boolean {
  return (
    p.q.length > 0 ||
    p.platform !== "all" ||
    p.category !== "all" ||
    p.tier !== "all" ||
    p.preset !== "all" ||
    p.sort !== "name"
  );
}

const SELECT_CLS =
  "h-9 w-full rounded-md border border-input bg-surface px-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function FilterFields({
  params,
  categories,
  presets,
  onUpdate,
  onReset,
}: {
  params: CatalogFilterParams;
  categories: readonly string[];
  presets: readonly string[];
  onUpdate: (next: Partial<CatalogFilterParams>) => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="filter-platform" className="text-xs font-medium">
          Platform
        </label>
        <select
          id="filter-platform"
          className={SELECT_CLS}
          value={params.platform}
          onChange={(e) =>
            onUpdate({
              platform: e.target.value as CatalogFilterParams["platform"],
            })
          }
        >
          <option value="all">All platforms</option>
          <option value="windows">Windows</option>
          <option value="macos">macOS</option>
          <option value="linux">Linux</option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="filter-category" className="text-xs font-medium">
          Category
        </label>
        <select
          id="filter-category"
          className={SELECT_CLS}
          value={params.category}
          onChange={(e) =>
            onUpdate({
              category: e.target.value as CatalogFilterParams["category"],
            })
          }
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {formatCategoryLabel(c)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="filter-tier" className="text-xs font-medium">
          Trust tier
        </label>
        <select
          id="filter-tier"
          className={SELECT_CLS}
          value={params.tier}
          onChange={(e) =>
            onUpdate({ tier: e.target.value as CatalogFilterParams["tier"] })
          }
        >
          <option value="all">All tiers</option>
          <option value="A">Tier A — Verified install</option>
          <option value="B">Tier B — Official download</option>
          <option value="C">Tier C — GitHub release</option>
          <option value="D">Tier D — Dev package</option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="filter-preset" className="text-xs font-medium">
          Preset kit
        </label>
        <select
          id="filter-preset"
          className={SELECT_CLS}
          value={params.preset}
          onChange={(e) =>
            onUpdate({
              preset: e.target.value as CatalogFilterParams["preset"],
            })
          }
        >
          <option value="all">All presets</option>
          {presets.map((pr) => (
            <option key={pr} value={pr}>
              {formatPresetLabel(pr)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="filter-sort" className="text-xs font-medium">
          Sort by
        </label>
        <select
          id="filter-sort"
          className={SELECT_CLS}
          value={params.sort}
          onChange={(e) => onUpdate({ sort: e.target.value as SortOption })}
        >
          <option value="name">Name (A–Z)</option>
          <option value="managers">Most managers</option>
          <option value="verified">Recently verified</option>
        </select>
      </div>

      {hasActiveFilters(params) && (
        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="w-full"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          Clear all filters
        </Button>
      )}
    </div>
  );
}

export function CatalogToolbar({
  params,
  resultCount,
  categories,
  presets,
}: CatalogControlsProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(params.q);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    setQuery(params.q);
  }, [params.q]);

  // Press `/` outside inputs to focus catalog search
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function update(next: Partial<CatalogFilterParams>) {
    setSheetOpen(false);
    router.push(buildUrl(next, params));
  }

  function reset() {
    setQuery("");
    setSheetOpen(false);
    router.push("/apps");
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    update({ q: query });
  }

  return (
    <div className="flex flex-col gap-3">
      <search aria-label="Filter catalog apps">
        <form onSubmit={onSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search apps by name, id, tag, or summary (/ to focus)"
              aria-label="Search catalog apps"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Search
          </Button>
        </form>
      </search>

      {/* Sticky mobile result bar + Sheet filter trigger */}
      <div className="sticky top-14 z-30 flex items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 py-2 lg:hidden">
        <span className="text-xs font-medium text-foreground tabular-nums">
          {resultCount} {resultCount === 1 ? "app" : "apps"}
        </span>
        <div className="flex items-center gap-2">
          {hasActiveFilters(params) && (
            <Button variant="ghost" size="sm" onClick={reset}>
              Clear
            </Button>
          )}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Filters</SheetTitle>
                <SheetDescription>
                  Narrow apps by platform, category, trust tier, or preset.
                </SheetDescription>
              </SheetHeader>
              <FilterFields
                params={params}
                categories={categories}
                presets={presets}
                onUpdate={update}
                onReset={reset}
              />
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </div>
  );
}

export function CatalogSidebar({
  params,
  categories,
  presets,
}: Omit<CatalogControlsProps, "resultCount">) {
  const router = useRouter();
  return (
    <aside
      aria-label="Catalog filters"
      className="hidden w-60 shrink-0 lg:block"
    >
      <div className="sticky top-20 rounded-lg border border-border bg-surface p-4 shadow-l1">
        <h2 className="mb-3 text-sm font-semibold">Filters</h2>
        <FilterFields
          params={params}
          categories={categories}
          presets={presets}
          onUpdate={(next) => router.push(buildUrl(next, params))}
          onReset={() => router.push("/apps")}
        />
      </div>
    </aside>
  );
}
