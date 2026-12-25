import type { Category, Platform } from "@setupkit/catalog-schema";

export type CheckStatus = "pass" | "warn" | "fail";

export type SubmitVerdict =
  "eligible" | "already-verified" | "already-discovered" | "not-eligible";

export interface CheckItem {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  href?: string;
}

export interface CheckRepoResponse {
  repo: string;
  verdict: SubmitVerdict;
  verdictLabel: string;
  verdictReason: string;
  checks: CheckItem[];
  matchedCatalogId?: string;
  matchedDiscoveryId?: string;
  seedSnippet?: string;
  repoUrl: string;
  summary?: string;
  stars?: number;
  licenceSpdx?: string;
  lastRelease?: string;
  releaseTag?: string;
  platforms: Platform[];
}

const OWNER_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;
const CHECKSUM_RE =
  /(checksums?|sha256sums?|sha512sums?|shasums?|b2sums?)(\.txt)?$|\.(sha256|sha512|md5|sig)$/i;

/**
 * Strictly parses a GitHub repo slug (`owner/repo`) or HTTPS URL
 * (`https://github.com/owner/repo`). Rejects all non-github.com hosts,
 * HTTP URLs, IPs, credentials, ports, and path traversal attempts (SSRF guard).
 */
export function parseGitHubRepoInput(
  raw: string,
):
  | { ok: true; repo: string; owner: string; name: string }
  | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: "Enter a GitHub repository URL or owner/repo." };
  }
  if (trimmed.length > 200) {
    return { ok: false, error: "Input is too long." };
  }
  if (/[\s\\<>'"`;|&$]/.test(trimmed)) {
    return { ok: false, error: "Input contains disallowed characters." };
  }

  let owner = "";
  let name = "";

  if (trimmed.includes("://")) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      return { ok: false, error: "Invalid URL format." };
    }
    if (parsed.protocol !== "https:") {
      return { ok: false, error: "Only https://github.com URLs are allowed." };
    }
    if (parsed.hostname.toLowerCase() !== "github.com") {
      return {
        ok: false,
        error: "Only github.com repository URLs are allowed.",
      };
    }
    if (
      parsed.username ||
      parsed.password ||
      parsed.port ||
      /^https:\/\/github\.com:/i.test(trimmed)
    ) {
      return {
        ok: false,
        error: "Credentials and custom ports are not allowed.",
      };
    }
    if (parsed.search || parsed.hash) {
      return {
        ok: false,
        error: "Remove query parameters or fragments from the URL.",
      };
    }
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length !== 2) {
      return {
        ok: false,
        error: "URL must match https://github.com/owner/repo.",
      };
    }
    owner = parts[0] ?? "";
    name = (parts[1] ?? "").replace(/\.git$/i, "");
  } else {
    const parts = trimmed.split("/");
    if (parts.length !== 2) {
      return {
        ok: false,
        error: "Use owner/repo or https://github.com/owner/repo.",
      };
    }
    owner = parts[0] ?? "";
    name = (parts[1] ?? "").replace(/\.git$/i, "");
  }

  if (
    !OWNER_RE.test(owner) ||
    !REPO_RE.test(name) ||
    name === "." ||
    name === ".." ||
    name.includes("..")
  ) {
    return { ok: false, error: "Invalid GitHub owner or repository name." };
  }

  return { ok: true, repo: `${owner}/${name}`, owner, name };
}

/**
 * Classifies a release asset filename into a desktop platform, or null.
 */
export function classifyAssetPlatform(name: string): Platform | null {
  if (!name || CHECKSUM_RE.test(name)) return null;
  const lower = name.toLowerCase();
  if (
    /\.(apk|aab|ipa|zsync|blockmap|yml|yaml|json|txt|md|asc|pem|minisig)$/.test(
      lower,
    ) ||
    /(android|ios|iphone|ipad|fdroid|source[-_.]code)/i.test(lower)
  ) {
    return null;
  }
  const hasDesktopExt =
    lower.endsWith(".appimage") ||
    lower.endsWith(".msi") ||
    lower.endsWith(".exe") ||
    lower.endsWith(".dmg") ||
    lower.endsWith(".pkg") ||
    lower.endsWith(".deb") ||
    lower.endsWith(".rpm") ||
    lower.endsWith(".tar.gz") ||
    lower.endsWith(".tgz") ||
    lower.endsWith(".zip");
  if (!hasDesktopExt) return null;

  if (
    lower.endsWith(".exe") ||
    lower.endsWith(".msi") ||
    /(win32|win64|windows|msvc|pc-windows|-win[._-])/.test(lower)
  ) {
    return "windows";
  }
  if (
    lower.endsWith(".dmg") ||
    lower.endsWith(".pkg") ||
    /(macos|darwin|osx|apple-darwin|-mac[._-])/.test(lower)
  ) {
    return "macos";
  }
  if (
    lower.endsWith(".appimage") ||
    lower.endsWith(".deb") ||
    lower.endsWith(".rpm") ||
    /(linux|gnu|musl|freebsd|unix)/.test(lower)
  ) {
    return "linux";
  }
  return null;
}

export function isChecksumAsset(name: string): boolean {
  return CHECKSUM_RE.test(name);
}

export function buildSeedYamlSnippet(input: {
  repo: string;
  displayName: string;
  category?: Category;
  note: string;
}): string {
  const safeNote = input.note.replace(/\r?\n/g, " ").trim().slice(0, 180);
  const safeName = input.displayName.replace(/\r?\n/g, " ").trim().slice(0, 80);
  const category = input.category ?? "utilities";
  return [
    `  - repo: ${input.repo}`,
    `    display_name: ${safeName}`,
    `    category: ${category}`,
    `    note: ${safeNote}`,
  ].join("\n");
}

