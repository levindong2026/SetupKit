import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Request an app — SetupKit",
  description:
    "How to request a new official or open-source app for the SetupKit catalog.",
};

export default function RequestAppPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Request an app</h1>
      <p className="text-sm text-muted-foreground">
        SetupKit only includes reviewed apps with verified official package IDs
        or direct official download links. The GitHub issue form is being wired
        up when the remake repository is published.
      </p>
      <div className="rounded-lg border border-border bg-surface p-5 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">What we check first</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Official homepage or primary repository URL</li>
          <li>
            Package IDs on winget, Scoop, Chocolatey, Homebrew, Flatpak, apt,
            dnf, or pacman
          </li>
          <li>Open-source or official vendor distribution (no mirrors)</li>
        </ul>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/submit">Open submit checker</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/apps">Back to catalog</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
