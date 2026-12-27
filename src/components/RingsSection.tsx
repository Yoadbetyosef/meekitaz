import { getProductsByQuery, picksFirst, shopifyConfigured } from "@/lib/shopify";
import { PICKS } from "@/lib/picks";
import { ringQuery, FANCY_TYPES, RING_LIST_SHAPE } from "@/lib/ringfilters";
import RingsBrowser from "./RingsBrowser";
import { RING_MIX, newSeed, ringMixPage } from "@/lib/ringMix";
import { withRingStone } from "@/lib/ringPrice";
import { fancySwatches, vdbConfigured } from "@/lib/vdb";

/** The ring settings grid. With `fancy`, only the fancy-colour settings (one colour, or "all"), used on the Fancy Colors page. */
let typesCache: { at: number; labels: string[] } | null = null;
/** The jewelry types that really have fancy-colour pieces in the catalogue (one tiny query per type, remembered for 10 minutes). */
async function fancyTypes(): Promise<string[]> {
  if (typesCache && Date.now() - typesCache.at < 600_000) return typesCache.labels;
  const hits = await Promise.all(FANCY_TYPES.map(async t => { try { const r = await getProductsByQuery(ringQuery({ shapes: [], metals: [], styles: [], fancy: "all", type: t.label }), { first: 1 }); return r && r.products.length ? t.label : ""; } catch { return ""; } }));
  const labels = hits.filter(Boolean);
  if (labels.length) typesCache = { at: Date.now(), labels };
  return labels;
}

export default async function RingsSection({ fancy }: { fancy?: string } = {}) {
  const seed = !fancy && RING_MIX ? newSeed() : 0;
  const mixed = seed && shopifyConfigured ? await ringMixPage(seed, 1) : null;
  if (mixed) return <RingsBrowser initial={await withRingStone(mixed.products, { all: true })} hasNext={mixed.hasNext} cursor={mixed.cursor} handle="engagement-rings" swatches={{}} types={[]} seed={seed} />;
  // 2026-12-26: on Fancy colors (every colour, no filter) his picks open the list (src/lib/picks.ts)
  const r = shopifyConfigured ? await picksFirst(fancy === "all" ? PICKS["fancy-colors"] || [] : [], { first: 24 }, o => getProductsByQuery(ringQuery({ shapes: !fancy && RING_LIST_SHAPE ? [RING_LIST_SHAPE] : [], metals: [], styles: [], fancy }), o)) : null;
  const types = fancy && shopifyConfigured ? await fancyTypes() : [];
  const swatches = fancy && vdbConfigured ? await fancySwatches() : {};
  return <RingsBrowser initial={await withRingStone(r?.products ?? [])} hasNext={r?.hasNext ?? false} cursor={r?.cursor ?? null} handle={fancy ? "fancy-colors" : "engagement-rings"} fancy={fancy} swatches={swatches} types={types} />;
}
