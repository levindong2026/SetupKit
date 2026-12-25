import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getAppById } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "App details — SetupKit",
  robots: { index: false, follow: false },
};

export default async function AppDetailPlaceholderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const app = getAppById(id);
  if (!app) notFound();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">{app.name}</h1>
      <p className="text-sm text-muted-foreground">{app.summary}</p>
      <p className="rounded-md border border-border bg-surface p-4 text-xs text-muted-foreground">
        Full install options table, trust panel, screenshots, and alternatives
        arrive in T9.
      </p>
      <div>
        <Button asChild variant="outline">
          <Link href="/apps">Back to catalog</Link>
        </Button>
      </div>
    </div>
  );
}
