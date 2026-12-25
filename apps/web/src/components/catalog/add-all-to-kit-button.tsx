"use client";

import { Plus } from "lucide-react";
import { useKit } from "@/components/kit/kit-provider";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

export function AddAllToKitButton({
  appIds,
  label,
}: {
  appIds: readonly string[];
  label?: string;
}) {
  const { mergeAppIds } = useKit();
  const { toast } = useToast();

  return (
    <Button
      type="button"
      onClick={() => {
        mergeAppIds(appIds);
        toast({
          variant: "verified",
          title: `Added ${appIds.length} apps to kit`,
          description: "Open My Kit to review and generate your command.",
        });
      }}
    >
      <Plus className="h-4 w-4" aria-hidden="true" />
      {label ?? `Add all (${appIds.length}) to kit`}
    </Button>
  );
}
