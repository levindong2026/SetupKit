import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { parseCatalogYaml } from "../../packages/catalog-schema/src/index.ts";

const require = createRequire(import.meta.url);
const {
  stringify: stringifyYaml,
} = require("../../packages/catalog-schema/node_modules/yaml");

const ROOT = path.resolve(import.meta.dirname, "../..");
const CURATED_DIR = path.join(ROOT, "data/curated");
const REPORT_PATH = path.join(ROOT, "docs/verify-report.md");
const CACHE_DIR = path.join(os.tmpdir(), "setupkit-verify-cache");
const USER_AGENT =
  "SetupKit-Catalog-Verify/0.1 (+https://github.com/PriyanshuVault/SetupKit)";
const TODAY = "2026-12-25";
const TIMEOUT_MS = 20_000;
const ONLINE = process.argv.includes("--online");

const SCOOP_BUCKETS = [
  "Main",
  "Extras",
  "Games",
  "Java",
  "Versions",
  "Nonportable",
];

// Confirmed Fedora SRPM name overrides when binary name differs from pagure repo
const FEDORA_SRPM_MAP = {
  ripgrep: "rust-ripgrep",
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function readCache(key) {
  try {
    const file = path.join(CACHE_DIR, `${key}.json`);
    if (!fs.existsSync(file)) return null;
    const raw = JSON.parse(fs.readFileSync(file, "utf8"));
    if (Date.now() - raw.ts < 6 * 60 * 60 * 1000) return raw.value;
  } catch {
    return null;
  }
  return null;
}

function writeCache(key, value) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(
      path.join(CACHE_DIR, `${key}.json`),
      JSON.stringify({ ts: Date.now(), value }),
      "utf8",
    );
  } catch {
    // Best-effort cache
  }
}

async function fetchWithRetry(url, init = {}, retries = 2) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, {
        ...init,
        signal: controller.signal,
        headers: {
          "User-Agent": USER_AGENT,
          ...(init.headers ?? {}),
        },
      });
      clearTimeout(timer);
      if (res.status >= 500 && attempt < retries) {
        await sleep(500);
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      if (attempt < retries) {
        await sleep(500);
        continue;
      }
      throw err;
    }
  }
  throw new Error("Unreachable retry loop");
}

function safeCacheKey(raw) {
  return raw.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
}

async function loadBrewSets() {
  const cached = readCache("brew_sets");
  if (cached) {
    return {
      casks: new Set(cached.casks),
      formulae: new Set(cached.formulae),
    };
  }
  const [caskRes, formulaRes] = await Promise.all([
    fetchWithRetry("https://formulae.brew.sh/api/cask.json"),
    fetchWithRetry("https://formulae.brew.sh/api/formula.json"),
  ]);
  if (!caskRes.ok || !formulaRes.ok) {
    throw new Error(
      `Homebrew API error: cask=${caskRes.status} formula=${formulaRes.status}`,
    );
  }
  const caskList = await caskRes.json();
  const formulaList = await formulaRes.json();
  const casks = caskList.map((c) => c.token);
  const formulae = formulaList.map((f) => f.name);
  writeCache("brew_sets", { casks, formulae });
  return { casks: new Set(casks), formulae: new Set(formulae) };
}

function wingetManifestUrl(id) {
  const parts = id.split(".");
  if (parts.length < 2) return null;
  const firstLetter = parts[0][0]?.toLowerCase();
  const rel = [firstLetter, ...parts].map(encodeURIComponent).join("/");
  return `https://api.github.com/repos/microsoft/winget-pkgs/contents/manifests/${rel}`;
}

async function verifyAptBinary(id) {
  const debUrl = `https://packages.debian.org/bookworm/${encodeURIComponent(id)}`;
  const ubuUrl = `https://packages.ubuntu.com/noble/${encodeURIComponent(id)}`;
  const found = [];

  try {
    const dr = await fetchWithRetry(debUrl);
    const dt = await dr.text();
    if (dr.status === 200 && !dt.includes("No such package")) {
      found.push("debian-bookworm");
    }
  } catch {
    // Fall through to Ubuntu check
  }

  try {
    const ur = await fetchWithRetry(ubuUrl);
    const ut = await ur.text();
    if (ur.status === 200 && !ut.includes("No such package")) {
      found.push("ubuntu-noble");
    }
  } catch {
    // Ignore transient failure
  }

  if (found.length > 0) {
    return {
      ok: true,
      source: `${debUrl} (${found.join(", ")})`,
    };
  }
  return {
    ok: false,
    reason: "Not found in Debian bookworm or Ubuntu noble binary indexes",
    evidence: `${debUrl} | ${ubuUrl}`,
  };
}

