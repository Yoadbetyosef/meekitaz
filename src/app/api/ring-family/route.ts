import { NextRequest, NextResponse } from "next/server";
import { getProductByHandle, getRingFamily, getPieceShapeFamily, ringMetalOf } from "@/lib/shopify";
import { RING_CLEAN_ONLY } from "@/lib/ringfilters";
import { RING_FULL_PRICE, ringStonePrice } from "@/lib/ringPrice";

// For the product cards (2026-12-20). An engagement ring: its design in every shape and metal (the shape stones that come up on the photo).
// Any other piece: the pictures of the card's own products (one per metal), for the angles shown when sliding across the photo.
const HAND = /NS-\d+-\d+-\d+-1\.(jpe?g|png|webp)/i; // file -1 of a ring is the supplier's own hand photo: ours comes last instead
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const code = sp.get("code") || "";
  const color = ["Yellow", "Pink", "Blue", "Green"].includes(sp.get("color") || "") ? (sp.get("color") as string) : "";
  const handles = (sp.get("handles") || "").split(",").filter(h => /^[a-z0-9-]{1,255}$/.test(h)).slice(0, 6);
  const cache = { headers: { "Cache-Control": "s-maxage=600, stale-while-revalidate=3600" } };
  try {
    const famAll = /^NS-\d+$/.test(code) ? await getRingFamily(code, color) : [];
    const fam = RING_CLEAN_ONLY && !color ? famAll.filter(v => v.clean) : famAll; // rings whose photos still carry the supplier's engraving are not offered on cards
    const add = fam.length && RING_FULL_PRICE ? await ringStonePrice() : 0; // the card shows the finished ring (with its 1 ct diamond), like the list it sits in
    if (fam.length) return NextResponse.json({ items: fam.map(v => ({ handle: v.handle, title: v.title, shape: v.shape, metal: v.metal, price: v.price + add, compareAt: v.compareAt ? v.compareAt + 2 * add : v.compareAt, images: v.images.filter(u => !HAND.test(u)).slice(0, 3), modelImage: v.modelImage })) }, cache);
    const ps = await Promise.all(handles.map(h => getProductByHandle(h).catch(() => null)));
    // 2026-12-23 (his request): earrings, necklaces, bracelets and bands made in other stone shapes show the shape stones on the card too, like the rings
    const shapesFam = ps[0] ? await getPieceShapeFamily(code, handles[0], ps[0].title).catch(() => []) : [];
    if (new Set(shapesFam.map(v => v.shape)).size > 1) {
      const own = new Map(ps.flatMap((p, i) => p ? [[handles[i], p] as const] : []));
      return NextResponse.json({ items: shapesFam.map(v => { const p = own.get(v.handle); // the card's own products keep their full set of pictures
        return { ...v, images: (p ? p.images.map(x => x.url).filter(u => u !== p.modelImage) : v.images).filter(u => u !== v.modelImage && !HAND.test(u)).slice(0, p ? 4 : 3), modelImage: p?.modelImage || v.modelImage }; }) }, cache);
    }
    const items = ps.flatMap((p, i) => p ? [{ handle: handles[i], title: p.title, shape: "", metal: ringMetalOf(p.title), price: p.variants[0]?.price ?? 0, compareAt: p.variants[0]?.compareAt ?? 0, images: p.images.map(x => x.url).filter(u => u !== p.modelImage && !HAND.test(u)).slice(0, 4), modelImage: p.modelImage }] : []);
    return NextResponse.json({ items }, cache);
  } catch { return NextResponse.json({ items: [] }); }
}
