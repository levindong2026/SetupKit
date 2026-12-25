import { describe, expect, it } from "vitest";
import { getAppsByPreset, loadCatalog } from "../catalog";
import { generateKit } from "../generate";
import {
  decodeKitFromSearchParams,
  encodeKitToUrl,
  isValidManagerForPlatform,
  normalizeManager,
} from "./codec";

describe("lib/kit codec & wiring", () => {
  const catalog = loadCatalog();
  const validIds = new Set(catalog.map((a) => a.id));

  it("round-trips valid kit state through URL", () => {
    const original = {
      appIds: ["vscode", "git", "firefox"],
      platform: "windows" as const,
      manager: "winget" as const,
      mode: "install" as const,
    };
    const url = encodeKitToUrl(original);
    expect(url).toBe(
      "/kit?apps=vscode%2Cgit%2Cfirefox&os=windows&manager=winget&mode=install",
    );

    const parsed = new URL(url, "https://setupkit.example");
    const raw: Record<string, string> = {};
    parsed.searchParams.forEach((v, k) => {
      raw[k] = v;
    });

    const decoded = decodeKitFromSearchParams(raw, validIds);
    expect(decoded.hasUrlParams).toBe(true);
    expect(decoded.droppedIds).toEqual([]);
    expect(decoded.state).toEqual(original);
  });

  it("drops invalid IDs and deduplicates valid IDs", () => {
    const decoded = decodeKitFromSearchParams(
      {
        apps: "vscode,evil;rm,git,vscode,unknown-id",
        os: "linux",
        manager: "winget",
        mode: "check",
      },
      validIds,
    );
    expect(decoded.state.appIds).toEqual(["vscode", "git"]);
    expect(decoded.droppedIds).toEqual(["evil;rm", "unknown-id"]);
    expect(decoded.state.platform).toBe("linux");
    // Invalid manager for linux falls back to apt
    expect(decoded.state.manager).toBe("apt");
    expect(decoded.state.mode).toBe("check");
  });

  it("validates managers per platform", () => {
    expect(isValidManagerForPlatform("windows", "winget")).toBe(true);
    expect(isValidManagerForPlatform("windows", "brew")).toBe(false);
    expect(isValidManagerForPlatform("macos", "brew")).toBe(true);
    expect(isValidManagerForPlatform("linux", "flatpak")).toBe(true);
    expect(normalizeManager("macos", "choco")).toBe("brew");
  });

  it("decodes preset param and resolves preset app IDs", () => {
    const decoded = decodeKitFromSearchParams({ preset: "minimal" }, validIds);
    expect(decoded.preset).toBe("minimal");
    const minimalApps = getAppsByPreset("minimal");
    expect(minimalApps).toHaveLength(10);
  });

  it("wires vscode+git+firefox winget install into generateKit snapshot", () => {
    const res = generateKit({
      appIds: ["vscode", "git", "firefox"],
      catalog,
      platform: "windows",
      manager: "winget",
      mode: "install",
      generatedAt: "2026-12-25",
    });
    expect(res.isEmpty).toBe(false);
    expect(res.summary.included).toBe(3);
    expect(res.command).toBe(
      "winget install --id Mozilla.Firefox --exact --silent --accept-package-agreements --accept-source-agreements ; winget install --id Git.Git --exact --silent --accept-package-agreements --accept-source-agreements ; winget install --id Microsoft.VisualStudioCode --exact --silent --accept-package-agreements --accept-source-agreements",
    );
    expect(res.manifest?.filename).toBe("winget-import.json");
    expect(res.script?.filename).toBe("setupkit-winget-install.ps1");
  });
});
