"use client";

import { Menu, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { KitHeaderButton } from "@/components/kit/kit-header-button";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { BrandMark } from "./brand-mark";
import { GitHubIcon } from "./github-icon";
import {
  type SearchCatalogItem,
  type SearchDiscoveryItem,
  SearchPalette,
} from "./search-palette";
import { ThemeToggle } from "./theme-toggle";

const NAV_LINKS = [
  { href: "/#platforms", label: "Windows" },
  { href: "/#platforms", label: "macOS" },
  { href: "/#platforms", label: "Linux" },
  { href: "/#presets", label: "Presets" },
  { href: "/discover", label: "Discover" },
  { href: "/guides", label: "Guides" },
  { href: "/submit", label: "Submit" },
  { href: "/#trust", label: "Trust" },
] as const;

export function Header({
  searchItems,
  discoveryItems,
}: {
  searchItems: readonly SearchCatalogItem[];
  discoveryItems: readonly SearchDiscoveryItem[];
}) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-sm text-base font-semibold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark className="h-5 w-5 text-primary" />
            <span>SetupKit</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="rounded-sm px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSearchOpen(true)}
            className="h-9 gap-2 px-3 text-muted-foreground"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Search</span>
            <kbd className="hidden rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground sm:inline">
              Ctrl+K
            </kbd>
          </Button>

          <KitHeaderButton />

          <ThemeToggle />

          <Button asChild variant="outline" size="icon">
            <a
              href="https://github.com/PriyanshuVault/SetupKit"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="SetupKit on GitHub"
            >
              <GitHubIcon className="h-4 w-4" />
            </a>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="md:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>SetupKit</SheetTitle>
                <SheetDescription>
                  Navigate platforms, presets, and trust documentation.
                </SheetDescription>
              </SheetHeader>
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1"
              >
                {NAV_LINKS.map((item) => (
                  <SheetClose key={item.label} asChild>
                    <Link
                      href={item.href}
                      className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                    >
                      {item.label}
                    </Link>
                  </SheetClose>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <SearchPalette
        items={searchItems}
        discoveryItems={discoveryItems}
        open={searchOpen}
        onOpenChange={setSearchOpen}
      />
    </header>
  );
}
