"use client";

import type { CatalogApp } from "@setupkit/catalog-schema";
import { Upload } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import {
  type ImportFormat,
  type ImportResult,
  importKitFromText,
} from "@/lib/kit";

export function ImportKitDialog({
  catalog,
  onAddMatched,
}: {
  catalog: readonly CatalogApp[];
  onAddMatched: (ids: readonly string[]) => void;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<ImportFormat | "auto">("auto");
  const [text, setText] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);

  function handleParse() {
    if (!text.trim()) return;
    setResult(importKitFromText(text, catalog, format));
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    setText(content);
    setResult(importKitFromText(content, catalog, format));
  }

  function handleAdd() {
    if (!result || result.matched.length === 0) return;
    onAddMatched(result.matched.map((m) => m.id));
    toast({
      variant: "verified",
      title: `Added ${result.matched.length} matched apps`,
      description:
        result.unmatched.length > 0
          ? `${result.unmatched.length} unmatched entries were skipped.`
          : "All imported apps were added to your kit.",
    });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
          Import list
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-dvh overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Import from your machine</DialogTitle>
          <DialogDescription>
            Paste or upload a Brewfile, winget export JSON, Scoop/Chocolatey
            list, Flatpak list, or plain app names. Parsed 100% locally in your
            browser — nothing is uploaded.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="import-format" className="text-xs font-medium">
              Format
            </label>
            <select
              id="import-format"
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as ImportFormat | "auto")
              }
              className="h-8 rounded-md border border-input bg-surface px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="auto">Auto-detect</option>
              <option value="brewfile">Brewfile</option>
              <option value="winget-json">winget export JSON</option>
              <option value="scoop">Scoop list</option>
              <option value="choco">Chocolatey list</option>
              <option value="flatpak">Flatpak list</option>
              <option value="plain">Plain app names / IDs</option>
            </select>
          </div>

          <label htmlFor="import-textarea" className="sr-only">
            Package list to import
          </label>
          <textarea
            id="import-textarea"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`cask "visual-studio-code"\nbrew "git"\n\n# Or paste winget export JSON, scoop/choco/flatpak list...`}
            className="w-full rounded-md border border-input bg-surface p-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="cursor-pointer text-xs font-medium text-primary hover:underline">
              Upload file
              <input
                type="file"
                accept=".json,.txt,.brewfile,*"
                onChange={handleFile}
                className="sr-only"
              />
            </label>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={!text.trim()}
              onClick={handleParse}
            >
              Match packages
            </Button>
          </div>

          {result && (
            <div className="flex flex-col gap-3 rounded-md border border-border bg-surface-muted p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">
                  Detected: <span className="font-mono">{result.format}</span>
                </span>
                <span className="tabular-nums text-muted-foreground">
                  {result.matched.length} matched · {result.unmatched.length}{" "}
                  unmatched
                </span>
              </div>

              {result.matched.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <p className="font-medium text-verified">
                    Matched ({result.matched.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {result.matched.map((m) => (
                      <Badge key={m.id} variant="verified" className="text-xs">
                        {m.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {result.unmatched.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <p className="font-medium text-warning">
                    Unmatched ({result.unmatched.length})
                  </p>
                  <p className="break-all font-mono text-muted-foreground">
                    {result.unmatched.join(", ")}
                  </p>
                </div>
              )}

              <div className="flex justify-end pt-1">
                <Button
                  type="button"
                  size="sm"
                  disabled={result.matched.length === 0}
                  onClick={handleAdd}
                >
                  Add {result.matched.length} matched to kit
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
