import type { CategoryPage } from "@/lib/data";
import type { Product } from "@/lib/shopify";
import { getCollectionPage, getProductsByQuery, picksFirst, shopifyConfigured } from "@/lib/shopify";
import { typePicks } from "@/lib/picks";
import { fillPage, mixOrder, weave } from "@/lib/designs";
import { CAT_FILTERED, catFiltered, catLabel, catQuery, gemQuery, MIX_FANCY, MIX_KIND, mixQueries, styleQuery, type CatSel } from "@/lib/ringfilters";
import ProductBrowser from "./ProductBrowser";

const Gem = () => <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 8h24l8 12-20 22L4 20z" /><path d="M4 20h40M12 8l12 34M36 8L24 42M18 20l6-12 6 12" /></svg>;

export default async function ProductGrid({ page, style = "", type = "", sel }: { page: CategoryPage; style?: string; type?: string; sel?: CatSel }) {
  // the shortcuts' real filters on earrings, necklaces, bracelets and bands (shape, metal, price, with or without a style)
  const cs: CatSel | null = !type && CAT_FILTERED.includes(page.slug) && catFiltered({ ...sel, style }) ? { ...sel, style } : null;
  const flt = cs ? { shape: cs.shape || "", metal: cs.metal || "", min: cs.min ? String(cs.min) : "", max: cs.max ? String(cs.max) : "" } : undefined;
  // One fetch returns ~96 products, but the metal versions of a design fold into one card, so a single fetch can open the page with only a few cards.
  // Keep fetching until a full page of designs is on screen (the same rule "Show more" uses), up to a few fetches.
  const query = type ? (o: { first: number; after: string | null }) => getProductsByQuery(gemQuery(style, type), o)
    : cs ? (o: { first: number; after: string | null }) => getProductsByQuery(catQuery(page.slug, cs), o)
    : style ? (o: { first: number; after: string | null }) => getProductsByQuery(styleQuery(page.slug, style), o)
    : (o: { first: number; after: string | null }) => getCollectionPage(page.slug, o);
  let r: { products: Product[]; hasNext: boolean; cursor: string | null } | null = null;
  let mix: { oa: string | null; fa: string | null; on: boolean; fn: boolean; pool: Product[] } | undefined;
  if (shopifyConfigured) {
    const f = await fillPage([], { cursor: null, hasNext: true }, after => query({ first: 24, after }), 24, 5);
    r = f.failed && !f.items.length ? null : { products: f.items, hasNext: f.hasNext, cursor: f.cursor };
    // 2026-12-26 (his note): Earrings, Necklaces and Bracelets also show the One of One and Fancy colors pieces of that kind. They are already in these
    // collections, but far down (the list runs best-selling first and they are new), so nobody reached them. The newest of them are now woven into the
    // top of the list: after every two catalogue pieces comes one of them, a One of One and a fancy-colour piece in turn. Take MIX[page.slug] out to stop.
    const kind = MIX_KIND[page.slug];
    if (r && kind && !style && !type && !cs) {
      const q = mixQueries(kind);
      const [ooo, fancy] = await Promise.all([
        picksFirst(MIX_FANCY ? [] : typePicks("one-of-one", kind), { first: 12, sort: "new" }, o => getProductsByQuery(q.ooo, { ...o, first: 10 })).catch(() => null), // his order first
        MIX_FANCY ? getProductsByQuery(q.fancy, { first: 5, sort: "new" }).catch(() => null) : null,
      ]);
      const w = weave(r.products, mixOrder(ooo?.products || [], fancy?.products || [], new Set(r.products.map(x => x.id))));
      mix = { oa: ooo?.cursor ?? null, fa: fancy?.cursor ?? null, on: !!ooo?.hasNext, fn: !!fancy?.hasNext, pool: w.rest };
      r = { ...r, products: w.out };
    }
  }
  if (r && (r.products.length > 0 || style || type || cs)) return <ProductBrowser key={`${style}|${type}|${flt ? Object.values(flt).join("|") : ""}`} handle={page.slug} style={style} type={type} flt={flt} label={cs ? catLabel(cs) : ""} initial={r.products} hasNext={r.hasNext} cursor={r.cursor} mix={mix} />;
  return (
    <section className="grid-wrap" aria-label="The collection">
      <div className="wrap">
        <h2>The collection</h2>
        <div className="pgrid">
          {page.items.map(it => (
            <div key={it.name} className="pcard">
              <div className="pcard-img"><Gem /></div>
              <div className="pcard-txt"><b>{it.name}</b><p>{it.meta}</p><span className="soon">Coming soon</span></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
