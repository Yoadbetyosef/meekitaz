import { NextRequest, NextResponse } from "next/server";
import { getReelByHandles, shopifyConfigured } from "@/lib/shopify";
import { RING_FULL_PRICE, ringStonePrice } from "@/lib/ringPrice";
import { NAV_PICKS } from "@/lib/navPicks";

/** The chosen photos and pieces of one top bar sheet (src/lib/navPicks.ts), read from the catalogue: { slots: {label: photo}, pieces: [...] }. */
export async function GET(req: NextRequest) {
  const c = req.nextUrl.searchParams.get("c") || "";
  const pick = NAV_PICKS[c];
  if (!pick || !shopifyConfigured) return NextResponse.json({ slots: {}, pieces: [] });
  const slotHandles = Object.values(pick.slots || {});
  const [a, b, add] = await Promise.all([
    getReelByHandles(pick.pieces).catch(() => []),
    slotHandles.length ? getReelByHandles(slotHandles).catch(() => []) : Promise.resolve([]),
    pick.rings && RING_FULL_PRICE ? ringStonePrice().catch(() => 0) : Promise.resolve(0),
  ]);
  const isRing = (h: string) => pick.rings === true || (Array.isArray(pick.rings) && pick.rings.includes(h));
  // getReelByHandles follows renamed handles and keeps the order asked for; a piece that left the catalogue is simply missing
  const pieces = a.filter(p => p.image).map((p, k) => { const ring = isRing(pick.pieces[k]) || isRing(p.handle); return { handle: p.handle, title: p.title, price: p.price + (ring ? add : 0), image: p.image, ring }; });
  const slots: Record<string, string> = {};
  Object.keys(pick.slots || {}).forEach((label, k) => { const img = b[k]?.image; if (img) slots[label] = img; });
  return NextResponse.json({ slots, pieces }, { headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } });
}
