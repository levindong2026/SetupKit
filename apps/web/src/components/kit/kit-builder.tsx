"use client";

import type { CatalogApp, Platform, Preset } from "@setupkit/catalog-schema";
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppIcon } from "@/components/catalog/app-icon";
import { TierBadge } from "@/components/catalog/tier-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommandBlock } from "@/components/ui/command-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { formatPresetLabel } from "@/lib/format";
import {
  type GeneratorManager,
  type GeneratorMode,
  generateKit,
} from "@/lib/generate";
import {
  type DecodeKitResult,
  encodeKitToUrl,
  PLATFORM_TO_MANAGERS,
} from "@/lib/kit";
import { ImportKitDialog } from "./import-kit-dialog";
import { useKit } from "./kit-provider";

const SELECT_CLS =
  "h-10 w-full rounded-md border border-input bg-surface px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const MANAGER_LABELS: Record<GeneratorManager, string> = {
  winget: "winget",
  scoop: "Scoop",
  choco: "Chocolatey",
  brew: "Homebrew (cask + formula)",
  apt: "apt (Debian / Ubuntu)",
  dnf: "dnf (Fedora)",
  pacman: "pacman (Arch)",
  flatpak: "Flatpak (Flathub)",
};

interface KitBuilderProps {
  catalog: readonly CatalogApp[];
  iconEntries: readonly [string, string][];
  initialDecoded: DecodeKitResult;
  presetAppIds?: readonly string[];
  generatedAt: string;
}

