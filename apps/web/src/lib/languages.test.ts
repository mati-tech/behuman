import { describe, expect, it } from "vitest";
import { launchLanguages } from "./languages";

describe("launch language policy", () => {
  it("includes eleven distinct launch language targets", () => {
    expect(launchLanguages).toHaveLength(11);
    expect(new Set(launchLanguages.map(({ code }) => code)).size).toBe(11);
  });

  it("keeps Afghanistan Dari separate from Iranian Persian", () => {
    expect(launchLanguages.find(({ code }) => code === "prs-AF")?.label).toBe("Dari (Afghanistan)");
    const codes: string[] = launchLanguages.map(({ code }) => code);
    expect(codes).not.toContain("fa-IR");
  });
});
