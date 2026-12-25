"use client";

import type { Tier } from "@setupkit/catalog-schema";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { matchesWordPrefix } from "@/lib/search/match";

export interface SearchCatalogItem {
  id: string;
  name: string;
  summary: string;
  tier: Tier;
}

export interface SearchDiscoveryItem {
  id: string;
  name: string;
  summary: string;
  repo: string;
}

const TIER_BADGE_VARIANT = {
  A: "verified",
  B: "official",
  C: "discovery",
  D: "dev",
} as const;

interface SearchPaletteProps {
  items: readonly SearchCatalogItem[];
  discoveryItems: readonly SearchDiscoveryItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function scoreSearchItem(
  query: string,
  item: {
    id: string;
    name: string;
    summary: string;
    repo?: string;
  },
): number {
  const name = item.name.toLowerCase();
  const id = item.id.toLowerCase();
  if (name === query || id === query) return 100;
  if (name.startsWith(query) || id.startsWith(query)) return 75;
  if (
    matchesWordPrefix(item.name, query) ||
    matchesWordPrefix(item.id, query) ||
    matchesWordPrefix(item.repo ?? "", query)
  ) {
    return 50;
  }
  if (matchesWordPrefix(item.summary, query)) return 15;
  return 0;
}

function filterAndRank<T extends { id: string; name: string; summary: string }>(
  query: string,
  items: readonly T[],
): T[] {
  if (!query) return [...items];
  return items
    .map((item) => ({ item, score: scoreSearchItem(query, item) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .map((entry) => entry.item);
}

export function SearchPalette({
  items,
  discoveryItems,
  open: controlledOpen,
  onOpenChange,
}: SearchPaletteProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const queryLower = query.trim().toLowerCase();
  const visibleCatalog = filterAndRank(queryLower, items);
  const visibleDiscovery = filterAndRank(queryLower, discoveryItems);

  function setOpen(next: boolean) {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  });

  function selectPath(path: string) {
    setOpen(false);
    setQuery("");
    router.push(path);
  }

  function goToSearch(term: string) {
    const trimmed = term.trim();
    setOpen(false);
    setQuery("");
    if (trimmed.length > 0) {
      router.push(`/apps?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/apps");
    }
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Search SetupKit"
      description="Search curated catalog apps and Tier C GitHub releases."
      shouldFilter={false}
    >
      <CommandInput
        placeholder="Search apps and GitHub releases (vscode, rustyfiles...)"
        value={query}
        onValueChange={setQuery}
        onKeyDown={(e) => {
          if (e.key === "Enter" && query.trim().length > 0) {
            const active = document.querySelector(
              '[cmdk-item][aria-selected="true"]',
            );
            if (!active) {
              e.preventDefault();
              goToSearch(query);
            }
          }
        }}
      />
      <CommandList>
        {visibleCatalog.length === 0 && visibleDiscovery.length === 0 && (
          <CommandEmpty>
            No matches in Catalog or Discover. Press Enter to view all results
            for &ldquo;{query}&rdquo;.
          </CommandEmpty>
        )}
        {visibleCatalog.length > 0 && (
          <CommandGroup heading="Catalog">
            {visibleCatalog.map((item) => (
              <CommandItem
                key={`catalog-${item.id}`}
                value={`catalog ${item.name} ${item.id} ${item.summary}`}
                onSelect={() => selectPath(`/apps/${item.id}`)}
              >
                <span className="truncate font-medium">{item.name}</span>
                <Badge
                  variant={TIER_BADGE_VARIANT[item.tier]}
                  className="ml-auto shrink-0 text-xs"
                >
                  Tier {item.tier}
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {visibleDiscovery.length > 0 && (
          <CommandGroup heading="Discover (Tier C)">
            {visibleDiscovery.map((item) => (
              <CommandItem
                key={`discovery-${item.id}`}
                value={`discover ${item.name} ${item.id} ${item.repo} ${item.summary}`}
                onSelect={() => selectPath(`/discover/${item.id}`)}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{item.name}</span>
                  <span className="truncate font-mono text-xs text-muted-foreground">
                    {item.repo}
                  </span>
                </span>
                <Badge variant="discovery" className="ml-auto shrink-0 text-xs">
                  Tier C
                </Badge>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