async function verifyOption(opt, brewSets) {
  const id = opt.package_id;
  const cacheKey = safeCacheKey(`${opt.manager}_${opt.bucket ?? ""}_${id}`);
  const cached = readCache(cacheKey);
  if (cached) return cached;

  let result;
  try {
    if (opt.manager === "brew-cask") {
      result = brewSets.casks.has(id)
        ? {
            ok: true,
            source: `https://formulae.brew.sh/api/cask/${encodeURIComponent(id)}.json`,
          }
        : {
            ok: false,
            reason: "Not found in Homebrew cask index",
            evidence: "https://formulae.brew.sh/api/cask.json",
          };
    } else if (opt.manager === "brew-formula") {
      result = brewSets.formulae.has(id)
        ? {
            ok: true,
            source: `https://formulae.brew.sh/api/formula/${encodeURIComponent(id)}.json`,
          }
        : {
            ok: false,
            reason: "Not found in Homebrew formula index",
            evidence: "https://formulae.brew.sh/api/formula.json",
          };
    } else if (opt.manager === "winget") {
      const apiUrl = `https://api.winget.run/v2/packages/${encodeURIComponent(id)}`;
      const res = await fetchWithRetry(apiUrl);
      if (res.status === 200) {
        result = { ok: true, source: apiUrl };
      } else {
        const ghUrl = wingetManifestUrl(id);
        if (ghUrl) {
          const ghRes = await fetchWithRetry(ghUrl);
          result =
            ghRes.status === 200
              ? { ok: true, source: ghUrl }
              : {
                  ok: false,
                  reason: `winget.run HTTP ${res.status}; winget-pkgs HTTP ${ghRes.status}`,
                  evidence: ghUrl,
                };
        } else {
          result = {
            ok: false,
            reason: `HTTP ${res.status} from winget.run API`,
            evidence: apiUrl,
          };
        }
      }
    } else if (opt.manager === "scoop") {
      const bucket = opt.bucket ?? "main";
      const repo =
        SCOOP_BUCKETS.find((b) => b.toLowerCase() === bucket.toLowerCase()) ??
        bucket.charAt(0).toUpperCase() + bucket.slice(1);
      const url = `https://raw.githubusercontent.com/ScoopInstaller/${repo}/master/bucket/${encodeURIComponent(id)}.json`;
      const res = await fetchWithRetry(url, { method: "HEAD" });
      result =
        res.status === 200
          ? { ok: true, source: url }
          : {
              ok: false,
              reason: `HTTP ${res.status} in ScoopInstaller/${repo}`,
              evidence: url,
            };
    } else if (opt.manager === "choco") {
      const url = `https://community.chocolatey.org/api/v2/FindPackagesById()?id='${encodeURIComponent(id)}'`;
      const res = await fetchWithRetry(url);
      if (res.status === 200) {
        const text = await res.text();
        result =
          text.includes("<entry>") || text.includes("<entry ")
            ? {
                ok: true,
                source: `https://community.chocolatey.org/packages/${encodeURIComponent(id)}`,
              }
            : {
                ok: false,
                reason: "Empty OData feed (package not found or deprecated)",
                evidence: url,
              };
      } else {
        result = {
          ok: false,
          reason: `HTTP ${res.status} from Chocolatey OData API`,
          evidence: url,
        };
      }
    } else if (opt.manager === "flatpak") {
      const url = `https://flathub.org/api/v2/appstream/${encodeURIComponent(id)}`;
      const res = await fetchWithRetry(url, { method: "HEAD" });
      result =
        res.status === 200
          ? {
              ok: true,
              source: `https://flathub.org/apps/${encodeURIComponent(id)}`,
            }
          : {
              ok: false,
              reason: `HTTP ${res.status} from Flathub API`,
              evidence: url,
            };
    } else if (opt.manager === "pacman") {
      const url = `https://archlinux.org/packages/search/json/?name=${encodeURIComponent(id)}`;
      const res = await fetchWithRetry(url);
      if (res.status === 200) {
        const data = await res.json();
        const found =
          Array.isArray(data.results) &&
          data.results.some((r) => r.pkgname === id);
        result = found
          ? { ok: true, source: url }
          : {
              ok: false,
              reason: "Not found in Arch official package search",
              evidence: url,
            };
      } else {
        result = {
          ok: false,
          reason: `HTTP ${res.status} from Arch package API`,
          evidence: url,
        };
      }
    } else if (opt.manager === "apt") {
      result = await verifyAptBinary(id);
    } else if (opt.manager === "dnf") {
      const srpm = FEDORA_SRPM_MAP[id] ?? id;
      const url = `https://src.fedoraproject.org/api/0/rpms/${encodeURIComponent(srpm)}`;
      const res = await fetchWithRetry(url, { method: "HEAD" });
      result =
        res.status === 200
          ? { ok: true, source: url }
          : {
              ok: false,
              reason: `HTTP ${res.status} from Fedora Pagure RPMs API`,
              evidence: url,
            };
    } else {
      result = {
        ok: false,
        reason: `No verifier implemented for ${opt.manager}`,
        evidence: id,
      };
    }
  } catch (err) {
    result = {
      ok: false,
      reason: `Network/timeout error: ${err instanceof Error ? err.message : String(err)}`,
      evidence: id,
    };
  }

  if (result.ok) writeCache(cacheKey, result);
  return result;
}

