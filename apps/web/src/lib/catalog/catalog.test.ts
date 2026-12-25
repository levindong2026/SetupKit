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

  it("derives exact baseline counts from data/curated", () => {
    expect(counts.total).toBe(176);
    expect(counts.byPlatform).toEqual({
      macos: 154,
      windows: 153,
      linux: 75,
    });
    expect(counts.byManager).toEqual({
      winget: 150,
      scoop: 135,
      choco: 118,
      "brew-cask": 125,
      "brew-formula": 29,
      apt: 27,
      dnf: 24,
      pacman: 26,
      flatpak: 53,
    });
    expect(counts.byTier).toEqual({ A: 172, B: 4, C: 0, D: 0 });
    expect(counts.manual).toBe(12);
    expect(counts.manualOnly).toBe(4);
    expect(counts.sunset).toBe(1);
    expect(counts.discontinued).toBe(0);
  });

  it("provides typed accessors by id, platform, category, and preset", () => {
    expect(getAppById("vscode")?.name).toBe("Visual Studio Code");
    expect(getAppById("does-not-exist")).toBeUndefined();
    expect(getAppsByPlatform("linux")).toHaveLength(75);
    expect(getAppsByCategory("browsers").length).toBeGreaterThan(0);
    expect(getAppsByPreset("minimal")).toHaveLength(10);
  });
});
