import type { Platform } from "@setupkit/catalog-schema";
import { CommandBlock } from "@/components/ui/command-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyInlineButton } from "./copy-inline-button";

export interface QuickCommandEntry {
  platform: Platform;
  manager: string;
  command: string;
}

const PLATFORM_LABELS: Record<Platform, string> = {
  windows: "Windows",
  macos: "macOS",
  linux: "Linux",
};

export function QuickCommandPanel({
  entries,
}: {
  entries: readonly QuickCommandEntry[];
}) {
  if (entries.length === 0) return null;
  const first = entries[0];
  if (!first) return null;

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-base font-semibold">Quick install command</h2>
        <p className="text-xs text-muted-foreground">
          Generated from verified Tier A catalog entries via{" "}
          <span className="font-mono">lib/generate</span>.
        </p>
      </div>

      <Tabs defaultValue={`${first.platform}-${first.manager}`}>
        <TabsList>
          {entries.map((entry) => (
            <TabsTrigger
              key={`${entry.platform}-${entry.manager}`}
              value={`${entry.platform}-${entry.manager}`}
            >
              {PLATFORM_LABELS[entry.platform]} ({entry.manager})
            </TabsTrigger>
          ))}
        </TabsList>

        {entries.map((entry) => (
          <TabsContent
            key={`${entry.platform}-${entry.manager}`}
            value={`${entry.platform}-${entry.manager}`}
            className="flex flex-col gap-3"
          >
            <CommandBlock
              title={`${entry.manager} · install`}
              code={entry.command}
            />
            <div>
              <CopyInlineButton
                text={entry.command}
                label="Copy command"
                toastDescription={`${entry.platform} (${entry.manager}) command copied.`}
                variant="default"
              />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </section>
  );
}
