import type { DiscoveryApp } from "@setupkit/catalog-schema";
import { Scale, Star } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatStars } from "@/lib/discovery";
import { formatCategoryLabel } from "@/lib/format";

export function DiscoveryResultCard({ app }: { app: DiscoveryApp }) {
  return (
    <Link
      href={`/discover/${app.id}`}
      className="flex h-full flex-col gap-2 rounded-lg border border-border bg-surface p-4 shadow-l1 transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold tracking-tight text-foreground">
            {app.name}
          </h3>
          <p className="truncate font-mono text-xs text-muted-foreground">
            {app.repo}
          </p>
        </div>
        <Badge variant="discovery" className="shrink-0">
          Tier C
        </Badge>
      </div>

      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
        {app.summary}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border pt-2.5 text-xs text-muted-foreground tabular-nums">
        <span className="inline-flex items-center gap-1">
          <Star className="h-3.5 w-3.5" aria-hidden="true" />
          {formatStars(app.stars)}
        </span>
        {app.licence_spdx && (
          <span className="inline-flex items-center gap-1">
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            {app.licence_spdx}
          </span>
        )}
        <span>{formatCategoryLabel(app.category)}</span>
      </div>
    </Link>
  );
}
