"use client";

import { useState } from "react";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return (parts[0] ?? "?").slice(0, 2).toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase();
}

/**
 * Uniform fixed-size app icon tile.
 * Uses --icon-tile-bg (light surface even in dark mode) with subtle ring so dark
 * monochrome vendor marks (e.g. GitHub/AeroSpace) remain crisp and legible.
 */
export function AppIcon({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-icon-tile-bg font-mono text-xs font-semibold text-icon-tile-fg ring-1 ring-border"
      >
        {getInitials(name)}
      </span>
    );
  }

  return (
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-icon-tile-bg p-1.5 ring-1 ring-border">
      {/* biome-ignore lint/performance/noImgElement: fixed-size local icon with onError fallback */}
      <img
        src={src}
        alt=""
        width={28}
        height={28}
        loading="lazy"
        decoding="async"
        className="h-7 w-7 object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
