"use client";

import type { HTMLAttributes, MouseEvent } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Token-adapted subtle spotlight surface (zero glow blobs, zero rainbow).
 * Uses semantic --primary token at low alpha on pointer hover only.
 */
export function SpotlightCard({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const [pos, setPos] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  function onMouseMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: decorative pointer hover spotlight only
    <div
      onMouseMove={onMouseMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={cn(
        "relative overflow-hidden rounded-lg border border-border bg-surface shadow-l1 transition-colors hover:border-input",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${pos.x}px ${pos.y}px, color-mix(in oklch, var(--primary) 8%, transparent), transparent 70%)`,
        }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
