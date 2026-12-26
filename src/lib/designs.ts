import type { Product } from "./shopify";
import { RING_SHAPES } from "./ringfilters";

/** Catalogue grids show one card per design: the metal versions of a design (same NS code) collapse into one card,
 *  so neighbouring cards are different pieces, not the same ring in five colours. */
/** The metal swatches are drawn as outlined circles in the metal's own line colour; the selected one fills with it. */
export const METAL_LINE: Record<string, string> = { "White gold": "#9DA5B0", "Yellow gold": "#D4A62A", "Rose gold": "#D08B76", Platinum: "#8C95A2", Silver: "#B3B8C0" };
export const METAL_SWATCH: Record<string, string> = { "Rose gold": "#E3AE98", "Yellow gold": "#E6C56B", "White gold": "#E8E8EA", Platinum: "#DADCE2", Silver: "#D3D5DB" };
const METAL_ORDER = ["White gold", "Yellow gold", "Rose gold", "Platinum", "Silver"];
const GOLD_SHOWN = ["White gold", "Yellow gold", "Rose gold"]; // the three dots on a card; the product page offers every metal
/** Gemstone pieces carry no shape tag and one design is sold in every shape and every stone, so shape and stone are read from the title
 *  ("Round Cut Amethyst Stud Earrings in Rose gold ..."). Each stone in each shape is then its own card, instead of one card per design. */
const GEM_STONES = ["Yellow Sapphire", "Green Sapphire", "Blue Sapphire", "Pink Sapphire", "Aquamarine", "Moissanite", "Blue Topaz", "Tanzanite", "Morganite", "Amethyst", "Peridot", "Citrine", "Emerald", "Garnet", "Ruby"];
export function gemFacets(title: string, tags: string[]): { shape: string; stone: string } {
  if (!tags.includes("Gemstone")) return { shape: "", stone: "" };
  const shape = RING_SHAPES.find(sh => title.startsWith(sh + " ")) || "";
  const rest = (shape ? title.slice(shape.length + 1) : title).replace(/^Cut /, "");
  return { shape, stone: GEM_STONES.find(g => rest.startsWith(g + " ")) || "" };
}
/** A piece with no photo at all (no studio photo and no on-model photo) is not offered: its card would be an empty box. */
export const hasPhoto = (p: Product) => !!p.image || !!p.modelImage;
export function collapseDesigns(list: Product[]): Product[] {
  const out: Product[] = [], byCode = new Map<string, Product>();
  for (const p of list) {
    // rings: the same design is sold in every shape, and a shape is its own card
    const key = p.code ? `${p.code}|${p.shape || ""}|${p.stone || ""}` : p.id;
    const v = { metal: p.metal || "", handle: p.handle, title: p.title, image: p.image, modelImage: p.modelImage, price: p.price, compareAt: p.compareAt };
    const have = byCode.get(key);
    if (!have) { const card = { ...p, variants: [v, ...(p.variants || []).filter(x => x.metal !== v.metal)] }; byCode.set(key, card); out.push(card); continue; }
    for (const x of [v, ...(p.variants || [])]) if (x.metal && !have.variants!.some(y => y.metal === x.metal)) have.variants!.push(x);
  }
  for (const c of out) {
    c.variants!.sort((a, b) => METAL_ORDER.indexOf(a.metal) - METAL_ORDER.indexOf(b.metal));
    // the card opens on yellow gold when the design is made in it
    const y = c.variants!.find(v => v.metal === "Yellow gold");
    if (y) { c.handle = y.handle; c.title = y.title; c.image = y.image; c.modelImage = y.modelImage; c.price = y.price; c.compareAt = y.compareAt; c.metal = y.metal; }
  }
  return out;
}
export const shownMetals = (p: Product) => (p.variants || []).filter(v => GOLD_SHOWN.includes(v.metal));

/** "Show more" must add a full page of NEW designs. A fetch returns ~96 products, but most of them are other metals of designs already on screen
 *  and fold into their cards, so one fetch could add only 2-3 new cards. Keep fetching until enough new designs have arrived (or the list ends). */
export type ApiPage = { products?: Product[]; hasNext?: boolean; cursor?: string | null } | null;
export async function fillPage(base: Product[], start: { cursor: string | null; hasNext: boolean }, fetchPage: (after: string | null) => Promise<ApiPage>, want = 24, maxFetches = 8) {
  let items = base, cursor = start.cursor, hasNext = start.hasNext, n = 0, failed = false;
  while (hasNext && items.length - base.length < want && n < maxFetches) {
    n++;
    let j: ApiPage = null;
    try { j = await fetchPage(cursor); } catch { j = null; }
    if (!j || !j.products) { failed = true; break; }
    items = collapseDesigns(items.concat(j.products)); cursor = j.cursor ?? null; hasNext = !!j.hasNext;
  }
  return { items, cursor, hasNext, failed };
}

/** 2026-12-26: Earrings, Necklaces and Bracelets carry the One of One and Fancy colors pieces of their kind all the way down the list, not only at the top:
 *  after every two catalogue pieces comes one of them (two One of Ones, then a fancy-colour piece, and so on). `seen` holds the ids already on the page. */
export function mixOrder(ooo: Product[], fancy: Product[], seen: Set<string>): Product[] {
  const take = (l: Product[]) => l.filter(x => hasPhoto(x) && !seen.has(x.id) && (seen.add(x.id), true));
  const a = take(ooo), b = take(fancy), extra: Product[] = [];
  while (a.length || b.length) { if (a.length) extra.push(a.shift()!); if (b.length) extra.push(b.shift()!); if (a.length) extra.push(a.shift()!); }
  return extra;
}
/** Puts one piece from `pool` after every two of `main`; gives back the woven list and what is left of the pool for the next "Show more". */
export function weave(main: Product[], pool: Product[]): { out: Product[]; rest: Product[] } {
  const rest = pool.slice(), out: Product[] = [];
  main.forEach((x, i) => { out.push(x); if (i % 2 === 1 && rest.length) out.push(rest.shift()!); });
  return { out, rest };
}
