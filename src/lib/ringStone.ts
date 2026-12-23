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
/* 2026-12-23, later (his request: "the same ratio, everything the same as theirs"): the grades offered are the ones beyondcarat.com offers,
   colour D / E / F and clarity VVS1 / VVS2 / VS1 / VS2, at every weight. VVS2, VS1 and VS2 are priced from the studs' list as before.
   The list has no VVS1, so VVS1 = our VVS2 price times how much dearer VVS1 is than VVS2 on beyondcarat.com at that weight and colour
   (VVS1_OVER_VVS2 below, read from their ring page on 2026-12-23; columns D, E, F). The version before this (colours D to G, no VVS1,
   ranges at 1 ct) is commit affed6b. */
const COLORS = ["D", "E", "F"] as const, CLARS = ["VVS1", "VVS2", "VS1", "VS2"] as const;
const VVS1_OVER_VVS2: Record<number, [number, number, number]> = {
  1: [1.123, 1.14, 1.146], 1.5: [1.419, 1.377, 1.348], 2: [1.653, 1.358, 1.386], 2.5: [1.707, 1.484, 1.452], 3: [1.928, 1.61, 1.435], 3.5: [1.9, 1.588, 1.421],
  4: [2.854, 2.016, 2.017], 5: [2.571, 1.991, 2.023], 6: [3.943, 2.253, 1.952], 7: [3.959, 2.291, 2.107], 8: [2.489, 2.199, 2.223], 9: [2.493, 3.168, 2.698],
};
function ladder(o: ProductOptions): ProductOptions {
  const wg = o.nested.find(g => g.option_name === "Diamond Weight"), all = kids(wg);
  const at = (n: number) => all.find(w => w.name === `${n} Carat`);
  const listed = (n: number, color: string, clarity: string): number | null => {
    const whole = at(n), between = BETWEEN[n];
    if (whole && !between) return priceAt(whole, color, clarity);
    const a = priceAt(at(between ? between[0] : Math.floor(n)), color, clarity), b = priceAt(at(between ? between[1] : Math.ceil(n)), color, clarity);
    return a == null || b == null ? null : Math.round((a + b) / 2);
  };
  // VVS1 per colour and weight. Their ratios jump from weight to weight, so two rules keep our list in order: a heavier stone is never cheaper
  // than a lighter one of the same grade, and a weight priced "between" (7 ct) sits half-way between its neighbours here too.
  const vvs1: Record<string, Record<number, number>> = {};
  COLORS.forEach((c, ci) => {
    const m: Record<number, number> = {}; let top = 0;
    for (const n of LADDER) { if (BETWEEN[n]) continue; const b = listed(n, c, "VVS2"); if (b == null) continue; top = Math.max(top, Math.round(b * (VVS1_OVER_VVS2[n]?.[ci] ?? 1))); m[n] = top; }
    for (const n of LADDER) { const bt = BETWEEN[n]; if (bt && m[bt[0]] != null && m[bt[1]] != null) m[n] = Math.round((m[bt[0]] + m[bt[1]]) / 2); }
    vvs1[c] = m;
  });
  for (const n of LADDER) { // a better colour is never cheaper than the one below it
    if (vvs1.E[n] != null && vvs1.F[n] != null) vvs1.E[n] = Math.max(vvs1.E[n], vvs1.F[n]);
    if (vvs1.D[n] != null && vvs1.E[n] != null) vvs1.D[n] = Math.max(vvs1.D[n], vvs1.E[n]);
  }
  const out: NestedLeaf[] = [];
  for (const n of LADDER) {
    const colors: NestedLeaf[] = [];
    COLORS.forEach(c => {
      const ks: NestedLeaf[] = [];
      for (const k of CLARS) {
        const base = k === "VVS1" ? vvs1[c][n] : listed(n, c, k); if (base == null) continue;
        const price = base;
        ks.push({ name: k, price, compare_at_price: price * 2 });
      }
      if (ks.length) colors.push({ name: c, price: 0, optionData: [{ option_name: "Diamond Clarity", Options: ks }] });
    });
    if (colors.length) out.push({ name: `${n} Carat`, price: 0, compare_at_price: 0, optionData: [{ option_name: "Diamond Color", Options: colors }] });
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
