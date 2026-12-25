import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Privacy — SetupKit",
  description:
    "SetupKit works anonymously with local browser storage and shareable URLs — no accounts or tracking cookies.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-12 sm:px-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-3xl font-semibold tracking-tight">Privacy</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Plain-language summary of how SetupKit handles your data.
        </p>
      </header>

      <section className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">
        <p>
          <strong className="text-foreground">No account required.</strong>{" "}
          Browsing the catalog, building a kit, copying commands, and sharing
          kit links all work anonymously.
        </p>
        <p>
          <strong className="text-foreground">Local storage only.</strong> Your
          selected kit and theme preference are stored in your browser&rsquo;s{" "}
          <code className="font-mono text-foreground">localStorage</code> (
          <code className="font-mono text-foreground">setupkit-kit</code> and{" "}
          <code className="font-mono text-foreground">setupkit-theme</code>).
          They are never sent to a SetupKit database.
        </p>
        <p>
          <strong className="text-foreground">Share links.</strong> When you
          share a kit link, the selected app IDs, platform, package manager, and
          mode are encoded directly in the URL query string.
        </p>
        <p>
          <strong className="text-foreground">Third-party links.</strong>{" "}
          Clicking an official website, download link, or registry link takes
          you to that provider under their own privacy policy.
        </p>
      </section>

      <div>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
