import type { Metadata } from "next";
import Link from "next/link";
import { SubmitCheckerForm } from "@/components/submit/submit-checker-form";

export const metadata: Metadata = {
  title: "Submit Checker — SetupKit",
  description:
    "Check whether a GitHub repository is eligible for SetupKit Tier C discovery. Read-only, no account required, no data stored.",
};

export default function SubmitPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-2 border-b border-border pb-5">
        <h1 className="text-3xl font-semibold tracking-tight">
          Check a GitHub repository
        </h1>
        <p className="text-sm text-muted-foreground">
          Paste any open-source desktop app repository on{" "}
          <span className="font-mono">github.com</span> to check licence, latest
          release, desktop assets, checksums, and whether it is already in the{" "}
          <Link
            href="/apps"
            className="font-medium text-primary hover:underline"
          >
            verified catalog
          </Link>{" "}
          or{" "}
          <Link
            href="/discover"
            className="font-medium text-primary hover:underline"
          >
            Tier C discovery
          </Link>
          .
        </p>
      </header>

      <SubmitCheckerForm />

      <section className="rounded-lg border border-border bg-surface-muted p-4 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">Privacy &amp; security</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>No repository URLs, results, or IP addresses are saved.</li>
          <li>No account or sign-in required.</li>
          <li>
            Server fetches only allow-listed{" "}
            <span className="font-mono">api.github.com</span> endpoints for
            strictly validated <span className="font-mono">owner/repo</span>{" "}
            inputs.
          </li>
        </ul>
      </section>
    </div>
  );
}
