import { describe, expect, it } from "vitest";
import { languages, styles } from "./languages";

describe("launch options", () => {
  it("includes all eleven launch languages, including Afghanistan Dari", () => {
    expect(languages).toHaveLength(11);
    expect(languages.find(x => x.code === "prs-AF")?.label).toBe("Dari (Afghanistan)");
  });
  it("exposes only the supported rewrite styles", () => {
    expect(styles.map(x => x.value)).toEqual(["neutral", "clear", "concise", "formal", "friendly"]);
  });
});