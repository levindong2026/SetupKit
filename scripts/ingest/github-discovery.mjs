import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { parse: parseYaml } = require(
  path.resolve(
    import.meta.dirname,
    "../../packages/catalog-schema/node_modules/yaml",
  ),
);

const ROOT = path.resolve(import.meta.dirname, "../..");
const SEED_PATH = path.join(ROOT, "data/discovery/seed.yaml");
const OUTPUT_JSON_PATH = path.join(ROOT, "data/discovery/generated.json");
const REPORT_MD_PATH = path.join(ROOT, "data/discovery/report.md");
const CACHE_DIR = path.join(ROOT, "scripts/ingest/.cache");
const USER_AGENT = "SetupKit-Discovery-Ingest/1.0 (+https://setupkit.app)";
const CHECKSUM_RE =
  /(checksums?|sha256sums?|sha512sums?|shasums?|b2sums?)(\.txt)?$|\.(sha256|sha512|md5|sig)$/i;

/**
 * Allows only HTTPS URLs hosted strictly on github.com.
 */
export function isAllowedGitHubUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "github.com";
  } catch {
    return false;
  }
}

/**
 * Detects a checksum / signature asset by filename.
 */
export function isChecksumAssetName(name) {
  return CHECKSUM_RE.test(name);
}

/**
 * Classifies a GitHub release asset filename into { platform, arch, format }.
 * Returns null for non-desktop / unsupported files (mobile, source, checksums).
 */
export function classifyReleaseAsset(name) {
  if (!name || isChecksumAssetName(name)) return null;
  const lower = name.toLowerCase();

  // Ignore mobile/web/update metadata files
  if (
    /\.(apk|aab|ipa|deb\.sig|appimage\.zsync|blockmap|yml|yaml|json|txt|md|asc|pem|minisig)$/.test(
      lower,
    ) ||
    /(android|ios|iphone|ipad|fdroid|source[-_.]code)/i.test(lower)
  ) {
    return null;
  }

  let format = null;
  if (lower.endsWith(".appimage")) format = "AppImage";
  else if (lower.endsWith(".msi")) format = "msi";
  else if (lower.endsWith(".exe")) format = "exe";
  else if (lower.endsWith(".dmg")) format = "dmg";
  else if (lower.endsWith(".pkg")) format = "pkg";
  else if (lower.endsWith(".deb")) format = "deb";
  else if (lower.endsWith(".rpm")) format = "rpm";
  else if (lower.endsWith(".tar.gz") || lower.endsWith(".tgz"))
    format = "tar.gz";
  else if (lower.endsWith(".zip")) format = "zip";
  if (!format) return null;

  let platform = null;
  if (
    format === "exe" ||
    format === "msi" ||
    /(win32|win64|windows|msvc|pc-windows|-win[._-])/.test(lower)
  ) {
    platform = "windows";
  } else if (
    format === "dmg" ||
    format === "pkg" ||
    /(macos|darwin|osx|apple-darwin|-mac[._-])/.test(lower)
  ) {
    platform = "macos";
  } else if (
    format === "AppImage" ||
    format === "deb" ||
    format === "rpm" ||
    /(linux|gnu|musl|freebsd|unix)/.test(lower)
  ) {
    platform = "linux";
  }
  if (!platform) return null;

  let arch;
  if (/(universal|fat|all-arch)/.test(lower)) arch = "universal";
  else if (/(arm64|aarch64|apple[-_.]?silicon|m1|m2)/.test(lower))
    arch = "arm64";
  else if (/(x86[-_.]?64|amd64|x64|win64|intel)/.test(lower)) arch = "x64";

  return arch ? { platform, arch, format } : { platform, format };
}

/**
 * Generates a deterministic lowercase kebab-case slug from a GitHub repo slug.
 */