async function runPool(items, concurrency, fn, delayMs = 0) {
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = idx++;
      await fn(items[current], current);
      if (delayMs > 0) await sleep(delayMs);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()));
}

async function main() {
  const files = fs
    .readdirSync(CURATED_DIR)
    .filter((f) => f.endsWith(".yaml"))
    .sort();

  const apps = [];
  const seen = new Set();
  const schemaErrors = [];

  for (const file of files) {
    const raw = fs.readFileSync(path.join(CURATED_DIR, file), "utf8");
    try {
      const app = parseCatalogYaml(raw);
      if (seen.has(app.id)) {
        schemaErrors.push(`Duplicate id "${app.id}" in ${file}`);
      }
      if (`${app.id}.yaml` !== file) {
        schemaErrors.push(`Filename mismatch: ${file} has id "${app.id}"`);
      }
      seen.add(app.id);
      apps.push({ file, app });
    } catch (err) {
      schemaErrors.push(
        `Schema error in ${file}: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  if (schemaErrors.length > 0) {
    console.error("Schema errors found:");
    for (const e of schemaErrors) console.error(" -", e);
    process.exit(1);
  }

  if (ONLINE) {
    console.log(`Starting online verification for ${apps.length} apps...`);
    const brewSets = await loadBrewSets();
    const tasks = [];
    for (const entry of apps) {
      for (const platform of ["windows", "macos", "linux"]) {
        for (const opt of entry.app.install[platform] ?? []) {
          if (opt.tier === "A" && (!opt.verified_at || opt.unverified)) {
            tasks.push({ entry, opt });
          }
        }
      }
    }
    console.log(`Checking ${tasks.length} unverified Tier A options...`);
    const dirtyFiles = new Set();
    await runPool(
      tasks,
      6,
      async ({ entry, opt }) => {
        const res = await verifyOption(opt, brewSets);
        if (res.ok) {
          opt.verified_at = TODAY;
          opt.source = res.source;
          delete opt.unverified;
          dirtyFiles.add(entry.file);
        }
      },
      25,
    );
    for (const entry of apps) {
      if (!dirtyFiles.has(entry.file)) continue;
      fs.writeFileSync(
        path.join(CURATED_DIR, entry.file),
        stringifyYaml(entry.app, { lineWidth: 100 }),
        "utf8",
      );
    }
  }

  // Final offline gate: fail non-zero if ANY Tier A install option lacks verified_at
  const unverified = [];
  let totalOpts = 0;
  let verifiedOpts = 0;
  const byManager = {};

  for (const { app } of apps) {
    for (const platform of ["windows", "macos", "linux"]) {
      for (const opt of app.install[platform] ?? []) {
        if (!byManager[opt.manager]) {
          byManager[opt.manager] = { verified: 0, unverified: 0 };
        }
        if (opt.tier === "A") {
          totalOpts++;
          if (opt.verified_at && !opt.unverified) {
            verifiedOpts++;
            byManager[opt.manager].verified++;
          } else {
            byManager[opt.manager].unverified++;
            unverified.push(`${app.id} (${opt.manager}:${opt.package_id})`);
          }
        }
      }
    }
  }

  console.log("\n=== CATALOG CHECK SUMMARY ===");
  console.log(
    `Apps: ${apps.length} | Tier A options: ${totalOpts} | Verified: ${verifiedOpts} | Unverified: ${unverified.length}`,
  );
  console.table(byManager);

  if (unverified.length > 0) {
    console.error(
      `\nFAIL: ${unverified.length} Tier A install option(s) lack verified_at.`,
    );
    process.exit(1);
  }
  console.log(
    `PASS: All Tier A install options are verified. Report: ${REPORT_PATH}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
