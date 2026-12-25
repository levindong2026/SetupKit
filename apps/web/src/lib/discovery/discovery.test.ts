import type { CatalogApp } from "@setupkit/catalog-schema";
import { describe, expect, it } from "vitest";
import {
  classifyReleaseAsset,
  isAllowedGitHubUrl,
  isChecksumAssetName,
} from "../../../../../scripts/ingest/github-discovery.mjs";
import { generateKit } from "../generate";
import { filterDiscoveryApps } from "./filter";

describe("Tier C asset classifier", () => {
  it("classifies Windows, macOS, and Linux desktop assets", () => {
    expect(classifyReleaseAsset("LocalSend-1.17.0-windows-x86-64.exe")).toEqual(
      { platform: "windows", arch: "x64", format: "exe" },
    );
    expect(classifyReleaseAsset("app-2.0.0-arm64.msi")).toEqual({
      platform: "windows",
      arch: "arm64",
      format: "msi",
    });
    expect(classifyReleaseAsset("MyApp-1.0.0-universal.dmg")).toEqual({
      platform: "macos",
      arch: "universal",
      format: "dmg",
    });
    expect(classifyReleaseAsset("Tool-linux-x86_64.AppImage")).toEqual({
      platform: "linux",
      arch: "x64",
      format: "AppImage",
    });
    expect(classifyReleaseAsset("tool_1.2.3_amd64.deb")).toEqual({
      platform: "linux",
      arch: "x64",
      format: "deb",
    });
    expect(classifyReleaseAsset("tool-1.2.3.x86_64.rpm")).toEqual({
      platform: "linux",
      arch: "x64",
      format: "rpm",
    });
    expect(classifyReleaseAsset("cli-linux-aarch64.tar.gz")).toEqual({
      platform: "linux",
      arch: "arm64",
      format: "tar.gz",
    });
  });

  it("ignores checksums, mobile packages, and non-desktop metadata", () => {
    expect(isChecksumAssetName("SHA256SUMS.txt")).toBe(true);
    expect(classifyReleaseAsset("SHA256SUMS.txt")).toBeNull();
    expect(classifyReleaseAsset("app-release.apk")).toBeNull();
    expect(classifyReleaseAsset("latest-linux.yml")).toBeNull();
    expect(classifyReleaseAsset("app.AppImage.zsync")).toBeNull();
  });

  it("allows only https://github.com download URLs", () => {
    expect(
      isAllowedGitHubUrl("https://github.com/org/repo/releases/download/v1/a"),
    ).toBe(true);
    expect(isAllowedGitHubUrl("https://evil.example/a.exe")).toBe(false);
    expect(isAllowedGitHubUrl("http://github.com/org/repo")).toBe(false);
  });
});

describe("Tier C safety in generateKit", () => {
  it("excludes Tier C apps from generated commands and scripts", () => {
    const tierCApp: CatalogApp = {
      id: "localsend",
      name: "LocalSend",
      summary: "Open-source cross-platform local file sharing app.",
      homepage: "https://localsend.org",
      categories: ["utilities"],
      tags: [],
      tier: "C",
      platforms: ["windows"],
      install: {
        windows: [
          {
            manager: "winget",
            package_id: "LocalSend.LocalSend",
            tier: "C",
            unverified: true,
          },
        ],
      },
      manual: {
        type: "direct",
        url: "https://github.com/localsend/localsend/releases/latest",
        reason: "Tier C GitHub release — not verified for scripts.",
      },
      anti_features: [],
      status: "active",
      successors: [],
      compareWith: [],
      presets: [],
    };

    const result = generateKit({
      appIds: ["localsend"],
      catalog: [tierCApp],
      platform: "windows",
      manager: "winget",
      mode: "install",
      generatedAt: "2026-12-25",
    });

    expect(result.isEmpty).toBe(true);
    expect(result.command).toBe("");
    expect(result.script).toBeNull();
    expect(result.excluded).toEqual([
      {
        id: "localsend",
        reason: "tier-not-a",
        detail: "Tier C app cannot enter generated scripts",
      },
    ]);
    expect(result.manual).toHaveLength(1);
    expect(result.manual[0]?.url).toContain("https://github.com/");
  });
});

describe("filterDiscoveryApps", () => {
  it("filters by query, platform, and category", () => {
    const apps = [
      {
        id: "localsend",
        tier: "C" as const,
        repo: "localsend/localsend",
        name: "LocalSend",
        summary: "Local network file sharing",
        repo_url: "https://github.com/localsend/localsend",
        category: "utilities" as const,
        note: "Share files on LAN",
        stars: 50000,
        archived: false,
        release_tag: "v1.17.0",
        release_url: "https://github.com/localsend/localsend/releases/tag/v1",
        last_release: "2025-01-01",
        platforms: ["windows" as const, "linux" as const],
        assets: [],
        checksum_assets: [],
        fetched_at: "2026-12-25",
      },
    ];
    expect(filterDiscoveryApps(apps, { q: "local" })).toHaveLength(1);
    expect(filterDiscoveryApps(apps, { platform: "macos" })).toHaveLength(0);
    expect(filterDiscoveryApps(apps, { category: "utilities" })).toHaveLength(
      1,
    );
    expect(filterDiscoveryApps(apps, { category: "media" })).toHaveLength(0);
  });

  it("rejects mid-word matches in repo, summary and note", () => {
    const apps = [
      {
        id: "localsend",
        tier: "C" as const,
        repo: "localsend/localsend",
        name: "LocalSend",
        summary: "Local network file sharing",
        repo_url: "https://github.com/localsend/localsend",
        category: "utilities" as const,
        note: "Share files on LAN",
        stars: 50000,
        archived: false,
        release_tag: "v1.17.0",
        release_url: "https://github.com/localsend/localsend/releases/tag/v1",
        last_release: "2025-01-01",
        platforms: ["windows" as const, "linux" as const],
        assets: [],
        checksum_assets: [],
        fetched_at: "2026-12-25",
      },
    ];
    expect(filterDiscoveryApps(apps, { q: "alsend" })).toHaveLength(0);
    expect(filterDiscoveryApps(apps, { q: "work" })).toHaveLength(0);
    expect(filterDiscoveryApps(apps, { q: "are files" })).toHaveLength(0);
    expect(filterDiscoveryApps(apps, { q: "send" })).toHaveLength(1);
    expect(filterDiscoveryApps(apps, { q: "network" })).toHaveLength(1);
  });
});
