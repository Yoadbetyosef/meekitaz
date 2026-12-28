import { NextRequest, NextResponse } from "next/server";
import { categories } from "@/lib/data";
import { getCollectionPage, getProductsByQuery, picksFirst, shopifyConfigured } from "@/lib/shopify";
import { PICKS, typePicks } from "@/lib/picks";
import { RING_FULL_PRICE, ringStonePrice, withRingStone } from "@/lib/ringPrice";
import { CAT_FILTERED, catFiltered, catQuery, floatingQuery, gemQuery, MIX_FANCY, MIX_KIND, mixQueries, oneOfOneQuery, ringQuery, styleQuery } from "@/lib/ringfilters";


const list = (v: string | null) => (v ? v.split(",").map(x => x.trim()).filter(Boolean).slice(0, 12) : []);
const num = (v: string | null) => { const n = Number(v); return v && Number.isFinite(n) ? n : undefined; };

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const handle = sp.get("handle") || "";
  const EXTRA = ["one-of-one", "ready-to-ship", "floating"]; // collections with their own pages, newest first
  if (!shopifyConfigured || (!categories.some(c => c.slug === handle) && !EXTRA.includes(handle))) return NextResponse.json({ products: [], hasNext: false, cursor: null });
  // the next One of One and Fancy colors pieces for a category list (woven in by the browser on "Show more")
  const kind = MIX_KIND[handle];
  if (sp.get("extras") && kind) {
    const q = mixQueries(kind);
    const [ooo, fancy] = await Promise.all([
      sp.get("on") === "0" ? null : picksFirst(MIX_FANCY ? [] : typePicks("one-of-one", kind), { first: 12, after: sp.get("oa"), sort: "new" }, o => getProductsByQuery(q.ooo, { ...o, first: 10 })).catch(() => null),
      sp.get("fn") === "0" || !MIX_FANCY ? null : getProductsByQuery(q.fancy, { first: 5, after: sp.get("fa"), sort: "new" }).catch(() => null),
    ]);
    return NextResponse.json({ ooo, fancy });
  }
  const opts = { first: 24, after: sp.get("after"), sort: sp.get("sort") || (EXTRA.includes(handle) ? "new" : "best") };
  const rings = handle === "engagement-rings" || handle === "fancy-colors";
  const add = rings && RING_FULL_PRICE ? await ringStonePrice() : 0; // the price filter is on the finished ring, the catalogue on the ring alone
  const less = (n?: number) => (n === undefined ? n : Math.max(0, n - add));
  // Fancy colors with every colour and no filter, in the default order: his picks first (the whole page, or one jewelry type)
  const plainFancy = handle === "fancy-colors" && (sp.get("fancy") || "all") === "all" && opts.sort === "best" && !sp.get("shape") && !sp.get("metal") && !sp.get("look") && !sp.get("min") && !sp.get("max");
  const fancyPicks = plainFancy ? (sp.get("type") ? typePicks("fancy-colors", sp.get("type") || "") : PICKS["fancy-colors"] || []) : [];
  // earrings, necklaces, bracelets, bands: the shortcuts' real filters (style, shape, metal, price)
  const csel = { style: sp.get("style") || "", shape: sp.get("shape") || "", metal: sp.get("metal") || "", min: num(sp.get("min")), max: num(sp.get("max")) };
  const r0 = rings
    ? await picksFirst(fancyPicks, opts, o => getProductsByQuery(ringQuery({ shapes: list(sp.get("shape")), metals: list(sp.get("metal")), styles: list(sp.get("look")), min: less(num(sp.get("min"))), max: less(num(sp.get("max"))), fancy: handle === "fancy-colors" ? (sp.get("fancy") || "all") : undefined, type: handle === "fancy-colors" ? sp.get("type") || undefined : undefined }), o))
    : handle === "gemstones" && sp.get("type") ? await getProductsByQuery(gemQuery(sp.get("style") || "", sp.get("type") || ""), opts)
    : handle === "floating" ? await getProductsByQuery(floatingQuery(sp.get("style") || ""), opts)
    : EXTRA.includes(handle) && sp.get("style") ? await picksFirst(handle === "one-of-one" && opts.sort === "new" ? typePicks(handle, sp.get("style") || "") : [], opts, o => getProductsByQuery(oneOfOneQuery(handle, sp.get("style") || ""), o))
    : CAT_FILTERED.includes(handle) && catFiltered(csel) ? await getProductsByQuery(catQuery(handle, csel), opts)
    : sp.get("style") ? await getProductsByQuery(styleQuery(handle, sp.get("style") || ""), opts)
    : await getCollectionPage(handle, opts);
  if (!r0) return NextResponse.json({ error: "unavailable" }, { status: 502 });
  const r = rings ? { ...r0, products: await withRingStone(r0.products) } : r0;
  return NextResponse.json(r, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } });
}
