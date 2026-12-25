"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";

export interface SearchCatalogItem {
  id: string;
  name: string;
  summary: string;
  tier: "A" | "B" | "C" | "D";
}

interface SearchPaletteProps {
  items: readonly SearchCatalogItem[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SearchPalette({
  items,
  open: controlledOpen,
  onOpenChange,
}: SearchPaletteProps) {
  const router = useRouter();
  const [internalOpen, setInternalOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;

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
      title="Search SetupKit catalog"
      description="Search curated apps and press Enter to view results."
    >
      <CommandInput
        placeholder="Search apps (e.g. vscode, firefox, git)..."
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
        <CommandEmpty>
          No direct match. Press Enter to browse &ldquo;{query}&rdquo;.
        </CommandEmpty>
        <CommandGroup heading="Catalog Apps">
          {items.map((item) => (
            <CommandItem
              key={item.id}
              value={`${item.name} ${item.id} ${item.summary}`}
              onSelect={() => goToSearch(item.name)}
            >
              <span className="truncate font-medium">{item.name}</span>
              <CommandShortcut>Tier {item.tier}</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
