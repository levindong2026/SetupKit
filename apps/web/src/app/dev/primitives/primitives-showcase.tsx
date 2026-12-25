"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Moon,
  OctagonAlert,
  Search,
  Sun,
  Terminal,
  Wrench,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/toaster";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/use-toast";

export function PrimitivesShowcase() {
  const [dark, setDark] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [dark]);

  return (
    <TooltipProvider>
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              SetupKit Primitives
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              OKLCH semantic tokens and owned Radix primitives (noindex dev
              sheet).
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => setDark((prev) => !prev)}
            aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {dark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{dark ? "Light" : "Dark"}</span>
          </Button>
        </header>

        <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
          <h2 className="text-base font-semibold">Buttons</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button>Primary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">Small</Button>
            <Button size="default">Default</Button>
            <Button size="lg">Large</Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="icon" variant="outline" aria-label="Search apps">
                  <Search className="h-4 w-4" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Search apps</TooltipContent>
            </Tooltip>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
          <h2 className="text-base font-semibold">Trust &amp; Status Badges</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="verified">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Verified install
            </Badge>
            <Badge variant="official">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Official download
            </Badge>
            <Badge variant="discovery">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              GitHub release
            </Badge>
            <Badge variant="dev">
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Dev package
            </Badge>
            <Badge variant="warning">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Stale
            </Badge>
            <Badge variant="danger">
              <OctagonAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Blocked
            </Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
          <h2 className="text-base font-semibold">Inputs</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="demo-search" className="text-xs font-medium">
                Default input
              </label>
              <Input id="demo-search" placeholder="Search apps..." />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="demo-disabled" className="text-xs font-medium">
                Disabled input
              </label>
              <Input
                id="demo-disabled"
                placeholder="Unavailable"
                disabled
                defaultValue=""
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="demo-error" className="text-xs font-medium">
                Invalid input
              </label>
              <Input
                id="demo-error"
                aria-invalid="true"
                defaultValue="bad package id"
              />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
          <h2 className="text-base font-semibold">Tabs</h2>
          <Tabs defaultValue="command" className="w-full">
            <TabsList>
              <TabsTrigger value="command">One command</TabsTrigger>
              <TabsTrigger value="script">Script file</TabsTrigger>
              <TabsTrigger value="manual">Manual checklist</TabsTrigger>
            </TabsList>
            <TabsContent value="command">
              <div className="rounded-md border border-border bg-surface-muted p-3 font-mono text-xs tabular-nums">
                winget install --id Microsoft.VisualStudioCode --exact
              </div>
            </TabsContent>
            <TabsContent value="script">
              <div className="rounded-md border border-border bg-surface-muted p-3 font-mono text-xs">
                # SetupKit sample script preview (generated in T5)
              </div>
            </TabsContent>
            <TabsContent value="manual">
              <p className="rounded-md border border-border bg-surface-muted p-3 text-sm text-muted-foreground">
                Apps without verified package-manager IDs appear here with
                official download links.
              </p>
            </TabsContent>
          </Tabs>
        </section>

        <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
          <h2 className="text-base font-semibold">Overlays &amp; Feedback</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Open Dialog</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Review install command</DialogTitle>
                  <DialogDescription>
                    Always review generated commands before running them on your
                    machine.
                  </DialogDescription>
                </DialogHeader>
                <div className="rounded-md border border-border bg-surface-muted p-3 font-mono text-xs">
                  brew bundle --file=Brewfile
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Close</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button>Understood</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Open Sheet</Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>My Kit</SheetTitle>
                  <SheetDescription>
                    Mobile kit drawer preview using Radix Dialog primitive.
                  </SheetDescription>
                </SheetHeader>
                <div className="rounded-md border border-border bg-surface-muted p-3 text-sm text-muted-foreground">
                  Selected apps appear grouped by trust tier.
                </div>
              </SheetContent>
            </Sheet>

            <Button variant="outline" onClick={() => setCommandOpen(true)}>
              <Terminal className="h-4 w-4" aria-hidden="true" />
              Open Command
            </Button>

            <Button
              variant="outline"
              onClick={() =>
                toast({
                  variant: "verified",
                  title: "Copied to clipboard",
                  description: "Command copied (sample toast notification).",
                })
              }
            >
              Show Toast
            </Button>
          </div>

          <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
            <CommandInput placeholder="Search apps or actions..." />
            <CommandList>
              <CommandEmpty>No results found.</CommandEmpty>
              <CommandGroup heading="Apps">
                <CommandItem onSelect={() => setCommandOpen(false)}>
                  <span>Visual Studio Code</span>
                  <CommandShortcut>winget</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => setCommandOpen(false)}>
                  <span>Firefox</span>
                  <CommandShortcut>flatpak</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => setCommandOpen(false)}>
                  <span>Obsidian</span>
                  <CommandShortcut>brew</CommandShortcut>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </CommandDialog>
        </section>

        <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
          <h2 className="text-base font-semibold">Skeleton</h2>
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 shrink-0 rounded-md" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-72 max-w-full" />
            </div>
          </div>
        </section>

        <Toaster />
      </main>
    </TooltipProvider>
  );
}
