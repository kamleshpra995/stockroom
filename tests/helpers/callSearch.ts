import { NextRequest } from "next/server";
import { vi } from "vitest";
import { reset } from "@/lib/metrics";

export async function callSearch(q: string, category: string) {
  const { GET } = await import("@/app/api/search/route");
  const params = new URLSearchParams({ q, category });
  const res = await GET(new NextRequest(`http://localhost/api/search?${params}`));
  return { status: res.status, body: await res.json() };
}

export function resetAll() {
  reset();
  vi.resetModules();
}
