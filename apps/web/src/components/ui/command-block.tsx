import { Terminal } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const KEYWORDS = new Set([
  "winget",
  "scoop",
  "choco",
  "brew",
  "sudo",
  "apt-get",
  "dnf",
  "pacman",
  "flatpak",
  "dpkg",
  "rpm",
  "install",
  "upgrade",
  "uninstall",
  "remove",
  "update",
]);

function renderSyntaxLine(line: string, lineKey: string): ReactNode {
  if (line.trimStart().startsWith("#")) {
    return <span className="text-muted-foreground">{line}</span>;
  }

  const tokens = line.split(/(\s+)/);
  let offset = 0;
  return tokens.map((tok) => {
    const key = `${lineKey}:${offset}`;
    offset += tok.length;

    if (tok.startsWith("--") || (tok.startsWith("-") && tok.length <= 3)) {
      return (
        <span key={key} className="text-primary">
          {tok}
        </span>
      );
    }
    if (KEYWORDS.has(tok)) {
      return (
        <span key={key} className="font-semibold text-foreground">
          {tok}
        </span>
      );
    }
    return <span key={key}>{tok}</span>;
  });
}

export function CommandBlock({
  title,
  code,
  maxHeight = false,
  wrap = true,
  className,
}: {
  title: string;
  code: string;
  maxHeight?: boolean;
  wrap?: boolean;
  className?: string;
}) {
  const lines = code.split("\n");
  let lineOffset = 0;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-md border border-border bg-surface-muted",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border bg-surface px-3 py-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full border border-border bg-surface-muted" />
          <span className="h-2.5 w-2.5 rounded-full border border-border bg-surface-muted" />
          <span className="h-2.5 w-2.5 rounded-full border border-border bg-surface-muted" />
        </div>
        <div className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
          <Terminal className="h-3 w-3" aria-hidden="true" />
          <span>{title}</span>
        </div>
      </div>
      <pre
        className={cn(
          "overflow-x-auto overflow-y-auto p-3 font-mono text-xs leading-relaxed text-foreground",
          wrap ? "whitespace-pre-wrap break-normal" : "whitespace-pre",
          maxHeight && "max-h-96",
        )}
      >
        <code>
          {lines.map((line) => {
            const key = `L${lineOffset}`;
            const isLast = lineOffset + line.length >= code.length;
            lineOffset += line.length + 1;
            return (
              <span key={key}>
                {renderSyntaxLine(line, key)}
                {isLast ? null : "\n"}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}
