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
const TIMEOUT_MS = 12_000;
const ONLINE = process.argv.includes("--online");

const SCOOP_BUCKET_REPOS = {
  main: "Main",
  extras: "Extras",
  versions: "Versions",
  java: "Java",
  games: "Games",
  "nerd-fonts": "NerdFonts",
  nonportable: "Nonportable",
  php: "PHP",
  sysinternals: "Sysinternals",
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
    // Cache is best-effort
  }
}

async function fetchWithRetry(url, init = {}, retries = 1) {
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

async function verifyOption(opt, brewSets) {
  const id = opt.package_id;
  const cacheKey = safeCacheKey(`${opt.manager}_${opt.bucket ?? ""}_${id}`);
  const cached = readCache(cacheKey);
  if (cached) return cached;

  let result;
  try {
    if (opt.manager === "brew-cask") {
      const ok = brewSets.casks.has(id);
      result = ok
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
      const ok = brewSets.formulae.has(id);
      result = ok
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
      const url = `https://api.winget.run/v2/packages/${encodeURIComponent(id)}`;
      const res = await fetchWithRetry(url);
      if (res.status === 200) {
        result = { ok: true, source: url };
      } else {
        result = {
          ok: false,
          reason: `HTTP ${res.status} from winget.run API`,
          evidence: url,
        };
      }
    } else if (opt.manager === "scoop") {
      const bucket = opt.bucket ?? "main";
      const repo =
        SCOOP_BUCKET_REPOS[bucket] ??
        bucket.charAt(0).toUpperCase() + bucket.slice(1);
      const url = `https://raw.githubusercontent.com/ScoopInstaller/${repo}/master/bucket/${encodeURIComponent(id)}.json`;
      const res = await fetchWithRetry(url, { method: "HEAD" });
      if (res.status === 200) {
        result = { ok: true, source: url };
      } else {
        result = {
          ok: false,
          reason: `HTTP ${res.status} in ScoopInstaller/${repo}`,
          evidence: url,
        };
      }
    } else if (opt.manager === "choco") {
      const url = `https://community.chocolatey.org/api/v2/FindPackagesById()?id='${encodeURIComponent(id)}'`;
      const res = await fetchWithRetry(url);
      if (res.status === 200) {
        const text = await res.text();
        if (text.includes("<entry>") || text.includes("<entry ")) {
          result = {
            ok: true,
            source: `https://community.chocolatey.org/packages/${encodeURIComponent(id)}`,
          };
        } else {
          result = {
            ok: false,
            reason: "Empty OData feed (package not found)",
            evidence: url,
          };
        }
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
      if (res.status === 200) {
        result = {
          ok: true,
          source: `https://flathub.org/apps/${encodeURIComponent(id)}`,
        };
      } else {
        result = {
          ok: false,
          reason: `HTTP ${res.status} from Flathub API`,
          evidence: url,
        };
      }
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
      const url = `https://sources.debian.org/api/src/${encodeURIComponent(id)}/`;
      const res = await fetchWithRetry(url);
      if (res.status === 200) {
        const data = await res.json();
        if (Array.isArray(data.versions) && data.versions.length > 0) {
          result = { ok: true, source: url };
        } else {
          result = {
            ok: false,
            reason: "Not found in Debian sources API (binary name may differ)",
            evidence: url,
          };
        }
      } else {
        result = {
          ok: false,
          reason: `HTTP ${res.status} from Debian sources API`,
          evidence: url,
        };
      }
    } else if (opt.manager === "dnf") {
      const url = `https://src.fedoraproject.org/api/0/rpms/${encodeURIComponent(id)}`;
      const res = await fetchWithRetry(url, { method: "HEAD" });
      if (res.status === 200) {
        result = { ok: true, source: url };
      } else {
        result = {
          ok: false,
          reason: `HTTP ${res.status} from Fedora Pagure RPMs API`,
          evidence: url,
        };
      }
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

async function checkManualUrl(url) {
  try {
    let res = await fetchWithRetry(url, { method: "HEAD", redirect: "follow" });
    if (res.status === 405 || res.status === 403) {
      res = await fetchWithRetry(url, { method: "GET", redirect: "follow" });
    }
    const finalHost = new URL(res.url || url).host;
    return {
      status: res.status,
      finalHost,
      ok: res.status >= 200 && res.status < 400,
    };
  } catch (err) {
    return {
      status: 0,
      finalHost: "error",
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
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
    console.log(
      `Loaded Homebrew bulk index: ${brewSets.casks.size} casks, ${brewSets.formulae.size} formulae.`,
    );

    const tasks = [];
    for (const entry of apps) {
      for (const platform of ["windows", "macos", "linux"]) {
        const list = entry.app.install[platform] ?? [];
        for (const opt of list) {
          if (opt.tier === "A") {
            tasks.push({ entry, platform, opt });
          }
        }
      }
    }

    const mgrStats = {};
    const failures = [];
    const dirtyFiles = new Set();

    let done = 0;
    await runPool(
      tasks,
      8,
      async ({ entry, opt }) => {
        const mgr = opt.manager;
        if (!mgrStats[mgr]) mgrStats[mgr] = { pass: 0, fail: 0 };
        const res = await verifyOption(opt, brewSets);
        if (res.ok) {
          opt.verified_at = TODAY;
          opt.source = res.source;
          delete opt.unverified;
          mgrStats[mgr].pass++;
          dirtyFiles.add(entry.file);
        } else {
          opt.unverified = true;
          delete opt.verified_at;
          mgrStats[mgr].fail++;
          failures.push({
            app: entry.app.id,
            manager: mgr,
            packageId: opt.package_id,
            bucket: opt.bucket,
            reason: res.reason,
            evidence: res.evidence,
          });
        }
        done++;
        if (done % 100 === 0 || done === tasks.length) {
          console.log(`Verified ${done}/${tasks.length} Tier A options...`);
        }
      },
      25,
    );

    // Check manual/official URLs
    const manualResults = [];
    const manualApps = apps.filter((e) => e.app.manual);
    await runPool(
      manualApps,
      4,
      async (entry) => {
        const r = await checkManualUrl(entry.app.manual.url);
        manualResults.push({
          app: entry.app.id,
          url: entry.app.manual.url,
          status: r.status,
          finalHost: r.finalHost,
          ok: r.ok,
          error: r.error ?? "",
        });
      },
      50,
    );

    // Write back updated YAML files ONLY for files with newly verified entries
    for (const entry of apps) {
      if (!dirtyFiles.has(entry.file)) continue;
      fs.writeFileSync(
        path.join(CURATED_DIR, entry.file),
        stringifyYaml(entry.app, { lineWidth: 100 }),
        "utf8",
      );
    }

    // Write docs/verify-report.md
    failures.sort((a, b) =>
      `${a.manager}:${a.app}`.localeCompare(`${b.manager}:${b.app}`),
    );
    manualResults.sort((a, b) => a.app.localeCompare(b.app));

    const mgrRows = Object.keys(mgrStats)
      .sort()
      .map((m) => {
        const s = mgrStats[m];
        return `| \`${m}\` | ${s.pass} | ${s.fail} | ${s.pass + s.fail} |`;
      })
      .join("\n");

    const manualRows = manualResults
      .map(
        (m) =>
          `| \`${m.app}\` | ${m.status || "ERR"} | \`${m.finalHost}\` | ${m.url} |`,
      )
      .join("\n");

    const failRows =
      failures.length === 0
        ? "| — | — | — | None | — |"
        : failures
            .map(
              (f) =>
                `| \`${f.app}\` | \`${f.manager}\` | \`${f.bucket ? `${f.bucket}/` : ""}${f.packageId}\` | ${f.reason} | ${f.evidence} |`,
            )
            .join("\n");

    const report = `# Catalog Verification Report

**Date:** ${TODAY}  
**Total apps checked:** ${apps.length}  
**Total Tier A install options checked:** ${tasks.length}  
**Total failures / unverified kept:** ${failures.length}

## Pass / Fail by Manager

| Manager | Pass | Fail / Unverified | Total |
| :--- | ---: | ---: | ---: |
${mgrRows}

## Manual / Official URLs (HEAD check)

| App | Status | Final Host | URL |
| :--- | ---: | :--- | :--- |
${manualRows}

## Failures & Unverified Entries (kept honestly, never deleted or guessed)

| App | Manager | Package ID | Reason | Evidence |
| :--- | :--- | :--- | :--- | :--- |
${failRows}
`;

    fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
    fs.writeFileSync(REPORT_PATH, report, "utf8");
    console.log(`\nWrote ${REPORT_PATH}`);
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
  console.log("PASS: All Tier A install options are verified.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
