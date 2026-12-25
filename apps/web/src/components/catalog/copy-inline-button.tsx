"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

export function CopyInlineButton({
  text,
  label,
  toastDescription,
  size = "sm",
  variant = "outline",
}: {
  text: string;
  label: string;
  toastDescription?: string;
  size?: "sm" | "icon" | "default";
  variant?: "outline" | "ghost" | "default";
}) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({
        variant: "verified",
        title: "Copied to clipboard",
        description: toastDescription ?? `${text} copied.`,
      });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast({
        variant: "danger",
        title: "Copy failed",
        description: "Select and copy manually.",
      });
    }
  }

  return (
    <Button
      type="button"
      size={size}
      variant={variant}
      onClick={onCopy}
      aria-label={label}
      className={size === "icon" ? "h-7 w-7" : undefined}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {size !== "icon" && <span>{copied ? "Copied" : label}</span>}
    </Button>
  );
}
