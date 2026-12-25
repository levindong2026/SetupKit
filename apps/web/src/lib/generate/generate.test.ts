import fs from "node:fs";
import path from "node:path";
import type { CatalogApp, Platform } from "@setupkit/catalog-schema";
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import {
  type GeneratorManager,
  type GeneratorMode,
  generateKit,
} from "./index";

const GOLDEN_DIR = path.resolve(import.meta.dirname, "__golden__");
const UPDATE_GOLDEN = process.env.UPDATE_GOLDEN === "1";

const REP_KIT = [
  "vscode",
  "git",
  "firefox",
  "docker-desktop",
  "spotify",
  "aerospace",
  "arc",
];

const MATRIX: Array<{ platform: Platform; manager: GeneratorManager }> = [
  { platform: "windows", manager: "winget" },
  { platform: "windows", manager: "scoop" },
  { platform: "windows", manager: "choco" },
  { platform: "macos", manager: "brew" },
  { platform: "linux", manager: "apt" },
  { platform: "linux", manager: "dnf" },
  { platform: "linux", manager: "pacman" },
  { platform: "linux", manager: "flatpak" },
];

const MODES: GeneratorMode[] = ["install", "update", "uninstall", "check"];

describe("generateKit golden fixtures (8 managers x 4 modes)", () => {
  const catalog = loadCatalog();

  for (const { platform, manager } of MATRIX) {
    for (const mode of MODES) {
      it(`matches golden file for ${manager}-${mode}`, () => {
        const result = generateKit({
          appIds: REP_KIT,
          catalog,
          platform,
          manager,
          mode,
          generatedAt: "2026-12-25",
        });

        const goldenPath = path.join(GOLDEN_DIR, `${manager}-${mode}.txt`);
        const serialized = JSON.stringify(result, null, 2).concat("\n");

        if (UPDATE_GOLDEN) {
          fs.mkdirSync(GOLDEN_DIR, { recursive: true });
          fs.writeFileSync(goldenPath, serialized, "utf8");
        }

        const expected = fs.readFileSync(goldenPath, "utf8");
        expect(serialized).toBe(expected);
      });
    }
  }
});

describe("generateKit safety & invariants", () => {
  const catalog = loadCatalog();

  it("throws on malicious package_id containing shell metacharacters", () => {
    const poisoned: CatalogApp = {
      id: "evil",
      name: "Evil App $(whoami)",
      summary: "Summary that must never enter shell output.",
      homepage: "https://example.com/",
      categories: ["utilities"],
      tags: [],
      tier: "A",
      platforms: ["windows"],
      install: {
        windows: [
          {
            manager: "winget",
            package_id: "Good.App; rm -rf /",
            tier: "A",
            verified_at: "2026-12-25",
          },
        ],
      },
      anti_features: [],
      status: "active",
      successors: [],
      compareWith: [],
      presets: [],
    };

    expect(() =>
      generateKit({
        appIds: ["evil"],
        catalog: [poisoned],
        platform: "windows",
        manager: "winget",
        mode: "install",
        generatedAt: "2026-12-25",
      }),
    ).toThrow(/PACKAGE_ID_REGEX/);
  });

  it("deduplicates repeated app IDs with a warning", () => {
    const result = generateKit({
      appIds: ["vscode", "git", "vscode"],
      catalog,
      platform: "windows",
      manager: "winget",
      mode: "install",
      generatedAt: "2026-12-25",
    });

    expect(result.summary.requested).toBe(3);
    expect(result.summary.unique).toBe(2);
    expect(result.warnings.some((w) => w.includes("Duplicate app IDs"))).toBe(
      true,
    );
  });

  it("reports explicit empty state for no selection and all excluded", () => {
    const empty = generateKit({
      appIds: [],
      catalog,
      platform: "windows",
      manager: "winget",
      mode: "install",
    });
    expect(empty.isEmpty).toBe(true);
    expect(empty.emptyReason).toBe("no-selection");
    expect(empty.command).toBe("");
    expect(empty.script).toBeNull();

    const allExcluded = generateKit({
      appIds: ["aerospace", "arc", "not-a-real-app"],
      catalog,
      platform: "windows",
      manager: "winget",
      mode: "install",
      generatedAt: "2026-12-25",
    });
    expect(allExcluded.isEmpty).toBe(true);
    expect(allExcluded.emptyReason).toBe("all-excluded");
    expect(allExcluded.excluded.map((e) => e.reason).sort()).toEqual([
      "not-found",
      "sunset-past-cutoff",
      "tier-not-a",
    ]);
  });

  it("excludes unverified Tier A install options with explicit reason", () => {
    const unverifiedApp: CatalogApp = {
      id: "draft-app",
      name: "Draft App",
      summary: "An app whose install option is still unverified.",
      homepage: "https://example.com/",
      categories: ["utilities"],
      tags: [],
      tier: "A",
      platforms: ["windows"],
      install: {
        windows: [
          {
            manager: "winget",
            package_id: "Example.Draft",
            tier: "A",
            unverified: true,
          },
        ],
      },
      anti_features: [],
      status: "active",
      successors: [],
      compareWith: [],
      presets: [],
    };

    const result = generateKit({
      appIds: ["draft-app"],
      catalog: [unverifiedApp],
      platform: "windows",
      manager: "winget",
      mode: "install",
    });
    expect(result.isEmpty).toBe(true);
    expect(result.excluded[0]?.reason).toBe("unverified");
  });

  it("produces byte-identical output across repeated runs", () => {
    const a = generateKit({
      appIds: [...REP_KIT].reverse(),
      catalog,
      platform: "macos",
      manager: "brew",
      mode: "install",
      generatedAt: "2026-12-25",
    });
    const b = generateKit({
      appIds: REP_KIT,
      catalog,
      platform: "macos",
      manager: "brew",
      mode: "install",
      generatedAt: "2026-12-25",
    });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("warns when cursor uses grok-build-app Homebrew cask token", () => {
    const result = generateKit({
      appIds: ["cursor", "vscode"],
      catalog,
      platform: "macos",
      manager: "brew",
      mode: "install",
      generatedAt: "2026-12-25",
    });
    expect(result.command).toContain("grok-build-app");
    expect(result.warnings.some((w) => w.includes("grok-build-app"))).toBe(
      true,
    );
  });
});