function downloadArtifact(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function KitBuilder({
  catalog,
  iconEntries,
  initialDecoded,
  presetAppIds,
  generatedAt,
}: KitBuilderProps) {
  const {
    state,
    hydrated,
    removeApp,
    setPlatform,
    setManager,
    setMode,
    replaceKit,
    mergeAppIds,
    clearKit,
  } = useKit();
  const { toast } = useToast();

  const [droppedIds, setDroppedIds] = useState<string[]>(
    initialDecoded.droppedIds,
  );
  const [pendingPreset, setPendingPreset] = useState<Preset | null>(null);
  const [uninstallConfirmed, setUninstallConfirmed] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const appliedRef = useRef(false);

  const byId = useMemo(
    () => new Map<string, CatalogApp>(catalog.map((a) => [a.id, a])),
    [catalog],
  );
  const iconMap = useMemo(
    () => new Map<string, string>(iconEntries),
    [iconEntries],
  );

  // URL wins on load once KitProvider hydrates from localStorage
  useEffect(() => {
    if (!hydrated || appliedRef.current) return;
    appliedRef.current = true;

    if (initialDecoded.preset && presetAppIds) {
      if (state.appIds.length === 0) {
        replaceKit({
          appIds: [...presetAppIds],
          platform: initialDecoded.hasUrlParams
            ? initialDecoded.state.platform
            : state.platform,
        });
      } else {
        setPendingPreset(initialDecoded.preset);
      }
      return;
    }

    if (initialDecoded.hasUrlParams) {
      replaceKit(initialDecoded.state);
    }
  }, [
    hydrated,
    initialDecoded,
    presetAppIds,
    replaceKit,
    state.appIds.length,
    state.platform,
  ]);

  // Reset destructive confirmation whenever leaving uninstall mode
  useEffect(() => {
    if (state.mode !== "uninstall") setUninstallConfirmed(false);
  }, [state.mode]);

  const result = useMemo(
    () =>
      generateKit({
        appIds: state.appIds,
        catalog,
        platform: state.platform,
        manager: state.manager,
        mode: state.mode,
        generatedAt,
      }),
    [
      state.appIds,
      state.platform,
      state.manager,
      state.mode,
      catalog,
      generatedAt,
    ],
  );

  const selectedApps = useMemo(
    () =>
      state.appIds
        .map((id) => byId.get(id))
        .filter((a): a is CatalogApp => Boolean(a)),
    [state.appIds, byId],
  );

  const validManagers = PLATFORM_TO_MANAGERS[state.platform];
  const actionsDisabled = state.mode === "uninstall" && !uninstallConfirmed;

  async function copyText(text: string, key: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast({
        variant: "verified",
        title: "Copied to clipboard",
        description: `${label} copied.`,
      });
      setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1500);
    } catch {
      toast({
        variant: "danger",
        title: "Copy failed",
        description: "Could not access clipboard. Select and copy manually.",
      });
    }
  }

  async function copyShareLink() {
    const relative = encodeKitToUrl(state);
    const full = `${window.location.origin}${relative}`;
    await copyText(full, "share", "Shareable kit link");
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Kit</h1>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {state.appIds.length} selected · {result.summary.included} included
            · {result.summary.excluded} excluded · {result.summary.manual}{" "}
            manual
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ImportKitDialog catalog={catalog} onAddMatched={mergeAppIds} />
          <Button variant="outline" size="sm" onClick={copyShareLink}>
            {copiedKey === "share" ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Copy share link
          </Button>
          {state.appIds.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearKit}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear kit
            </Button>
          )}
        </div>
      </header>

      {droppedIds.length > 0 && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-md border border-warning/30 bg-warning-bg p-3 text-sm text-warning"
        >
          <div>
            <p className="font-medium">
              Dropped {droppedIds.length} unknown app{" "}
              {droppedIds.length === 1 ? "ID" : "IDs"} from URL
            </p>
            <p className="mt-0.5 font-mono text-xs">{droppedIds.join(", ")}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Dismiss notice"
            onClick={() => setDroppedIds([])}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}

      {pendingPreset && presetAppIds && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface p-4 shadow-l1">
          <div className="flex flex-col gap-0.5">
            <p className="text-sm font-semibold">
              Load preset &ldquo;{formatPresetLabel(pendingPreset)}&rdquo; (
              {presetAppIds.length} apps)?
            </p>
            <p className="text-xs text-muted-foreground">
              Your kit currently has {state.appIds.length} apps. Choose whether
              to replace or merge.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                replaceKit({ appIds: [...presetAppIds] });
                setPendingPreset(null);
              }}
            >
              Replace kit
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                mergeAppIds(presetAppIds);
                setPendingPreset(null);
              }}
            >
              Merge with kit
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setPendingPreset(null)}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left: Controls + Generated Output */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-3">
          <section className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-l1">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Platform</span>
                <div className="grid grid-cols-3 gap-1 rounded-md border border-border bg-surface-muted p-1">
                  {(["windows", "macos", "linux"] as Platform[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlatform(p)}
                      aria-pressed={state.platform === p}
                      className={`rounded-sm px-2 py-1.5 text-xs font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        state.platform === p
                          ? "bg-surface text-foreground shadow-l1"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {p === "macos" ? "macOS" : p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kit-manager" className="text-xs font-medium">
                  Package manager
                </label>
                <select
                  id="kit-manager"
                  className={SELECT_CLS}
                  value={state.manager}
                  onChange={(e) =>
                    setManager(e.target.value as GeneratorManager)
                  }
                >
                  {validManagers.map((m) => (
                    <option key={m} value={m}>
                      {MANAGER_LABELS[m]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium" id="kit-mode-label">
                Mode
              </span>
              <fieldset
                aria-labelledby="kit-mode-label"
                className="grid grid-cols-4 gap-1 rounded-md border border-border bg-surface-muted p-1"
              >
                {(
                  ["install", "update", "uninstall", "check"] as GeneratorMode[]
                ).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    aria-pressed={state.mode === m}
                    className={`rounded-sm px-2 py-1.5 text-xs font-medium capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      state.mode === m
                        ? "bg-surface text-foreground shadow-l1"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </fieldset>
            </div>

            {state.mode === "uninstall" && (
              <div
                role="alert"
                className="flex flex-col gap-2 rounded-md border border-danger/30 bg-danger-bg p-3 text-sm text-danger"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">Destructive mode: uninstall</p>
                    <p className="text-xs opacity-90">
                      This generates commands that remove the selected packages
                      from your machine. Review every line before running.
                    </p>
                  </div>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={uninstallConfirmed}
                    onChange={(e) => setUninstallConfirmed(e.target.checked)}
                    className="h-4 w-4 rounded-sm border border-danger"
                  />
                  I understand this removes packages and want to enable Copy /
                  Download.
                </label>
              </div>
            )}
          </section>

          {result.isEmpty ? (
            <section className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-surface p-10 text-center">
              <p className="text-base font-semibold">
                {result.emptyReason === "no-selection"
                  ? "Your kit is empty"
                  : "No verified packages for this selection"}
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                {result.emptyReason === "no-selection"
                  ? "Browse the catalog to add apps, or load a preset kit to get started."
                  : "All selected apps were excluded for this platform/manager or are manual-only. Check the excluded and manual lists."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Button asChild>
                  <Link href="/apps">Browse catalog</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/kit?preset=minimal">Load Minimal preset</Link>
                </Button>
              </div>
            </section>
          ) : (
            <section className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-l1">
              <Tabs defaultValue="command">
                <TabsList>
                  <TabsTrigger value="command">One command</TabsTrigger>
                  <TabsTrigger value="script">Script file</TabsTrigger>
                  {result.manifest && (
                    <TabsTrigger value="manifest">
                      Manifest ({result.manifest.filename})
                    </TabsTrigger>
                  )}
                  <TabsTrigger value="manual">
                    Manual ({result.manual.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="command" className="flex flex-col gap-3">
                  <CommandBlock
                    title={`${state.manager} · ${state.mode}`}
                    code={result.command}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      disabled={actionsDisabled}
                      onClick={() =>
                        copyText(result.command, "command", "Install command")
                      }
                    >
                      {copiedKey === "command" ? (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                      Copy command
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="script" className="flex flex-col gap-3">
                  {result.script && (
                    <>
                      <CommandBlock
                        title={result.script.filename}
                        code={result.script.content}
                        wrap={false}
                        maxHeight
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          disabled={actionsDisabled}
                          onClick={() =>
                            copyText(
                              result.script?.content ?? "",
                              "script",
                              result.script?.filename ?? "Script",
                            )
                          }
                        >
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          Copy script
                        </Button>
                        <Button
                          variant="outline"
                          disabled={actionsDisabled}
                          onClick={() => {
                            if (result.script) {
                              downloadArtifact(
                                result.script.filename,
                                result.script.content,
                              );
                            }
                          }}
                        >
                          <Download className="h-4 w-4" aria-hidden="true" />
                          Download {result.script.filename}
                        </Button>
                      </div>
                    </>
                  )}
                </TabsContent>

                {result.manifest && (
                  <TabsContent value="manifest" className="flex flex-col gap-3">
                    <CommandBlock
                      title={result.manifest.filename}
                      code={result.manifest.content}
                      wrap={false}
                      maxHeight
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        disabled={actionsDisabled}
                        onClick={() =>
                          copyText(
                            result.manifest?.content ?? "",
                            "manifest",
                            result.manifest?.filename ?? "Manifest",
                          )
                        }
                      >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Copy manifest
                      </Button>
                      <Button
                        variant="outline"
                        disabled={actionsDisabled}
                        onClick={() => {
                          if (result.manifest) {
                            downloadArtifact(
                              result.manifest.filename,
                              result.manifest.content,
                            );
                          }
                        }}
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        Download {result.manifest.filename}
                      </Button>
                    </div>
                  </TabsContent>
                )}

                <TabsContent value="manual" className="flex flex-col gap-2">
                  {result.manual.length === 0 ? (
                    <p className="rounded-md border border-border bg-surface-muted p-3 text-sm text-muted-foreground">
                      No manual downloads in this kit.
                    </p>
                  ) : (
                    result.manual.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-surface-muted p-3 text-sm"
                      >
                        <div>
                          <p className="font-mono text-xs font-semibold">
                            {item.id}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.reason}
                          </p>
                        </div>
                        <Button asChild size="sm" variant="outline">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Official link
                            <ExternalLink
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        </Button>
                      </div>
                    ))
                  )}
                </TabsContent>
              </Tabs>

              {result.warnings.length > 0 && (
                <div className="flex flex-col gap-1.5 rounded-md border border-warning/30 bg-warning-bg p-3 text-xs text-warning">
                  <p className="font-semibold">Warnings &amp; notices</p>
                  <ul className="list-disc space-y-1 pl-4">
                    {result.warnings.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Right: Selected Apps + Excluded Entries */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
          <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 shadow-l1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">
                Selected apps ({selectedApps.length})
              </h2>
              <Link
                href="/apps"
                className="text-xs font-medium text-primary hover:underline"
              >
                + Add more
              </Link>
            </div>

            {selectedApps.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No apps added yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {selectedApps.map((app) => (
                  <li
                    key={app.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-border bg-surface-muted p-2"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <AppIcon name={app.name} src={iconMap.get(app.id)} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {app.name}
                        </p>
                        <div className="mt-0.5">
                          <TierBadge tier={app.tier} />
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${app.name} from kit`}
                      onClick={() => removeApp(app.id)}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {result.excluded.length > 0 && (
            <section className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-4 shadow-l1">
              <h2 className="text-sm font-semibold">
                Excluded from script ({result.excluded.length})
              </h2>
              <ul className="flex flex-col gap-1.5">
                {result.excluded.map((ex) => (
                  <li
                    key={`${ex.id}-${ex.reason}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-border bg-surface-muted px-2.5 py-1.5 text-xs"
                  >
                    <span className="font-mono font-medium">{ex.id}</span>
                    <Badge variant="outline" className="font-mono text-xs">
                      {ex.reason}
                    </Badge>
                    <span className="w-full text-muted-foreground">
                      {ex.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
