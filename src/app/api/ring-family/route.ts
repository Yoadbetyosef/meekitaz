import { NextRequest, NextResponse } from "next/server";
import { getRingFamily } from "@/lib/shopify";

// One ring design in every shape and metal, for the cards of the engagement rings list (the shape stones that come up on the photo).
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code") || "";
  if (!/^NS-\d+$/.test(code)) return NextResponse.json({ items: [] });
  try {
    const fam = await getRingFamily(code);
    const items = fam.map(v => ({ handle: v.handle, title: v.title, shape: v.shape, metal: v.metal, price: v.price, compareAt: v.compareAt, images: v.images.filter(u => !/NS-\d+-\d+-\d+-1\.(jpe?g|png|webp)/i.test(u)).slice(0, 3) /* file -1 is the supplier's own hand photo: ours comes last instead */, modelImage: v.modelImage }));
    return NextResponse.json({ items }, { headers: { "Cache-Control": "s-maxage=600, stale-while-revalidate=3600" } });
  } catch { return NextResponse.json({ items: [] }); }
}
