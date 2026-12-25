import type { CatalogApp } from "@setupkit/catalog-schema";
import { Laptop, Monitor, Terminal } from "lucide-react";
import Link from "next/link";
import { AddToKitButton } from "@/components/kit/add-to-kit-button";
import { Badge } from "@/components/ui/badge";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { PlatformFilter } from "@/lib/catalog";
import { formatCategoryLabel } from "@/lib/format";
import { AppIcon } from "./app-icon";
import { StaleBadge, TierBadge } from "./tier-badge";

function managersForCard(app: CatalogApp, platform: PlatformFilter): string[] {
  const set = new Set<string>();
  const targets =
    platform === "all" ? (["windows", "macos", "linux"] as const) : [platform];
  for (const p of targets) {
    for (const opt of app.install[p] ?? []) {
      set.add(opt.manager);
    }
  }
  return [...set];
}

export function AppCard({
  app,
  iconSrc,
  platform,
}: {
  app: CatalogApp;
  iconSrc?: string;
  platform: PlatformFilter;
}) {
  const managers = managersForCard(app, platform);
  const shownManagers = managers.slice(0, 4);
  const extraCount = managers.length - shownManagers.length;
  const primaryCategory = formatCategoryLabel(app.categories[0] ?? "utilities");

  return (
    <SpotlightCard className="h-full">
      <Link
        href={`/apps/${app.id}`}
        className="flex h-full flex-col gap-3 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <div className="flex items-start gap-3">
          <AppIcon name={app.name} src={iconSrc} />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-semibold text-foreground">
              {app.name}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {primaryCategory}
            </p>
          </div>
          <AddToKitButton
            appId={app.id}
            appName={app.name}
            disabledReason={
              app.status === "sunset"
                ? `Sunset app${app.statusUntil ? ` (cutoff ${app.statusUntil})` : ""} — excluded from scripts`
                : app.status === "discontinued"
                  ? "Discontinued app — excluded from scripts"
                  : undefined
            }
          />
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {app.summary}
        </p>

        <div className="mt-auto flex flex-col gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <TierBadge tier={app.tier} />
            {app.status === "sunset" && <StaleBadge label="Stale (sunset)" />}
            {app.status === "discontinued" && (
              <StaleBadge label="Discontinued" />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              {app.platforms.includes("windows") && (
                <span title="Windows">
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">Windows</span>
                </span>
              )}
              {app.platforms.includes("macos") && (
                <span title="macOS">
                  <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">macOS</span>
                </span>
              )}
              {app.platforms.includes("linux") && (
                <span title="Linux">
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="sr-only">Linux</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {shownManagers.map((m) => (
                <Badge
                  key={m}
                  variant="outline"
                  className="px-1.5 py-0 font-mono text-xs"
                >
                  {m}
                </Badge>
              ))}
              {extraCount > 0 && (
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  +{extraCount}
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </SpotlightCard>
  );
}
