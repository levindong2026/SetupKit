import { describe, expect, it } from "vitest";
import {
  DiscoveryAppSchema,
  GitHubDownloadUrlSchema,
  parseDiscoverySeedYaml,
} from "./index";

describe("discovery schema (Tier C)", () => {
  it("parses valid seed YAML entries", () => {
    const seed = parseDiscoverySeedYaml(`
entries:
  - repo: localsend/localsend
    category: utilities
    note: Cross-platform local network file sharing app.
`);
    expect(seed.entries).toHaveLength(1);
    expect(seed.entries[0]?.repo).toBe("localsend/localsend");
  });

  it("rejects non-github.com download URLs", () => {
    expect(
      GitHubDownloadUrlSchema.safeParse(
        "https://github.com/localsend/localsend/releases/download/v1.0.0/app.exe",
      ).success,
    ).toBe(true);
    expect(
      GitHubDownloadUrlSchema.safeParse(
        "https://evil.example/localsend/app.exe",
      ).success,
    ).toBe(false);
    expect(
      GitHubDownloadUrlSchema.safeParse(
        "http://github.com/localsend/localsend/releases/download/v1.0.0/app.exe",
      ).success,
    ).toBe(false);
  });

  it("enforces tier C literal on DiscoveryAppSchema", () => {
    const base = {
      id: "localsend",
      tier: "C",
      repo: "localsend/localsend",
      name: "LocalSend",
      summary: "An open-source cross-platform alternative to AirDrop.",
      homepage: "https://localsend.org",
      repo_url: "https://github.com/localsend/localsend",
      category: "utilities",
      note: "Local network file transfer.",
      stars: 1000,
      licence_spdx: "Apache-2.0",
      archived: false,
      release_tag: "v1.17.0",
      release_url:
        "https://github.com/localsend/localsend/releases/tag/v1.17.0",
      last_release: "2025-01-01",
      platforms: ["windows"],
      assets: [
        {
          name: "LocalSend-1.17.0-windows-x86-64.exe",
          platform: "windows",
          arch: "x64",
          format: "exe",
          size_bytes: 123456,
          download_url:
            "https://github.com/localsend/localsend/releases/download/v1.17.0/LocalSend-1.17.0-windows-x86-64.exe",
        },
      ],
      checksum_assets: [],
      fetched_at: "2026-12-25",
    };

    expect(DiscoveryAppSchema.safeParse(base).success).toBe(true);
    expect(DiscoveryAppSchema.safeParse({ ...base, tier: "A" }).success).toBe(
      false,
    );
  });
});
