import { NextRequest, NextResponse } from "next/server";
import {
  recordCacheHit,
  recordCacheMiss,
} from "@/lib/metrics";
import { upstreamSearch, type Product } from "@/lib/upstream";

const searchCache = new Map<string, Product[]>();

function getErrorStatus(err: unknown): number {
  if (
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    typeof (err as { status?: unknown }).status === "number"
  ) {
    return (err as { status: number }).status;
  }
  return 500;
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "Internal server error";
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "all";

  if (searchCache.has(q)) {
    recordCacheHit();
    return NextResponse.json(searchCache.get(q), { status: 200 });
  }

  recordCacheMiss();

  try {
    const results = await upstreamSearch(q, category);
    searchCache.set(q, results);
    return NextResponse.json(results, { status: 200 });
  } catch (err) {
    const status = getErrorStatus(err);
    const error = getErrorMessage(err);
    return NextResponse.json({ error }, { status });
  }
}