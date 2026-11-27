import { describe, expect, it } from "vitest";
import { upstreamSearch } from "@/lib/upstream";

describe("upstreamSearch", () => {
  it("returns only home products for a home search", async () => {
    const results = await upstreamSearch("lamp", "home");

    expect(results.length).toBeGreaterThan(0);
    for (const product of results) {
      expect(product.category).toBe("home");
    }
  });
});
