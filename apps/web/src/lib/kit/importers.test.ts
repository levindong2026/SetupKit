import type { CatalogApp } from "@setupkit/catalog-schema";
import { describe, expect, it } from "vitest";
import { importKitFromText } from "./importers";

const SAMPLE_CATALOG: CatalogApp[] = [
  {
    id: "vscode",
    name: "Visual Studio Code",
    summary: "Cross-platform code editor.",
    homepage: "https://code.visualstudio.com",
    categories: ["editors"],
    tags: [],
    tier: "A",
    platforms: ["windows", "macos", "linux"],
    install: {
      windows: [
        {
          manager: "winget",
          package_id: "Microsoft.VisualStudioCode",
          tier: "A",
          verified_at: "2026-12-25",
        },
        {
          manager: "scoop",
          package_id: "vscode",
          bucket: "extras",
          tier: "A",
          verified_at: "2026-12-25",
        },
        {
          manager: "choco",
          package_id: "vscode",
          tier: "A",
          verified_at: "2026-12-25",
        },
      ],
      macos: [
        {
          manager: "brew-cask",
          package_id: "visual-studio-code",
          tier: "A",
          verified_at: "2026-12-25",
        },
      ],
      linux: [
        {
          manager: "flatpak",
          package_id: "com.visualstudio.code",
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
  },
  {
    id: "git",
    name: "Git",
    summary: "Distributed version control system.",
    homepage: "https://git-scm.com",
    categories: ["dev-tools"],
    tags: [],
    tier: "A",
    platforms: ["windows", "macos", "linux"],
    install: {
      windows: [
        {
          manager: "winget",
          package_id: "Git.Git",
          tier: "A",
          verified_at: "2026-12-25",
        },
      ],
      macos: [
        {
          manager: "brew-formula",
          package_id: "git",
          tier: "A",
          verified_at: "2026-12-25",
        },
      ],
      linux: [
        {
          manager: "apt",
          package_id: "git",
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
  },
];

describe("importKitFromText", () => {
  it("parses Brewfile casks, formulae, and unmatched entries", () => {
    const res = importKitFromText(
      `# My Mac\ncask "visual-studio-code"\nbrew "git"\ncask "unknown-app"\n`,
      SAMPLE_CATALOG,
    );
    expect(res.format).toBe("brewfile");
    expect(res.matched.map((m) => m.id)).toEqual(["git", "vscode"]);
    expect(res.unmatched).toEqual(["cask:unknown-app"]);
  });

  it("parses winget export JSON", () => {
    const json = JSON.stringify({
      Sources: [
        {
          Packages: [
            { PackageIdentifier: "Microsoft.VisualStudioCode" },
            { PackageIdentifier: "Git.Git" },
            { PackageIdentifier: "Nope.Missing" },
          ],
        },
      ],
    });
    const res = importKitFromText(json, SAMPLE_CATALOG);
    expect(res.format).toBe("winget-json");
    expect(res.matched.map((m) => m.id)).toEqual(["git", "vscode"]);
    expect(res.unmatched).toEqual(["Nope.Missing"]);
  });

  it("parses scoop, choco, and flatpak lists", () => {
    const scoop = importKitFromText(
      "scoop install extras/vscode nope",
      SAMPLE_CATALOG,
    );
    expect(scoop.format).toBe("scoop");
    expect(scoop.matched.map((m) => m.id)).toEqual(["vscode"]);
    expect(scoop.unmatched).toEqual(["nope"]);

    const choco = importKitFromText(
      "choco install vscode -y unknownpkg",
      SAMPLE_CATALOG,
    );
    expect(choco.format).toBe("choco");
    expect(choco.matched.map((m) => m.id)).toEqual(["vscode"]);
    expect(choco.unmatched).toEqual(["unknownpkg"]);

    const flatpak = importKitFromText(
      "com.visualstudio.code\norg.example.Unknown",
      SAMPLE_CATALOG,
    );
    expect(flatpak.format).toBe("flatpak");
    expect(flatpak.matched.map((m) => m.id)).toEqual(["vscode"]);
    expect(flatpak.unmatched).toEqual(["org.example.Unknown"]);
  });

  it("parses plain names and rejects injection strings", () => {
    const res = importKitFromText(
      "Visual Studio Code\ngit\nfoo; rm -rf /\n$(whoami)\n",
      SAMPLE_CATALOG,
      "plain",
    );
    expect(res.matched.map((m) => m.id)).toEqual(["git", "vscode"]);
    expect(res.unmatched).toContain("foo; rm -rf /");
    expect(res.unmatched).toContain("$(whoami)");
  });
});
