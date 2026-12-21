import { type ProductOptions } from "./options";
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

export async function getRingStone(): Promise<RingStone> {
  try {
    if (adminConfigured) {
      const [o, p] = await Promise.all([getProductOptions(RING_STONE_HANDLE), getProductByHandle(RING_STONE_HANDLE)]);
      const base = p ? Number(p.variants[0]?.price) : 0;
      if (o && base > 0) return { options: strip(o), base };
    }
  } catch { /* fall back to the snapshot */ }
  return { options: strip(snapshot.options as unknown as ProductOptions), base: snapshot.base };
}
