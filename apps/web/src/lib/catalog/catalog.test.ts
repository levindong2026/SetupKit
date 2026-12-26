import { describe, expect, it } from "vitest";
import {
  deriveCatalogCounts,
  getAppById,
  getAppsByCategory,
  getAppsByPlatform,
  getAppsByPreset,
  loadCatalog,
} from "./index";

describe("lib/catalog", () => {
  const apps = loadCatalog();
  const counts = deriveCatalogCounts(apps);

  it("derives exact verified post-T4.1 counts from data/curated", () => {
    // Klakk adds one Windows app and one verified Tier A WinGet option after T4.1.
    // T4.1 cleanup removed 25 confirmed-gone/deprecated install options (0 apps deleted/demoted).
    // Deltas vs T0 baseline: macOS 154->153 (terraform), Linux 75->72, Tier A options 687->662.
    expect(counts.total).toBe(177);
    expect(counts.byPlatform).toEqual({
      macos: 153,
      windows: 154,
      linux: 72,
    });
    expect(counts.byManager).toEqual({
      winget: 151,
      scoop: 116,
      choco: 117,
      "brew-cask": 125,
      "brew-formula": 28,
      apt: 25,
      dnf: 24,
      pacman: 26,
      flatpak: 51,
    });
    expect(counts.byTier).toEqual({ A: 173, B: 4, C: 0, D: 0 });
    expect(counts.tierAInstallOptions).toBe(663);
    expect(counts.verifiedInstallOptions).toBe(663);
    expect(counts.unverifiedInstallOptions).toBe(0);
    expect(counts.manual).toBe(12);
    expect(counts.manualOnly).toBe(4);
    expect(counts.sunset).toBe(1);
    expect(counts.discontinued).toBe(0);
  });

  it("provides typed accessors by id, platform, category, and preset", () => {
    expect(getAppById("vscode")?.name).toBe("Visual Studio Code");
    expect(getAppById("does-not-exist")).toBeUndefined();
    expect(getAppsByPlatform("linux")).toHaveLength(72);
    expect(getAppsByCategory("browsers").length).toBeGreaterThan(0);
    expect(getAppsByPreset("minimal")).toHaveLength(10);
  });
});
