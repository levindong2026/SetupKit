"use client";

import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKit } from "./kit-provider";

export function AddToKitButton({
  appId,
  appName,
  disabledReason,
}: {
  appId: string;
  appName: string;
  disabledReason?: string;
}) {
  const { hasApp, toggleApp } = useKit();
  const selected = hasApp(appId);

  if (disabledReason) {
    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled
        title={disabledReason}
        className="h-8 shrink-0 gap-1 px-2.5 text-xs"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Add</span>
        <span className="sr-only">
          {appName} disabled: {disabledReason}
        </span>
      </Button>
    );
  }

  return (
    <Button
      type="button"
      size="sm"
      variant={selected ? "default" : "outline"}
      aria-pressed={selected}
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
          <span>In kit</span>
          <span className="sr-only">(remove {appName})</span>
        </>
      ) : (
        <>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add</span>
          <span className="sr-only">{appName} to kit</span>
        </>
      )}
    </Button>
  );
}
