"use client";

import { Check, Plus } from "lucide-react";
import { useKit } from "@/components/kit/kit-provider";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

export function AddDiscoveryToKitButton({
  discoveryId,
  name,
  size = "default",
}: {
  discoveryId: string;
  name: string;
  size?: "sm" | "default";
}) {
  const { hasApp, toggleApp } = useKit();
  const { toast } = useToast();
  const kitId = `gh:${discoveryId}`;
  const inKit = hasApp(kitId);

  return (
    <Button
      type="button"
      size={size}
      variant={inKit ? "secondary" : "outline"}
      aria-pressed={inKit}
      onClick={() => {
        toggleApp(kitId);
        toast({
          title: inKit
            ? `Removed ${name} from kit`
            : `Added ${name} (manual-only)`,
          description: inKit
            ? "Removed from your manual checklist."
            : "Tier C apps land in your kit's Manual checklist and never enter generated scripts.",
        });
      }}
    >
      {inKit ? (
        <>
          <Check className="h-4 w-4" aria-hidden="true" />
          In kit (manual)
        </>
      ) : (
        <>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add to kit (manual)
        </>
      )}
    </Button>
  );
}
