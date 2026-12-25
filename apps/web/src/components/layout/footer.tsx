import Link from "next/link";
import type { CatalogCounts } from "@/lib/catalog";

export function Footer({ counts }: { counts: CatalogCounts }) {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-1">
          <p className="font-medium text-foreground">
            SetupKit — GPL-3.0-or-later
          </p>
          <p className="tabular-nums">
            {counts.total} curated apps · {counts.verifiedInstallOptions}{" "}
            verified install options · No account required.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-4"
        >
          <Link href="/apps" className="hover:text-foreground">
            Catalog
          </Link>
          <Link href="/guides" className="hover:text-foreground">
            Guides
          </Link>
          <Link href="/kit" className="hover:text-foreground">
            My Kit
          </Link>
          <Link href="/trust" className="hover:text-foreground">
            Trust
          </Link>
          <Link href="/about" className="hover:text-foreground">
            About
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/changelog" className="hover:text-foreground">
            Changelog
          </Link>
          <Link href="/request" className="hover:text-foreground">
            Request an app
          </Link>
          <a href="/feed.xml" className="hover:text-foreground">
            RSS Feed
          </a>
        </nav>
      </div>
    </footer>
  );
}
