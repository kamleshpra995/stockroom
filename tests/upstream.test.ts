import { upstreamSearch } from "@/lib/upstream";
import { getMetrics } from "@/lib/metrics";
import queries from "@/scripts/queries.json";
import { callSearch, resetAll } from "./helpers/callSearch";
import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, describe } from "vitest";
import { useProductSearch } from "@/hooks/useProductSearch";
import { installMockFetch, restoreFetch } from "./helpers/mockFetch";


const QUERIES = ["lamp", "desk lamp", "charger", "usb cable", "yoga mat"];
const CATEGORIES = ["electronics", "accessories", "home", "office", "sports"];
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)];

beforeEach(() => installMockFetch());
afterEach(() => restoreFetch());


describe("upstreamSearch", () => {
  it("returns only home products for a home search", async () => {
    const results = await upstreamSearch("lamp", "home");

    expect(results.length).toBeGreaterThan(0);
    for (const product of results) {
      expect(product.category).toBe("home");
    }
  });
});
