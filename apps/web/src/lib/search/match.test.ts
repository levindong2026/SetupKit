import { describe, expect, it } from "vitest";
import { matchesWordPrefix } from "./match";

describe("matchesWordPrefix", () => {
  it("rejects matches inside a word", () => {
    expect(
      matchesWordPrefix(
        "Design tool for social graphics, presentations, and marketing visuals.",
        "arke",
      ),
    ).toBe(false);
    expect(matchesWordPrefix("design", "sign")).toBe(false);
    expect(matchesWordPrefix("Visual Studio Code", "udio")).toBe(false);
  });

  it("matches prefixes at word starts and across separators", () => {
    expect(matchesWordPrefix("Arke", "arke")).toBe(true);
    expect(matchesWordPrefix("marketing visuals", "marke")).toBe(true);
    expect(matchesWordPrefix("Visual Studio Code", "studio")).toBe(true);
    expect(matchesWordPrefix("Visual Studio Code", "studio code")).toBe(true);
    expect(matchesWordPrefix("7-Zip", "zip")).toBe(true);
    expect(matchesWordPrefix("owner/local-send", "send")).toBe(true);
  });

  it("matches camelCase and digit boundaries", () => {
    expect(matchesWordPrefix("RustDesk", "desk")).toBe(true);
    expect(matchesWordPrefix("LocalSend", "send")).toBe(true);
    expect(matchesWordPrefix("VSCode", "code")).toBe(true);
    expect(matchesWordPrefix("VSCode", "vscod")).toBe(true);
    expect(matchesWordPrefix("V2Ray", "ray")).toBe(true);
  });

  it("returns false for empty input", () => {
    expect(matchesWordPrefix("Canva", "")).toBe(false);
    expect(matchesWordPrefix("", "arke")).toBe(false);
  });
});
