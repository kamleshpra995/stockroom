import productsData from "@/data/products.json";
import { recordUpstream429, recordUpstreamCall } from "@/lib/metrics";

export interface Product {
  id: string | number;
  name: string;
  category: string;
  price?: number;
  [key: string]: unknown;
}

export class UpstreamRateLimitError extends Error {
  readonly status = 429;

  constructor(message = "Upstream rate limit exceeded: max 5 calls per second") {
    super(message);
    this.name = "UpstreamRateLimitError";
  }
}

const MAX_CALLS_PER_SECOND = 5;
const MAX_RESULTS = 50;
const MIN_DELAY_MS = 20;
const MAX_DELAY_MS = 400;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelayMs(): number {
  return (
    Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1)) + MIN_DELAY_MS
  );
}

export async function upstreamSearch(
  q: string,
  category: string
): Promise<Product[]> {
  const callsInWindow = recordUpstreamCall();

  if (callsInWindow > MAX_CALLS_PER_SECOND) {
    recordUpstream429();
    throw new UpstreamRateLimitError();
  }

  await sleep(randomDelayMs());

  const normalizedQuery = q.trim().toLowerCase();
  const normalizedCategory = category.trim().toLowerCase();
  const matchAnyCategory =
    normalizedCategory === "" || normalizedCategory === "all";

  const allProducts = productsData as Product[];
  const results: Product[] = [];

  for (const product of allProducts) {
    const matchesQuery =
      normalizedQuery === "" ||
      product.name.toLowerCase().includes(normalizedQuery);
    const matchesCategory =
      matchAnyCategory || product.category.toLowerCase() === normalizedCategory;

    if (matchesQuery && matchesCategory) {
      results.push(product);
      if (results.length >= MAX_RESULTS) {
        break;
      }
    }
  }

  return results;
}