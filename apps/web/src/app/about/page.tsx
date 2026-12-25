import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { deriveCatalogCounts, loadCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "About — SetupKit",
  description:
    "SetupKit is an open-source, cross-platform setup kit builder licensed GPL-3.0-or-later.",
};

export default function AboutPage() {
  const counts = deriveCatalogCounts(loadCatalog());

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12 sm:px-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-3xl font-semibold tracking-tight">
          About SetupKit
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every app. Official source. One setup.
        </p>
      </header>

      <section className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
        <p>
          SetupKit helps you discover official and open-source software, judge
          its trust level, assemble a kit for a fresh or existing machine, and
          export one transparent command or script for Windows, macOS, or Linux.
        </p>
        <p className="tabular-nums">
          The current curated catalog tracks{" "}
          <strong className="text-foreground">{counts.total} apps</strong> (
          {counts.byPlatform.windows} Windows, {counts.byPlatform.macos} macOS,{" "}
          {counts.byPlatform.linux} Linux) with{" "}
          <strong className="text-foreground">
            {counts.verifiedInstallOptions} verified package options
          </strong>
          .
        </p>
        <p>
          <strong className="text-foreground">No paid ranking.</strong> SetupKit
          never sells placement, never bundles third-party installers, and never
          hides behind an opaque executable.
        </p>
        <p>
          <strong className="text-foreground">Open source.</strong> Licensed
          under{" "}
          <code className="font-mono text-foreground">GPL-3.0-or-later</code>.
          Copyright (c) 2026 Priyanshu Agarwal.
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/trust">Read trust rules</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/changelog">View changelog</Link>
        </Button>
      </div>
    </div>
  );
}
