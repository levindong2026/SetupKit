import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommandBlock } from "@/components/ui/command-block";
import { loadCatalog } from "@/lib/catalog";
import { generateKit } from "@/lib/generate";
import { GUIDES, getGuideBySlug } from "@/lib/guides";

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} — SetupKit Guides`,
    description: guide.summary,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const catalog = loadCatalog();
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: static FAQ JSON-LD
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
      >
        <Link href="/guides" className="hover:text-foreground">
          Guides
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-foreground">{guide.title}</span>
      </nav>

      <header className="flex flex-col gap-3 border-b border-border pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{guide.audience}</Badge>
          <span className="text-xs text-muted-foreground tabular-nums">
            {guide.readMinutes} min read
          </span>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">{guide.title}</h1>
        <p className="text-base text-muted-foreground">{guide.summary}</p>
      </header>

      <ol className="flex flex-col gap-6">
        {guide.steps.map((step, i) => {
          const preview = step.exampleKit
            ? generateKit({
                appIds: step.exampleKit.appIds,
                catalog,
                platform: step.exampleKit.platform,
                manager: step.exampleKit.manager,
                mode: "install",
                generatedAt: "2026-12-25",
              })
            : null;
          return (
            <li
              key={step.title}
              className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground tabular-nums">
                  {i + 1}
                </span>
                <h2 className="text-lg font-semibold tracking-tight">
                  {step.title}
                </h2>
              </div>
              <p className="text-sm text-muted-foreground">{step.body}</p>
              {preview && !preview.isEmpty && step.exampleKit && (
                <CommandBlock
                  title={step.exampleKit.label}
                  code={preview.command}
                />
              )}
              {step.link && (
                <div>
                  <Button asChild size="sm" variant="outline">
                    <Link href={step.link.href}>{step.link.label}</Link>
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {guide.faqs.length > 0 && (
        <section className="flex flex-col gap-3 border-t border-border pt-6">
          <h2 className="text-xl font-semibold tracking-tight">
            Frequently asked questions
          </h2>
          <div className="flex flex-col gap-3">
            {guide.faqs.map((f) => (
              <div
                key={f.question}
                className="rounded-md border border-border bg-surface-muted p-4"
              >
                <h3 className="text-sm font-semibold text-foreground">
                  {f.question}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="flex flex-wrap gap-2 border-t border-border pt-6">
        {guide.relatedLinks.map((l) => (
          <Button key={l.href} asChild variant="outline" size="sm">
            <Link href={l.href}>{l.label}</Link>
          </Button>
        ))}
      </footer>
    </article>
  );
}
