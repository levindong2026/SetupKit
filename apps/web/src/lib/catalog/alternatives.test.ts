import { describe, expect, it } from "vitest";
import { getAlternativesForApp, getAppById, loadCatalog } from "./index";

describe("app detail helpers & catalog facts", () => {
  const catalog = loadCatalog();

  it("excludes self and sunset apps and caps alternatives at 6", () => {
    const firefox = getAppById("firefox");
    expect(firefox).toBeDefined();
    if (!firefox) return;

    const alts = getAlternativesForApp(firefox, catalog, 6);
    expect(alts.length).toBeGreaterThan(0);
    expect(alts.length).toBeLessThanOrEqual(6);
    expect(alts.some((a) => a.id === "firefox")).toBe(false);
    expect(alts.some((a) => a.status === "sunset")).toBe(false);
  });

  it("returns undefined for unknown app ID (drives 404)", () => {
    expect(getAppById("definitely-does-not-exist-xyz")).toBeUndefined();
  });

  it("exposes verified Microsoft.VisualStudioCode and verified_at for vscode", () => {
    const vscode = getAppById("vscode");
    expect(vscode).toBeDefined();
    const wingetOpt = vscode?.install.windows?.find(
      (o) => o.manager === "winget",
    );
    expect(wingetOpt?.package_id).toBe("Microsoft.VisualStudioCode");
    expect(wingetOpt?.verified_at).toBe("2026-12-25");
  });

  it("exposes grok-build-app rename on cursor macOS brew-cask", () => {
    const cursor = getAppById("cursor");
    const brewOpt = cursor?.install.macos?.find(
      (o) => o.manager === "brew-cask",
    );
    expect(brewOpt?.package_id).toBe("grok-build-app");
  });

  it("exposes sunset status, cutoff date, and successors for arc", () => {
    const arc = getAppById("arc");
    expect(arc?.status).toBe("sunset");
    expect(arc?.statusUntil).toBe("2026-12-22");
    expect(arc?.successors.length).toBeGreaterThan(0);
  });
});
