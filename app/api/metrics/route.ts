import { NextResponse } from "next/server";
import { getMetrics, reset } from "@/lib/metrics";

export async function GET() {
  return NextResponse.json(getMetrics(), { status: 200 });
}

export async function POST() {
  reset();
  return NextResponse.json(getMetrics(), { status: 200 });
}