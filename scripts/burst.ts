const BASE_URL = "http://localhost:3000";
const TARGET_QUERY = "wireless charger";
const INTERVAL_MS = 80;

interface Product {
  id?: string | number;
  name?: string;
  category?: string;
  price?: number;
  stock?: number;
}

interface MetricsResponse {
  upstreamCalls: number;
  upstream429s: number;
  peakCallsPerSecond: number;
  cacheHits: number;
  cacheMisses: number;
}

function getPrefixes(text: string): string[] {
  const prefixes: string[] = [];
  for (let i = 1; i <= text.length; i++) {
    prefixes.push(text.slice(0, i));
  }
  return prefixes;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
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
  await fetch(`${BASE_URL}/api/metrics`, { method: "POST" });

  const prefixes = getPrefixes(TARGET_QUERY);
  const plan: Array<{ q: string; category: string }> = [
    ...prefixes.map((q) => ({ q, category: "electronics" })),
    ...prefixes.map((q) => ({ q, category: "accessories" })),
  ];

  let wrongCategoryResponses = 0;
  const inFlight: Promise<void>[] = [];

  for (let i = 0; i < plan.length; i++) {
    const { q, category } = plan[i];
    const params = new URLSearchParams({ q, category });

    const reqPromise = fetch(`${BASE_URL}/api/search?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) {
          return;
        }
        const data: unknown = await res.json();
        if (hasWrongCategory(data, category)) {
          wrongCategoryResponses += 1;
        }
      })
      .catch(() => {
        // Ignore network errors during burst counting
      });

    inFlight.push(reqPromise);

    if (i < plan.length - 1) {
      await sleep(INTERVAL_MS);
    }
  }

  await Promise.all(inFlight);

  const metricsRes = await fetch(`${BASE_URL}/api/metrics`);
  const metrics = (await metricsRes.json()) as MetricsResponse;

  console.log("requests sent:", plan.length);
  console.log("wrong-category responses:", wrongCategoryResponses);
  console.log("metrics:", {
    peakCallsPerSecond: metrics.peakCallsPerSecond,
    upstream429s: metrics.upstream429s,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});