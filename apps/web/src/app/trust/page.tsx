import {
  CheckCircle2,
  Download,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { deriveCatalogCounts, loadCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Trust & Verification — SetupKit",
  description:
    "How SetupKit verifies package IDs, separates trust tiers, and generates transparent install commands.",
};

export default function TrustPage() {
  const counts = deriveCatalogCounts(loadCatalog());

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-2 border-b border-border pb-6">
        <div className="inline-flex items-center gap-2 text-primary">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wide">
            Trust &amp; Verification
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">
          How SetupKit keeps setups transparent
        </h1>
        <p className="text-sm text-muted-foreground tabular-nums">
          Currently tracking {counts.total} curated apps and{" "}
          {counts.verifiedInstallOptions} verified Tier A package options (
          {counts.unverifiedInstallOptions} unverified).
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Trust tiers</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
            <Badge variant="verified" className="w-fit">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Verified install (Tier A)
            </Badge>
            <p className="text-sm text-muted-foreground">
              Package IDs verified against official registries (winget-pkgs,
              Homebrew API, ScoopInstaller buckets, Chocolatey, Flathub, Debian,
              Fedora, Arch). Only Tier A entries enter generated scripts.
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
            <Badge variant="official" className="w-fit">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Official download (Tier B)
            </Badge>
            <p className="text-sm text-muted-foreground">
              Apps without a verified package-manager entry. Listed in a manual
              checklist with the official developer URL and reason.
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
            <Badge variant="discovery" className="w-fit">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              GitHub release (Tier C)
            </Badge>
            <p className="text-sm text-muted-foreground">
              Planned discovery layer (Phase 2). Badged and excluded from
              generated scripts until reviewed and promoted.
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4">
            <Badge variant="dev" className="w-fit">
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Dev package (Tier D)
            </Badge>
            <p className="text-sm text-muted-foreground">
              Ecosystem packages (npm, pip, cargo, go) kept separate from
              desktop app installation scripts.
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-5 text-sm text-muted-foreground">
        <h2 className="text-base font-semibold text-foreground">
          Non-negotiable safety rules
        </h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>
            Only allow-listed catalog package IDs validated against{" "}
            <code className="font-mono text-foreground">PACKAGE_ID_REGEX</code>{" "}
            enter scripts. User input never enters a shell command.
          </li>
          <li>
            No remote{" "}
            <code className="font-mono text-foreground">curl | sh</code>{" "}
            installers, no re-hosted binaries, no bundled offers.
          </li>
          <li>
            Uninstall commands require explicit confirmation before copy or
            download.
          </li>
          <li>
            Every script reports per-app success/failure and continues on error.
          </li>
          <li>
            Unknown data stays empty — SetupKit never invents sizes, ratings, or
            verification dates.
          </li>
        </ul>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/apps">Browse verified catalog</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/request">Report wrong ID or link</Link>
        </Button>
      </div>
    </div>
  );
}
