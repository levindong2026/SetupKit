import { describe, expect, it } from "vitest";
import {
  deriveCatalogCounts,
  filterCatalogApps,
  loadCatalog,
  parseCatalogFilterParams,
} from "./index";

describe("filterCatalogApps & search ranking", () => {
  const apps = loadCatalog();
  const counts = deriveCatalogCounts(apps);

  it("filters by platform matching exact verified counts (154/153/72)", () => {
    expect(
      filterCatalogApps(
        apps,
        parseCatalogFilterParams({ platform: "windows" }),
      ),
    ).toHaveLength(154);
    expect(
      filterCatalogApps(apps, parseCatalogFilterParams({ platform: "macos" })),
    ).toHaveLength(153);
    expect(
      filterCatalogApps(apps, parseCatalogFilterParams({ platform: "linux" })),
    ).toHaveLength(72);
  });

  it("matches exact query q=vscode and ranks it first", () => {
    const res = filterCatalogApps(
      apps,
      parseCatalogFilterParams({ q: "vscode" }),
    );
    expect(res).toHaveLength(1);
    expect(res[0]?.id).toBe("vscode");
  });

  it("returns exactly 4 Tier B manual-only apps", () => {
    const res = filterCatalogApps(
      apps,
      parseCatalogFilterParams({ tier: "B" }),
    );
    expect(res).toHaveLength(4);
    expect(res.map((a) => a.id).sort()).toEqual([
      "aerospace",
      "excalidraw",
      "plexo",
      "xcode",
    ]);
  });

  it("matches preset=developer count with derived home count", () => {
    const res = filterCatalogApps(
      apps,
      parseCatalogFilterParams({ preset: "developer" }),
    );
    expect(res).toHaveLength(counts.byPreset.developer ?? -1);
  });

  it("keeps sunset app (arc) visible and sorted last", () => {
    const res = filterCatalogApps(apps, parseCatalogFilterParams({}));
    expect(res.some((a) => a.id === "arc")).toBe(true);
    expect(res[res.length - 1]?.id).toBe("arc");
  });

  it("does not match mid-word substrings in summaries", () => {
    const res = filterCatalogApps(
      apps,
      parseCatalogFilterParams({ q: "arke" }),
    );
    expect(res).toHaveLength(0);
  });

  it("still matches words inside multi-word names", () => {
    const res = filterCatalogApps(
      apps,
      parseCatalogFilterParams({ q: "code" }),
    );
    expect(res.map((a) => a.id)).toContain("vscode");
  });

  it("returns empty array when no app matches query", () => {
    const res = filterCatalogApps(
      apps,
      parseCatalogFilterParams({ q: "zzz-no-such-app-xyz" }),
    );
    expect(res).toHaveLength(0);
  });

  it("sorts by most managers when sort=managers", () => {
    const res = filterCatalogApps(
      apps,
      parseCatalogFilterParams({ sort: "managers" }),
    );
    expect(res.length).toBe(177);
    const first = res[0];
    const count =
      (first?.install.windows?.length ?? 0) +
      (first?.install.macos?.length ?? 0) +
      (first?.install.linux?.length ?? 0);
    expect(count).toBeGreaterThanOrEqual(7);
  });
});