export function repoToId(repo) {
  const name = repo.split("/")[1] ?? repo;
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function readCache(key, maxAgeMs = 6 * 60 * 60 * 1000) {
  const file = path.join(CACHE_DIR, `${key}.json`);
  if (!fs.existsSync(file)) return null;
  try {
    const stat = fs.statSync(file);
    if (Date.now() - stat.mtimeMs > maxAgeMs) return null;
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function writeCache(key, data) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, `${key}.json`);
  fs.writeFileSync(file, `${JSON.stringify(data)}\n`, "utf8");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchGitHubJson(endpoint, cacheKey, token) {
  const cached = readCache(cacheKey);
  if (cached !== null)
    return { ok: true, status: 200, data: cached, cached: true };

  const url = `https://api.github.com${endpoint}`;
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": USER_AGENT,
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (remaining === "0") {
      return {
        ok: false,
        status: res.status,
        error:
          "GitHub API rate limit exhausted (set GITHUB_TOKEN to raise limit)",
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: `HTTP ${res.status} from ${endpoint}`,
      };
    }
    const data = await res.json();
    writeCache(cacheKey, data);
    return { ok: true, status: res.status, data, cached: false };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timeout);
  }
}

function safeCacheKey(prefix, repo) {
  return `${prefix}__${repo.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
}

function sanitizeSummary(raw, fallback) {
  const base =
    typeof raw === "string" && raw.trim().length > 0 ? raw : fallback;
  const cleaned = base
    .replace(/:[a-z0-9_+-]+:/gi, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[\uFE0F\u200D]/g, "")
    .replace(/^#\d+\s+/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 320);
  return cleaned.length >= 4 ? cleaned : fallback;
}

export async function runIngest() {
  const token = process.env.GITHUB_TOKEN || undefined;
  const seedRaw = fs.readFileSync(SEED_PATH, "utf8");
  const seedParsed = parseYaml(seedRaw);
  const entries = Array.isArray(seedParsed?.entries) ? seedParsed.entries : [];

  const today = new Date().toISOString().slice(0, 10);
  const apps = [];
  const failures = [];
  const usedIds = new Set();

  for (const entry of entries) {
    const repo = String(entry.repo ?? "").trim();
    const displayName =
      typeof entry.display_name === "string" && entry.display_name.trim()
        ? entry.display_name.trim()
        : undefined;
    const category = String(entry.category ?? "utilities").trim();
    const note = String(entry.note ?? "").trim();

    if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
      failures.push({ repo, reason: "Invalid repo slug format" });
      continue;
    }

    const repoRes = await fetchGitHubJson(
      `/repos/${repo}`,
      safeCacheKey("repo", repo),
      token,
    );
    if (!repoRes.ok) {
      failures.push({ repo, reason: repoRes.error });
      continue;
    }
    if (!repoRes.cached) await sleep(120);

    const repoData = repoRes.data;
    if (repoData.archived === true) {
      failures.push({ repo, reason: "Repository is archived" });
      continue;
    }
    if (!isAllowedGitHubUrl(repoData.html_url)) {
      failures.push({ repo, reason: "Non-github.com repository URL" });
      continue;
    }

    const relRes = await fetchGitHubJson(
      `/repos/${repo}/releases/latest`,
      safeCacheKey("release", repo),
      token,
    );
    if (!relRes.ok) {
      failures.push({ repo, reason: relRes.error });
      continue;
    }
    if (!relRes.cached) await sleep(120);

    const relData = relRes.data;
    if (!isAllowedGitHubUrl(relData.html_url)) {
      failures.push({ repo, reason: "Non-github.com release URL" });
      continue;
    }

    const rawAssets = Array.isArray(relData.assets) ? relData.assets : [];
    const assets = [];
    const checksumAssets = [];

    for (const a of rawAssets) {
      const name = String(a.name ?? "");
      const url = String(a.browser_download_url ?? "");
      const size = Number(a.size ?? 0);
      if (!name || !isAllowedGitHubUrl(url)) continue;

      if (isChecksumAssetName(name)) {
        checksumAssets.push({
          name,
          size_bytes: Math.max(0, Math.trunc(size)),
          download_url: url,
        });
        continue;
      }

      const classified = classifyReleaseAsset(name);
      if (!classified) continue;

      assets.push({
        name,
        platform: classified.platform,
        ...(classified.arch ? { arch: classified.arch } : {}),
        format: classified.format,
        size_bytes: Math.max(0, Math.trunc(size)),
        download_url: url,
      });
    }

    if (assets.length === 0) {
      failures.push({
        repo,
        reason: `No supported desktop assets found in release ${relData.tag_name ?? "latest"}`,
      });
      continue;
    }

    // Deterministic sort
    assets.sort(
      (a, b) =>
        a.platform.localeCompare(b.platform) ||
        a.format.localeCompare(b.format) ||
        a.name.localeCompare(b.name),
    );
    checksumAssets.sort((a, b) => a.name.localeCompare(b.name));

    const platforms = ["windows", "macos", "linux"].filter((p) =>
      assets.some((a) => a.platform === p),
    );

    let id = repoToId(repo);
    if (usedIds.has(id)) {
      id = repo.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    }
    usedIds.add(id);

    const homepageCandidate =
      typeof repoData.homepage === "string" &&
      repoData.homepage.startsWith("https://")
        ? repoData.homepage.trim()
        : undefined;
    const spdx =
      typeof repoData.license?.spdx_id === "string" &&
      repoData.license.spdx_id !== "NOASSERTION"
        ? repoData.license.spdx_id
        : undefined;
    const lastRelease =
      typeof relData.published_at === "string" &&
      /^\d{4}-\d{2}-\d{2}/.test(relData.published_at)
        ? relData.published_at.slice(0, 10)
        : today;

    apps.push({
      id,
      tier: "C",
      repo: repoData.full_name ?? repo,
      name: displayName ?? String(repoData.name ?? id),
      summary: sanitizeSummary(repoData.description, note),
      ...(homepageCandidate ? { homepage: homepageCandidate } : {}),
      repo_url: repoData.html_url,
      category,
      note,
      stars: Math.max(0, Math.trunc(Number(repoData.stargazers_count ?? 0))),
      ...(spdx ? { licence_spdx: spdx } : {}),
      archived: Boolean(repoData.archived),
      release_tag: String(relData.tag_name ?? "latest"),
      release_url: relData.html_url,
      last_release: lastRelease,
      platforms,
      assets,
      checksum_assets: checksumAssets,
      fetched_at: today,
    });
  }

  apps.sort((a, b) => a.id.localeCompare(b.id));
  failures.sort((a, b) => a.repo.localeCompare(b.repo));

  const output = {
    generated_at: today,
    source: "github-rest-api",
    apps,
  };
  fs.mkdirSync(path.dirname(OUTPUT_JSON_PATH), { recursive: true });
  fs.writeFileSync(
    OUTPUT_JSON_PATH,
    `${JSON.stringify(output, null, 2)}\n`,
    "utf8",
  );

  const lines = [
    "# GitHub Discovery Ingest Report (Tier C)",
    "",
    `- Generated: ${today}`,
    `- Seed entries: ${entries.length}`,
    `- Ingested (OK): ${apps.length}`,
    `- Failed / skipped: ${failures.length}`,
    "",
    "## Ingested repositories",
    "",
    "| ID | Repo | Release | Platforms | Assets | Checksums | Stars | Licence |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...apps.map(
      (a) =>
        `| ${a.id} | ${a.repo} | ${a.release_tag} | ${a.platforms.join(", ")} | ${a.assets.length} | ${a.checksum_assets.length} | ${a.stars} | ${a.licence_spdx ?? "—"} |`,
    ),
    "",
    "## Failures / skipped",
    "",
    ...(failures.length === 0
      ? ["None."]
      : [
          "| Repo | Reason |",
          "| --- | --- |",
          ...failures.map((f) => `| ${f.repo} | ${f.reason} |`),
        ]),
    "",
  ];
  fs.writeFileSync(REPORT_MD_PATH, lines.join("\n"), "utf8");

  console.log(
    `DISCOVERY_INGEST: seed=${entries.length} ok=${apps.length} failed=${failures.length}`,
  );
  if (failures.length > 0) {
    console.log("FAILURES:", JSON.stringify(failures, null, 2));
  }
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(import.meta.filename);
if (isMain) {
  await runIngest();
}
