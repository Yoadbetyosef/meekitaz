import type { CategoryPage } from "@/lib/data";
import type { Product } from "@/lib/shopify";
import { getCollectionPage, getProductsByQuery, shopifyConfigured } from "@/lib/shopify";
import { fillPage, hasPhoto } from "@/lib/designs";
import { gemQuery, oneOfOneQuery, ringQuery, styleQuery } from "@/lib/ringfilters";
import ProductBrowser from "./ProductBrowser";

const MIX: Record<string, string> = { earrings: "Earrings", necklaces: "Necklaces", bracelets: "Bracelets" };
const Gem = () => <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 8h24l8 12-20 22L4 20z" /><path d="M4 20h40M12 8l12 34M36 8L24 42M18 20l6-12 6 12" /></svg>;

export default async function ProductGrid({ page, style = "", type = "" }: { page: CategoryPage; style?: string; type?: string }) {
  // One fetch returns ~96 products, but the metal versions of a design fold into one card, so a single fetch can open the page with only a few cards.
  // Keep fetching until a full page of designs is on screen (the same rule "Show more" uses), up to a few fetches.
  const query = type ? (o: { first: number; after: string | null }) => getProductsByQuery(gemQuery(style, type), o)
    : style ? (o: { first: number; after: string | null }) => getProductsByQuery(styleQuery(page.slug, style), o)
    : (o: { first: number; after: string | null }) => getCollectionPage(page.slug, o);
  let r: { products: Product[]; hasNext: boolean; cursor: string | null } | null = null;
  if (shopifyConfigured) {
    const f = await fillPage([], { cursor: null, hasNext: true }, after => query({ first: 24, after }), 24, 5);
    r = f.failed && !f.items.length ? null : { products: f.items, hasNext: f.hasNext, cursor: f.cursor };
    // 2026-12-26 (his note): Earrings, Necklaces and Bracelets also show the One of One and Fancy colors pieces of that kind. They are already in these
    // collections, but far down (the list runs best-selling first and they are new), so nobody reached them. The newest of them are now woven into the
    // top of the list: after every two catalogue pieces comes one of them, a One of One and a fancy-colour piece in turn. Take MIX[page.slug] out to stop.
    const kind = MIX[page.slug];
    if (r && kind && !style && !type) {
      const [ooo, fancy] = await Promise.all([
        getProductsByQuery(`${oneOfOneQuery("one-of-one", kind)} AND -tag:'Fancy'`, { first: 24, sort: "new" }).catch(() => null),
        getProductsByQuery(ringQuery({ shapes: [], metals: [], styles: [], fancy: "all", type: kind }), { first: 16, sort: "new" }).catch(() => null),
      ]);
      const seen = new Set(r.products.map(x => x.id));
      const take = (l: Product[] | undefined) => (l || []).filter(x => hasPhoto(x) && !seen.has(x.id) && (seen.add(x.id), true));
      const a = take(ooo?.products), b = take(fancy?.products), extra: Product[] = [];
      while (a.length || b.length) { if (a.length) extra.push(a.shift()!); if (b.length) extra.push(b.shift()!); if (a.length) extra.push(a.shift()!); }
      const mixed: Product[] = [];
      r.products.forEach((x, i) => { mixed.push(x); if (i % 2 === 1 && extra.length) mixed.push(extra.shift()!); });
      r = { ...r, products: mixed };
    }
  }
  if (r && (r.products.length > 0 || style || type)) return <ProductBrowser key={`${style}|${type}`} handle={page.slug} style={style} type={type} initial={r.products} hasNext={r.hasNext} cursor={r.cursor} />;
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
