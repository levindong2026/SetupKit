import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Catalog — SetupKit",
  robots: { index: false, follow: false },
};

export default async function AppsPlaceholderPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; platform?: string; preset?: string }>;
}) {
  const params = await searchParams;
  const filterSummary = [
    params.q ? `Query: "${params.q}"` : null,
    params.platform ? `Platform: ${params.platform}` : null,
    params.preset ? `Preset: ${params.preset}` : null,
  ].filter(Boolean);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Catalog</h1>
      <p className="text-sm text-muted-foreground">
        Full catalog grid, filters, and Pagefind search arrive in T7.
      </p>
      {filterSummary.length > 0 && (
        <div className="rounded-md border border-border bg-surface p-4 font-mono text-xs text-foreground">
          {filterSummary.join(" · ")}
        </div>
      )}
      <div>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
