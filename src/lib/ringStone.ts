import { type ProductOptions, type NestedGroup, type NestedLeaf } from "./options";
import { adminConfigured, getProductOptions } from "./shopifyAdmin";
import { getProductByHandle } from "./shopify";
import snapshot from "./ringStone.json";

/* 2026-12-20 (his decision): an engagement ring is bought whole on its own page. The client picks carat, colour and clarity,
   and the price is the setting's price plus the FULL price of the classic round solitaire studs at that carat / colour / clarity
   (the stud's own 10K price list; its gold-purity and backing rows are not used). This replaces "Choose this setting" + picking
   a stone from the stock list on white-diamond engagement rings. The studs' list is read live from that product; the snapshot
   file is only the fallback when the store's admin keys are not there (previews). */
export const RING_STONE_HANDLE = "yellow-gold-round-diamond-solitaire-stud-earrings";
export type RingStone = { options: ProductOptions; base: number };

const strip = (o: ProductOptions): ProductOptions => ({
  ...o, custom: [],
  nested: o.nested.filter(g => g.option_name === "Diamond Weight").map(g => ({
    option_name: g.option_name,
    Options: (g.Options || g.options || []).map(w => ({ ...w, optionData: (w.optionData || []).filter(x => x.option_name === "Diamond Color") })),
  })),
});

/* 2026-12-23 (his request, after beyondcarat.com): the weights offered on an engagement ring are 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9.
   The studs' price list has whole carats only, so a half carat is priced half-way between the carat below and the carat above, grade for
   grade (1.5 ct uses the 2 ct grades; the 1 ct list is in ranges, so D and E read its E-F, F and G its F-G, VVS2 its VVS-VS, VS1 and VS2 its
   VS-SI). To go back to the studs' own weights (0.5, 1, 2 ... 10), return strip(o) without ladder(). */
const LADDER = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9];
// 2026-12-23 (his request): in the studs' list 7 ct costs more than 8 ct. On rings 7 ct is priced half-way between 6 ct and 8 ct instead.
// Empty this to use the list's own 7 ct prices again.
const BETWEEN: Record<number, [number, number]> = { 7: [6, 8] };
const kids = (g?: NestedGroup) => g?.Options || g?.options || [];
const colorsOf = (w?: NestedLeaf) => kids((w?.optionData || []).find(g => g.option_name === "Diamond Color"));
const clarOf = (c?: NestedLeaf) => kids((c?.optionData || []).find(g => g.option_name === "Diamond Clarity"));
function priceAt(w: NestedLeaf | undefined, color: string, clarity: string): number | null {
  const cols = colorsOf(w); if (!cols.length) return null;
  const c = cols.find(x => x.name === color) || cols.find(x => x.name === (color === "D" || color === "E" ? "E-F" : "F-G"));
  const ks = clarOf(c);
  const k = ks.find(x => x.name === clarity) || ks.find(x => x.name === (clarity === "VVS2" ? "VVS-VS" : "VS-SI"));
  return k ? k.price || 0 : null;
}
function ladder(o: ProductOptions): ProductOptions {
  const wg = o.nested.find(g => g.option_name === "Diamond Weight"), all = kids(wg);
  const at = (n: number) => all.find(w => w.name === `${n} Carat`);
  const out: NestedLeaf[] = [];
  for (const n of LADDER) {
    const whole = at(n), between = BETWEEN[n];
    if (whole && !between) { out.push(whole); continue; }
    const lo = at(between ? between[0] : Math.floor(n)), hi = at(between ? between[1] : Math.ceil(n)); if (!lo || !hi) { if (whole) out.push(whole); continue; }
    out.push({ name: `${n} Carat`, price: 0, compare_at_price: 0, optionData: [{ option_name: "Diamond Color", Options: colorsOf(hi).map(c => ({
      name: c.name, price: 0, optionData: [{ option_name: "Diamond Clarity", Options: clarOf(c).map(k => {
        const a = priceAt(lo, c.name, k.name), mid = Math.round(((a ?? (k.price || 0)) + (k.price || 0)) / 2);
        return { name: k.name, price: mid, compare_at_price: mid * 2 };
      }) }],
    })) }] });
  }
  if (!out.length) return o;
  return { ...o, nested: [{ option_name: "Diamond Weight", Options: out }] };
}

export async function getRingStone(): Promise<RingStone> {
  try {
    if (adminConfigured) {
      const [o, p] = await Promise.all([getProductOptions(RING_STONE_HANDLE), getProductByHandle(RING_STONE_HANDLE)]);
      const base = p ? Number(p.variants[0]?.price) : 0;
      if (o && base > 0) return { options: ladder(strip(o)), base };
    }
  } catch { /* fall back to the snapshot */ }
  return { options: ladder(strip(snapshot.options as unknown as ProductOptions)), base: snapshot.base };
}
