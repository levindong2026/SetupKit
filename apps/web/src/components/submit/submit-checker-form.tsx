"use client";

import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommandBlock } from "@/components/ui/command-block";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import type { CheckRepoResponse, CheckStatus } from "@/lib/submit";

const STATUS_META: Record<
  CheckStatus,
  { icon: typeof CheckCircle2; cls: string; label: string }
> = {
  pass: {
    icon: CheckCircle2,
    cls: "text-verified",
    label: "Pass",
  },
  warn: {
    icon: AlertTriangle,
    cls: "text-warning",
    label: "Warn",
  },
  fail: {
    icon: XCircle,
    cls: "text-danger",
    label: "Fail",
  },
};

export function SubmitCheckerForm() {
  const { toast } = useToast();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckRepoResponse | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/check-repo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input }),
      });
      const data = (await res.json()) as CheckRepoResponse & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not check that repository.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while checking the repository.");
    } finally {
      setLoading(false);
    }
  }

  async function copySnippet() {
    if (!result?.seedSnippet) return;
    try {
      await navigator.clipboard.writeText(result.seedSnippet);
      setCopied(true);
      toast({
        variant: "verified",
        title: "Copied seed.yaml snippet",
        description: "Paste it under entries: in data/discovery/seed.yaml.",
      });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast({
        variant: "danger",
        title: "Copy failed",
        description: "Select and copy the snippet manually.",
      });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5 shadow-l1"
      >
        <label htmlFor="submit-repo-input" className="text-sm font-medium">
          GitHub repository URL or owner/repo
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="submit-repo-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="https://github.com/owner/repo or owner/repo"
            autoComplete="off"
            spellCheck={false}
            required
            className="flex-1 font-mono text-sm"
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Checking...
              </>
            ) : (
              "Check repository"
            )}
          </Button>
        </div>
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <ShieldCheck
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verified"
            aria-hidden="true"
          />
          <span>
            Only <span className="font-mono">https://github.com</span> repos are
            accepted. No data is stored and no account is required.
          </span>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-md border border-danger/30 bg-danger-bg p-4 text-sm text-danger"
        >
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      {result && (
        <section
          aria-live="polite"
          className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-5 shadow-l1"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-mono text-lg font-semibold">
                  {result.repo}
                </h2>
                <Badge
                  variant={
                    result.verdict === "eligible"
                      ? "verified"
                      : result.verdict === "already-verified"
                        ? "verified"
                        : result.verdict === "already-discovered"
                          ? "discovery"
                          : "danger"
                  }
                >
                  {result.verdictLabel}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {result.verdictReason}
              </p>
            </div>
            <Button asChild size="sm" variant="outline">
              <a
                href={result.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Button>
          </div>

          <ul className="flex flex-col gap-2">
            {result.checks.map((item) => {
              const meta = STATUS_META[item.status];
              const Icon = meta.icon;
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-md border border-border bg-surface-muted px-3 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${meta.cls}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">
                        {item.label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.href && (
                      <Link
                        href={item.href}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Open
                      </Link>
                    )}
                    <Badge variant="outline" className="text-xs uppercase">
                      {meta.label}
                    </Badge>
                  </div>
                </li>
              );
            })}
          </ul>

          {result.seedSnippet && (
            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <p className="text-sm font-semibold">
                Prefilled seed.yaml snippet
              </p>
              <CommandBlock
                title="data/discovery/seed.yaml"
                code={result.seedSnippet}
                wrap={false}
              />
              <div>
                <Button type="button" size="sm" onClick={copySnippet}>
                  {copied ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  Copy snippet
                </Button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
