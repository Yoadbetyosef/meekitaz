import { notFound, permanentRedirect } from "next/navigation";
import { getProductByHandle, getSiblings, getRelated, getRingFamily, designCode, shopifyConfigured, findByOldHandle, getDesignShapes } from "@/lib/shopify";
import { categories } from "@/lib/data";
import { brandify, isBlocked } from "@/lib/text";
import { fancyColorOf, FANCY_COLORS } from "@/lib/fancy";
import { fancySwatches, vdbConfigured } from "@/lib/vdb";
import { adminConfigured, getProductOptions } from "@/lib/shopifyAdmin";
import { getRingStone } from "@/lib/ringStone";
import { LOOSE_STONES_ON } from "@/lib/siteMode";
import BrandEnd from "@/components/BrandEnd";
import { healOptions } from "@/lib/nsHeal";
import ProductView from "@/components/ProductView";
import { SITE, canonicalHandle, metaDesc } from "@/lib/seo";
import { copyFor } from "@/lib/seoCopy";

export const revalidate = 300;

async function load(handle: string) {
  if (!shopifyConfigured) return null;
  const p = await getProductByHandle(decodeURIComponent(handle));
  return p && !isBlocked(p.tags) ? p : null;
}
export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }) {
  const p = await load((await params).handle);
  if (!p) return { title: "CARAT REIGN" };
  const c = copyFor(p);
  const desc = metaDesc(c ? c.desc : brandify(p.seoDescription || p.description));
  return { title: `${c ? c.title : brandify(p.seoTitle || p.title)} — CARAT REIGN`, description: desc, alternates: { canonical: `${SITE}/products/${canonicalHandle(p.handle)}` }, openGraph: { title: c ? c.title : brandify(p.title), description: desc, images: p.images[0] ? [p.images[0].url] : [] } };
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const handle = decodeURIComponent((await params).handle);
  const p0 = await load(handle);
  if (!p0) {
    const now = shopifyConfigured ? await findByOldHandle(handle) : null; // a link from before handles were renamed to titles
    if (now) permanentRedirect(`/products/${now}`);
    notFound();
  }
  let p = p0;
  const code = designCode(p.tags), isRing = p.tags.includes("Engagement Ring");
  const myColor = fancyColorOf(p.title);
  let options = !isRing && adminConfigured ? await getProductOptions(p.handle) : null; // weight / colour / clarity / purity tree for pieces that have one
  if (!options && !isRing && adminConfigured) options = await healOptions(p); // never copied from the supplier page yet: copy it now, once
  const pieceShapesP = isRing ? null : getDesignShapes(code, p.handle, p.title).catch(() => ({ now: "", items: [] })); // the same piece in other stone shapes
  const [siblings, related, family, ...others] = await Promise.all([
    isRing ? Promise.resolve([]) : getSiblings(code, p.handle, p.title), getRelated(p.productType, p.handle), isRing ? getRingFamily(code, myColor) : Promise.resolve([]),
    ...(isRing ? ["", ...FANCY_COLORS].filter(c => c !== myColor).map(c => getRingFamily(code, c)) : []),
  ]);
  // the same design with a different stone colour, for the colour picker (white and the fancy colours that exist for this design)
  const palette = isRing ? ["", ...FANCY_COLORS].filter(c => c !== myColor).map((c, i) => ({ color: c, items: (others[i] || []).map(v => ({ handle: v.handle, shape: v.shape, metal: v.metal })) })).filter(x => x.items.length) : [];
  const shapes = categories.find(c => c.slug === "engagement-rings")?.styles ?? [];
  const ps = pieceShapesP ? await pieceShapesP : null;
  const pieceShapes = ps && ps.items.length > 1 ? { now: ps.now, items: ps.items.map(x => ({ ...x, img: shapes.find(s => s.label === x.shape)?.img || "" })) } : undefined; // a shape with no stone picture (Trillion, a mix of shapes) is offered by name
  // Shopify's search index can lag behind a handle rename, so this page is matched into its family by product id and always listed under its current handle.
  const fam = family.map(v => (v.id === p.id ? { ...v, handle: p.handle } : v));
  const ring = isRing && fam.some(v => v.id === p.id) && fam.length > 1 ? { family: fam.map(v => ({ ...v, title: brandify(v.title) })), shapes, ns: code, color: myColor, palette, swatches: palette.length && vdbConfigured ? await fancySwatches() : {} } : undefined;
  // engagement rings: carat and quality on the page, priced from the classic studs' list. 2026-12-23 (his request): the fancy-colour rings too, at the
  // same prices (before: `ring && !myColor`, and a fancy ring went on to choose a stone from the stock list).
  const gem = ring && (!myColor || !LOOSE_STONES_ON) ? await getRingStone() : null;
  // the on-model photo is made once per design (in yellow gold): every metal of the design shows it
  if (!p.modelImage) { const m = siblings.find(x => x.modelImage)?.modelImage; if (m) p = { ...p, modelImage: m }; }
  const v = p.variants[0];
  const c = copyFor(p);
  const ld = {
    "@context": "https://schema.org", "@type": "Product", name: brandify(p.title), image: p.images.map(i => i.url), description: c ? c.desc : brandify(p.description).slice(0, 500),
    brand: { "@type": "Brand", name: "Carat Reign" },
    offers: { "@type": "Offer", priceCurrency: p.currency, price: v?.price, availability: p.variants.some(x => x.available) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProductView
        product={{ ...p, title: brandify(p.title), descriptionHtml: c ? `<p>${c.desc}</p>` : brandify(p.descriptionHtml), description: c ? c.desc : brandify(p.description) }}
        siblings={siblings.map(s => ({ ...s, title: brandify(s.title) }))}
        related={related.map(r => ({ ...r, title: brandify(r.title) }))}
        ring={ring}
        options={options} gem={gem} pieceShapes={pieceShapes}
      />
      <BrandEnd />
    </>
  );
}
