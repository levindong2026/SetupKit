import { describe, expect, it } from "vitest";

describe("scaffold", () => {
  it("runs vitest in strict TypeScript workspace", () => {
    const platforms = ["windows", "macos", "linux"] as const;
    expect(platforms).toHaveLength(3);
  });
});
