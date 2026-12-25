import type { Platform } from "@setupkit/catalog-schema";
import { NextResponse } from "next/server";
import { loadCatalog } from "@/lib/catalog";
import { loadDiscovery, matchDiscoveryToCatalog } from "@/lib/discovery";
import {
  classifyAssetPlatform,
  evaluateRepoVerdict,
  isChecksumAsset,
  parseGitHubRepoInput,
} from "@/lib/submit";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 20;
const buckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count += 1;
  return true;
}

async function fetchGitHub(endpoint: string, token?: string) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "SetupKit-Submit-Checker/1.0 (+https://setupkit.app)",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch(`https://api.github.com${endpoint}`, {
      headers,
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false as const, status: res.status };
    }
    const data: unknown = await res.json();
    return { ok: true as const, status: res.status, data };
  } catch {
    return { ok: false as const, status: 0 };
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "Too many checks. Please wait a minute and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 },
    );
  }

  const rawInput =
    typeof body === "object" &&
    body !== null &&
    "input" in body &&
    typeof (body as { input: unknown }).input === "string"
      ? (body as { input: string }).input
      : "";
  if (!rawInput.trim() || rawInput.length > 200) {
    return NextResponse.json(
      { error: "Enter a GitHub repository URL or owner/repo." },
      { status: 400 },
    );
  }

  const parsedRepo = parseGitHubRepoInput(rawInput);
  if (!parsedRepo.ok) {
    return NextResponse.json({ error: parsedRepo.error }, { status: 400 });
  }

  const token = process.env.GITHUB_TOKEN || undefined;
  const repoPath = `/repos/${parsedRepo.owner}/${parsedRepo.name}`;
  const repoRes = await fetchGitHub(repoPath, token);

  if (!repoRes.ok) {
    if (repoRes.status === 404) {
      return NextResponse.json(
        { error: `Repository ${parsedRepo.repo} was not found on github.com.` },
        { status: 404 },
      );
    }
    if (repoRes.status === 403 || repoRes.status === 429) {
      return NextResponse.json(
        {
          error:
            "GitHub API rate limit reached. Try again later or configure GITHUB_TOKEN on the server.",
        },
        { status: 503 },
      );
    }
    return NextResponse.json(
      { error: "Could not reach GitHub right now. Try again shortly." },
      { status: 502 },
    );
  }

  const repoData = repoRes.data as {
    full_name?: string;
    name?: string;
    description?: string | null;
    homepage?: string | null;
    archived?: boolean;
    fork?: boolean;
    stargazers_count?: number;
    license?: { spdx_id?: string | null } | null;
  };

  const relRes = await fetchGitHub(`${repoPath}/releases/latest`, token);
  let hasRelease = false;
  let releaseTag: string | undefined;
  let lastRelease: string | undefined;
  const platformSet = new Set<Platform>();
  let assetCount = 0;
  let checksumCount = 0;

  if (relRes.ok) {
    hasRelease = true;
    const rel = relRes.data as {
      tag_name?: string;
      published_at?: string;
      assets?: { name?: string }[];
    };
    releaseTag = typeof rel.tag_name === "string" ? rel.tag_name : undefined;
    lastRelease =
      typeof rel.published_at === "string" &&
      /^\d{4}-\d{2}-\d{2}/.test(rel.published_at)
        ? rel.published_at.slice(0, 10)
        : undefined;
    const assets = Array.isArray(rel.assets) ? rel.assets : [];
    for (const a of assets) {
      const name = typeof a.name === "string" ? a.name : "";
      if (!name) continue;
      if (isChecksumAsset(name)) {
        checksumCount += 1;
        continue;
      }
      const p = classifyAssetPlatform(name);
      if (p) {
        platformSet.add(p);
        assetCount += 1;
      }
    }
  }

  const canonicalRepo = repoData.full_name ?? parsedRepo.repo;
  const displayName = repoData.name ?? parsedRepo.name;
  const spdx =
    repoData.license?.spdx_id && repoData.license.spdx_id !== "NOASSERTION"
      ? repoData.license.spdx_id
      : undefined;

  const catalog = loadCatalog();
  const discovery = loadDiscovery().apps;

  const fakeDiscovery = {
    id: parsedRepo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    tier: "C" as const,
    repo: canonicalRepo,
    name: displayName,
    summary: repoData.description ?? displayName,
    homepage:
      typeof repoData.homepage === "string" &&
      repoData.homepage.startsWith("https://")
        ? repoData.homepage
        : undefined,
    repo_url: `https://github.com/${canonicalRepo}`,
    category: "utilities" as const,
    note: displayName,
    stars: Number(repoData.stargazers_count ?? 0),
    archived: Boolean(repoData.archived),
    release_tag: releaseTag ?? "latest",
    release_url: `https://github.com/${canonicalRepo}/releases`,
    last_release: lastRelease ?? "2026-01-01",
    platforms: ["windows" as const],
    assets: [],
    checksum_assets: [],
    fetched_at: "2026-01-01",
  };

  const matchedCatalog = matchDiscoveryToCatalog(fakeDiscovery, catalog);
  const matchedDiscovery = discovery.find(
    (d) => d.repo.toLowerCase() === canonicalRepo.toLowerCase(),
  );

  const response = evaluateRepoVerdict({
    repo: canonicalRepo,
    displayName,
    description: repoData.description ?? undefined,
    archived: Boolean(repoData.archived),
    isFork: Boolean(repoData.fork),
    stars: Math.max(0, Math.trunc(Number(repoData.stargazers_count ?? 0))),
    licenceSpdx: spdx,
    hasRelease,
    releaseTag,
    lastRelease,
    platforms: ["windows", "macos", "linux"].filter((p) =>
      platformSet.has(p as Platform),
    ) as Platform[],
    assetCount,
    checksumCount,
    matchedCatalogId: matchedCatalog?.id,
    matchedCatalogName: matchedCatalog?.name,
    matchedDiscoveryId: matchedDiscovery?.id,
  });

  return NextResponse.json(response, { status: 200 });
}
