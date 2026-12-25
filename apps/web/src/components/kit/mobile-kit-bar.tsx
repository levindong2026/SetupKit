"use client";

import { ArrowRight, Package } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useKit } from "./kit-provider";

export function MobileKitBar() {
  const { state } = useKit();
  const pathname = usePathname();
  const count = state.appIds.length;

  if (count === 0 || pathname === "/kit") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface p-3 shadow-l3 md:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-sm font-medium text-foreground tabular-nums">
          <Package className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>
            {count} {count === 1 ? "app" : "apps"} in kit
          </span>
        </div>
        <Button asChild size="sm">
          <Link href="/kit">
            Get command
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
