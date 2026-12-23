import { NextRequest, NextResponse } from "next/server";
import { ringMixPage } from "@/lib/ringMix";
import { withRingStone } from "@/lib/ringPrice";

export const maxDuration = 60; // the first read of the whole ring list (once an hour) takes several seconds
// One page of the mixed engagement rings list: ?seed=<number>&page=<n>. The same seed always gives the same order.
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const seed = Math.floor(Number(sp.get("seed"))) || 1, page = Math.max(1, Math.floor(Number(sp.get("page"))) || 1);
  const r = await ringMixPage(seed, page);
  if (!r) return NextResponse.json({ error: "unavailable" }, { status: 502 });
  return NextResponse.json({ ...r, products: await withRingStone(r.products, { all: true }) }, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
