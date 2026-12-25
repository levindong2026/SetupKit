"use client";

import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKit } from "./kit-provider";

export function AddToKitButton({
  appId,
  appName,
}: {
  appId: string;
  appName: string;
}) {
  const { hasApp, toggleApp } = useKit();
  const selected = hasApp(appId);

  return (
    <Button
      type="button"
      size="sm"
      variant={selected ? "default" : "outline"}
      aria-pressed={selected}
      aria-label={
        selected ? `Remove ${appName} from kit` : `Add ${appName} to kit`
      }
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleApp(appId);
      }}
      className="h-8 shrink-0 gap-1 px-2.5 text-xs"
    >
      {selected ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          In kit
        </>
      ) : (
        <>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add
        </>
      )}
    </Button>
  );
}
