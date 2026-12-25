"use client";

import { Package } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useKit } from "./kit-provider";

export function KitHeaderButton() {
  const { state } = useKit();
  const count = state.appIds.length;

  return (
    <Button asChild variant="outline" size="sm" className="h-9 gap-1.5 px-3">
      <Link href="/kit">
        <Package className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Kit</span>
        <Badge
          variant={count > 0 ? "default" : "secondary"}
          className="px-1.5 py-0 text-xs tabular-nums"
        >
          {count}
          <span className="sr-only"> selected</span>
        </Badge>
      </Link>
    </Button>
  );
}
