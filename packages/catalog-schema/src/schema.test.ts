import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CatalogAppSchema, parseCatalogYaml } from "./index";

const validTierAApp = {
  id: "vscode",
  name: "Visual Studio Code",
  summary:
    "Extensible cross-platform code editor with debugging and extensions.",
  homepage: "https://code.visualstudio.com/",
  categories: ["editors", "dev-tools"],
  tags: ["editor", "ide"],
  tier: "A",
  platforms: ["windows", "macos", "linux"],
  install: {
    windows: [
      {
        manager: "winget",
        package_id: "Microsoft.VisualStudioCode",
        tier: "A",
        unverified: true,
      },
    ],
    macos: [
      {
        manager: "brew-cask",
        package_id: "visual-studio-code",
        tier: "A",
        verified_at: "2026-12-25",
        source: "homebrew-api",
      },
    ],
    linux: [
      {
        manager: "flatpak",
        package_id: "com.visualstudio.code",
        tier: "A",
        unverified: true,
      },
    ],
  },
  status: "active",
  presets: ["minimal", "developer"],
};

describe("CatalogAppSchema", () => {
  it("accepts a valid Tier A app with verified_at or unverified flag", () => {
    const parsed = CatalogAppSchema.parse(validTierAApp);
    expect(parsed.id).toBe("vscode");
    expect(parsed.platforms).toEqual(["windows", "macos", "linux"]);
    expect(parsed.anti_features).toEqual([]);
  });

  it("accepts a valid manual-only Tier B app", () => {
    const parsed = CatalogAppSchema.parse({
      id: "aerospace",
      name: "AeroSpace",
      summary: "i3-like tiling window manager for macOS without disabling SIP.",
      homepage: "https://github.com/nikitabobko/AeroSpace",
      categories: ["window-tools"],
      tier: "B",
      platforms: [],
      install: {},
      manual: {
        type: "direct",
        url: "https://github.com/nikitabobko/AeroSpace/releases",
        reason: "Third-party tap required; install from official releases.",
      },
    });
    expect(parsed.tier).toBe("B");
    expect(parsed.manual?.type).toBe("direct");
  });

  it("accepts sunset app with statusNote and statusUntil", () => {
    const parsed = CatalogAppSchema.parse({
      id: "arc",
      name: "Arc",
      summary: "Workspace-centric browser with vertical tabs and command bar.",
      homepage: "https://arc.net/",
      categories: ["browsers"],
      tier: "A",
      platforms: ["macos", "windows"],
      install: {
        macos: [
          {
            manager: "brew-cask",
            package_id: "arc",
            tier: "A",
            unverified: true,
          },
        ],
        windows: [
          {
            manager: "winget",
            package_id: "TheBrowserCompany.Arc",
            tier: "A",
            unverified: true,
          },
        ],
      },
      status: "sunset",
      statusNote: "Shutting down December 22, 2026.",
      statusUntil: "2026-12-22",
      successors: ["dia", "zen-browser"],
    });
    expect(parsed.status).toBe("sunset");
    expect(parsed.statusUntil).toBe("2026-12-22");
  });

  it("rejects package_id containing shell metacharacters", () => {
    const res = CatalogAppSchema.safeParse({
      ...validTierAApp,
      install: {
        windows: [
          {
            manager: "winget",
            package_id: "foo; rm -rf /",
            tier: "A",
            unverified: true,
          },
        ],
      },
    });
    expect(res.success).toBe(false);
  });

  it("rejects app with neither install options nor manual entry", () => {
    const res = CatalogAppSchema.safeParse({
      id: "empty-app",
      name: "Empty",
      summary: "This app has no install options and no manual URL.",
      homepage: "https://example.com/",
      categories: ["utilities"],
      tier: "B",
      platforms: [],
      install: {},
    });
    expect(res.success).toBe(false);
  });

  it("rejects Tier A install option missing both verified_at and unverified", () => {
    const res = CatalogAppSchema.safeParse({
      ...validTierAApp,
      install: {
        windows: [
          {
            manager: "winget",
            package_id: "Microsoft.VisualStudioCode",
            tier: "A",
          },
        ],
      },
    });
    expect(res.success).toBe(false);
  });

  it("rejects mismatched manager for platform", () => {
    const res = CatalogAppSchema.safeParse({
      ...validTierAApp,
      install: {
        macos: [
          {
            manager: "winget",
            package_id: "Microsoft.VisualStudioCode",
            tier: "A",
            unverified: true,
          },
        ],
      },
    });
    expect(res.success).toBe(false);
  });

  it("rejects unknown top-level fields (strict schema)", () => {
    const res = CatalogAppSchema.safeParse({
      ...validTierAApp,
      inventedField: "nope",
    });
    expect(res.success).toBe(false);
  });

  it("parses valid YAML input via parseCatalogYaml", () => {
    const yaml = `
id: firefox
name: Firefox
summary: Fast, privacy-focused open-source web browser by Mozilla.
homepage: https://www.mozilla.org/firefox/
categories:
  - browsers
tier: A
platforms:
  - windows
install:
  windows:
    - manager: winget
      package_id: Mozilla.Firefox
      tier: A
      unverified: true
`;
    const parsed = parseCatalogYaml(yaml);
    expect(parsed.id).toBe("firefox");
  });
});

describe("data/curated seed migration", () => {
  const curatedDir = path.resolve(import.meta.dirname, "../../../data/curated");
  const files = fs
    .readdirSync(curatedDir)
    .filter((f) => f.endsWith(".yaml"))
    .sort();

  it("validates every migrated YAML file against CatalogAppSchema", () => {
    let macos = 0;
    let windows = 0;
    let linux = 0;
    let manual = 0;
    let tierA = 0;
    let tierB = 0;
    const ids = new Set<string>();
    let arcStatus: string | undefined;
    let arcUntil: string | undefined;

    for (const file of files) {
      const content = fs.readFileSync(path.join(curatedDir, file), "utf8");
      const app = parseCatalogYaml(content);
      expect(ids.has(app.id), `duplicate id ${app.id}`).toBe(false);
      ids.add(app.id);

      if (app.platforms.includes("macos")) macos++;
      if (app.platforms.includes("windows")) windows++;
      if (app.platforms.includes("linux")) linux++;
      if (app.manual) manual++;
      if (app.tier === "A") tierA++;
      if (app.tier === "B") tierB++;

      if (app.id === "arc") {
        arcStatus = app.status;
        arcUntil = app.statusUntil;
      }

      for (const platform of ["windows", "macos", "linux"] as const) {
        for (const opt of app.install[platform] ?? []) {
          const isVerified = Boolean(opt.verified_at) && !opt.unverified;
          const isExplicitlyUnverified =
            opt.verified_at === undefined && opt.unverified === true;
          expect(isVerified || isExplicitlyUnverified).toBe(true);
        }
      }
    }

    // Post-T4.1 verified counts: macOS 154->153 (terraform removed from Homebrew core),
    // Linux 75->72 (helix/pnpm removed from apt, mega/mullvad-vpn removed from flatpak).
    expect(files.length).toBe(176);
    expect(macos).toBe(153);
    expect(windows).toBe(153);
    expect(linux).toBe(72);
    expect(manual).toBe(12);
    expect(tierA).toBe(172);
    expect(tierB).toBe(4);
    expect(arcStatus).toBe("sunset");
    expect(arcUntil).toBe("2026-12-22");
  });
});
