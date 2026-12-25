import { describe, expect, it } from "vitest";
import { loadCatalog, parseCatalogFilterParams } from "../catalog";
import { loadDiscovery } from "../discovery";
import { searchUnified } from "./index";

const catalog = loadCatalog();
const discovery = loadDiscovery().apps;

describe("unified search across catalog and Tier C discovery", () => {
  it("finds rustyfiles in discovery without mixing it into catalog results", () => {
    const result = searchUnified(
      catalog,
      discovery,
      parseCatalogFilterParams({ q: "rustyfiles" }),
    );
    expect(result.catalog).toHaveLength(0);
    expect(result.discovery.map((app) => app.id)).toContain("rustyfiles");
    expect(result.discovery[0]?.tier).toBe("C");
  });

  it("finds vscode as a Tier A catalog result first", () => {
    const result = searchUnified(
      catalog,
      discovery,
      parseCatalogFilterParams({ q: "vscode" }),
    );
    expect(result.catalog[0]?.id).toBe("vscode");
    expect(result.catalog[0]?.tier).toBe("A");
  });

  it("does not match canva for arke and finds arke in discovery", () => {
    const result = searchUnified(
      catalog,
      discovery,
      parseCatalogFilterParams({ q: "arke" }),
    );
    expect(result.catalog).toHaveLength(0);
    expect(result.discovery.map((app) => app.id)).toContain("arke");
  });

  it("finds nothing for nonsense across both sources", () => {
    const result = searchUnified(
      catalog,
      discovery,
      parseCatalogFilterParams({ q: "zzz-no-such-app-xyz" }),
    );
    expect(result.catalog).toHaveLength(0);
    expect(result.discovery).toHaveLength(0);
  });
});
