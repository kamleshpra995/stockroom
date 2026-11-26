import fs from "node:fs";
import path from "node:path";

const BASE_URL = "http://localhost:3000";

interface QueryEntry {
  q: string;
  category: string;
}

interface Product {
  category?: string;
}

interface MetricsResponse {
  upstreamCalls: number;
  upstream429s: number;
  peakCallsPerSecond: number;
  cacheHits: number;
  cacheMisses: number;
}

function hasWrongCategory(payload: unknown, expectedCategory: string): boolean {
  if (!Array.isArray(payload)) {
    return false;
  }
  const normalizedExpected = expectedCategory.toLowerCase();
  return payload.some((item) => {
    if (typeof item !== "object" || item === null) return true;
    const cat = (item as Product).category;
    return typeof cat !== "string" || cat.toLowerCase() !== normalizedExpected;
  });
}

async function main() {
  const queriesPath = path.resolve(process.cwd(), "scripts/queries.json");
  const raw = fs.readFileSync(queriesPath, "utf-8");
  const entries = JSON.parse(raw) as QueryEntry[];

  await fetch(`${BASE_URL}/api/metrics`, { method: "POST" });

  let wrongCategoryResponses = 0;

  for (const entry of entries) {
    const params = new URLSearchParams({
      q: entry.q,
      category: entry.category,
    });

    const res = await fetch(`${BASE_URL}/api/search?${params.toString()}`);
    if (res.ok) {
      const data: unknown = await res.json();
      if (hasWrongCategory(data, entry.category)) {
        wrongCategoryResponses += 1;
      }
    }
  }

  const metricsRes = await fetch(`${BASE_URL}/api/metrics`);
  const metrics = (await metricsRes.json()) as MetricsResponse;

  const totalCacheLookups = metrics.cacheHits + metrics.cacheMisses;
  const hitRate =
    totalCacheLookups > 0 ? metrics.cacheHits / totalCacheLookups : 0;

  console.log("total:", entries.length);
  console.log("wrong-category responses:", wrongCategoryResponses);
  console.log("hit rate:", hitRate);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});