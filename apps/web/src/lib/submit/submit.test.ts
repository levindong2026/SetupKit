import { describe, expect, it } from "vitest";
import {
  buildSeedYamlSnippet,
  evaluateRepoVerdict,
  parseGitHubRepoInput,
} from "./checker";

describe("parseGitHubRepoInput (SSRF guard)", () => {
  it("accepts valid owner/repo and https://github.com URLs", () => {
    expect(parseGitHubRepoInput("localsend/localsend")).toEqual({
      ok: true,
      repo: "localsend/localsend",
      owner: "localsend",
      name: "localsend",
    });
    expect(parseGitHubRepoInput("https://github.com/usebruno/bruno/")).toEqual({
      ok: true,
      repo: "usebruno/bruno",
      owner: "usebruno",
      name: "bruno",
    });
    expect(parseGitHubRepoInput("https://github.com/foo/bar.git")).toEqual({
      ok: true,
      repo: "foo/bar",
      owner: "foo",
      name: "bar",
    });
  });

  it("blocks SSRF, non-github.com hosts, HTTP, IPs, credentials, and traversal", () => {
    const rejected = [
      "http://github.com/localsend/localsend",
      "https://api.github.com/repos/localsend/localsend",
      "https://github.com.evil.com/a/b",
      "https://evil.example/localsend/localsend",
      "https://127.0.0.1/a/b",
      "https://169.254.169.254/latest/meta-data",
      "https://localhost/a/b",
      "https://user:pass@github.com/a/b",
      "https://github.com:443/a/b",
      "https://github.com/a/b?foo=bar",
      "https://github.com/a/../b",
      "a/..",
      "only-one-part",
      "a/b/c",
      "",
    ];
    for (const input of rejected) {
      expect(parseGitHubRepoInput(input).ok, `should reject: ${input}`).toBe(
        false,
      );
    }
  });
});

describe("evaluateRepoVerdict", () => {
  const base = {
    repo: "example/cool-app",
    displayName: "Cool App",
    description: "A neat cross-platform FOSS desktop app.",
    archived: false,
    isFork: false,
    stars: 420,
    licenceSpdx: "MIT",
    hasRelease: true,
    releaseTag: "v1.2.3",
    lastRelease: "2026-12-01",
    platforms: ["windows" as const, "linux" as const],
    assetCount: 4,
    checksumCount: 1,
  };

  it("returns eligible with seed.yaml snippet when all required checks pass", () => {
    const res = evaluateRepoVerdict(base);
    expect(res.verdict).toBe("eligible");
    expect(res.seedSnippet).toContain("repo: example/cool-app");
    expect(res.seedSnippet).toContain("display_name: Cool App");
  });

  it("returns already-verified when matched in Tier A catalog", () => {
    const res = evaluateRepoVerdict({
      ...base,
      matchedCatalogId: "vscode",
      matchedCatalogName: "Visual Studio Code",
    });
    expect(res.verdict).toBe("already-verified");
    expect(res.seedSnippet).toBeUndefined();
  });

  it("returns already-discovered when already in Tier C discovery", () => {
    const res = evaluateRepoVerdict({
      ...base,
      matchedDiscoveryId: "vscodium",
    });
    expect(res.verdict).toBe("already-discovered");
    expect(res.seedSnippet).toBeUndefined();
  });

  it("returns not-eligible when archived, no release, or no desktop assets", () => {
    expect(evaluateRepoVerdict({ ...base, archived: true }).verdict).toBe(
      "not-eligible",
    );
    expect(evaluateRepoVerdict({ ...base, hasRelease: false }).verdict).toBe(
      "not-eligible",
    );
    expect(evaluateRepoVerdict({ ...base, assetCount: 0 }).verdict).toBe(
      "not-eligible",
    );
  });

  it("sanitizes newlines in generated seed YAML snippet", () => {
    const yaml = buildSeedYamlSnippet({
      repo: "a/b",
      displayName: "Foo\nBar",
      note: "Line one\nLine two",
    });
    expect(yaml.split("\n")).toHaveLength(4);
  });
});