export interface VerdictEvalInput {
  repo: string;
  displayName: string;
  description?: string;
  archived: boolean;
  isFork: boolean;
  stars: number;
  licenceSpdx?: string;
  hasRelease: boolean;
  releaseTag?: string;
  lastRelease?: string;
  platforms: Platform[];
  assetCount: number;
  checksumCount: number;
  matchedCatalogId?: string;
  matchedCatalogName?: string;
  matchedDiscoveryId?: string;
}

export function evaluateRepoVerdict(
  input: VerdictEvalInput,
): CheckRepoResponse {
  const checks: CheckItem[] = [
    {
      id: "exists",
      label: "Repository exists",
      status: "pass",
      detail: `Found ${input.repo} on github.com.`,
    },
    {
      id: "archived",
      label: "Not archived",
      status: input.archived ? "fail" : "pass",
      detail: input.archived
        ? "Repository is archived and read-only."
        : "Repository is active.",
    },
    {
      id: "fork",
      label: "Primary repository (not a fork)",
      status: input.isFork ? "warn" : "pass",
      detail: input.isFork
        ? "Repository is a fork — prefer the upstream project unless maintained independently."
        : "Original repository.",
    },
    {
      id: "licence",
      label: "SPDX licence",
      status: input.licenceSpdx ? "pass" : "warn",
      detail: input.licenceSpdx
        ? `Detected ${input.licenceSpdx}.`
        : "No standard SPDX licence detected.",
    },
    {
      id: "stars",
      label: "Community stars",
      status: input.stars >= 50 ? "pass" : "warn",
      detail: `${input.stars.toLocaleString("en-US")} stars on GitHub.`,
    },
    {
      id: "release",
      label: "Latest GitHub release",
      status: input.hasRelease ? "pass" : "fail",
      detail: input.hasRelease
        ? `${input.releaseTag ?? "latest"} (${input.lastRelease ?? "date unknown"})`
        : "No published latest release found.",
    },
    {
      id: "assets",
      label: "Desktop installer assets",
      status: input.assetCount > 0 ? "pass" : "fail",
      detail:
        input.assetCount > 0
          ? `${input.assetCount} asset${input.assetCount === 1 ? "" : "s"} (${input.platforms.join(", ")}).`
          : "No supported exe/msi/dmg/pkg/AppImage/deb/rpm/tar.gz/zip desktop assets found.",
    },
    {
      id: "checksum",
      label: "Checksums published",
      status: input.checksumCount > 0 ? "pass" : "warn",
      detail:
        input.checksumCount > 0
          ? `${input.checksumCount} checksum/signature asset${input.checksumCount === 1 ? "" : "s"} published.`
          : "No SHA256/checksum file detected in latest release.",
    },
  ];

  if (input.matchedCatalogId) {
    checks.push({
      id: "catalog",
      label: "Already in verified catalog",
      status: "pass",
      detail: `Matched ${input.matchedCatalogName ?? input.matchedCatalogId} in Tier A.`,
      href: `/apps/${input.matchedCatalogId}`,
    });
  } else {
    checks.push({
      id: "catalog",
      label: "Not yet in verified catalog",
      status: "pass",
      detail: "No Tier A match found.",
    });
  }

  if (input.matchedDiscoveryId) {
    checks.push({
      id: "discovery",
      label: "Already in Tier C discovery",
      status: "warn",
      detail: `Already listed at /discover/${input.matchedDiscoveryId}.`,
      href: `/discover/${input.matchedDiscoveryId}`,
    });
  }

  let verdict: SubmitVerdict;
  let verdictLabel: string;
  let verdictReason: string;
  let seedSnippet: string | undefined;

  if (input.matchedCatalogId) {
    verdict = "already-verified";
    verdictLabel = "Already verified (Tier A)";
    verdictReason = `${input.matchedCatalogName ?? input.matchedCatalogId} is already in SetupKit's verified catalog with package-manager installs.`;
  } else if (input.matchedDiscoveryId) {
    verdict = "already-discovered";
    verdictLabel = "Already in Discover (Tier C)";
    verdictReason = `This repository is already indexed at /discover/${input.matchedDiscoveryId}.`;
  } else if (input.archived) {
    verdict = "not-eligible";
    verdictLabel = "Not eligible";
    verdictReason = "Archived repositories cannot be added.";
  } else if (!input.hasRelease) {
    verdict = "not-eligible";
    verdictLabel = "Not eligible";
    verdictReason = "Repository has no published latest GitHub release.";
  } else if (input.assetCount === 0) {
    verdict = "not-eligible";
    verdictLabel = "Not eligible";
    verdictReason =
      "Latest release does not contain supported desktop installer assets.";
  } else {
    verdict = "eligible";
    verdictLabel = "Eligible for Tier C discovery";
    verdictReason =
      "Meets Tier C requirements (active repo, latest release, desktop assets). Copy the snippet below to propose it for data/discovery/seed.yaml.";
    seedSnippet = buildSeedYamlSnippet({
      repo: input.repo,
      displayName: input.displayName,
      note:
        input.description && input.description.trim().length >= 4
          ? input.description.trim()
          : `${input.displayName} desktop application.`,
    });
  }

  return {
    repo: input.repo,
    verdict,
    verdictLabel,
    verdictReason,
    checks,
    matchedCatalogId: input.matchedCatalogId,
    matchedDiscoveryId: input.matchedDiscoveryId,
    seedSnippet,
    repoUrl: `https://github.com/${input.repo}`,
    summary: input.description,
    stars: input.stars,
    licenceSpdx: input.licenceSpdx,
    lastRelease: input.lastRelease,
    releaseTag: input.releaseTag,
    platforms: input.platforms,
  };
}
