import { unstable_cache } from "next/cache";
import { getRingStone } from "./ringStone";
import { completeSel, addonFor } from "./options";
import type { Product } from "./shopify";

/* 2026-12-23 (his yes): an engagement ring is sold with its diamond, so everywhere a ring is listed (the rings lists, Fancy Colors, search, the
   chat) its price is the finished ring: the ring's own price plus the diamond. Lists show the lowest finished price, 1 ct at Good quality, which is
   what the ring's page opens on. Before this, lists and search showed the ring without its stone ($679 in the list, $1,284 on the page).
   Set RING_FULL_PRICE to false to show the bare ring prices again. */
export const RING_FULL_PRICE = true;
export const RING_LADDER = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9];
export const RING_QUALITY: Record<string, [string, string, string]> = { good: ["Good", "F", "VS2"], better: ["Better", "E", "VS1"], best: ["Best", "D", "VVS1"] };

/** Price of the diamond on a ring, per weight and quality (the same list the ring page and the bag use). Read at most every 10 minutes. */
const table = unstable_cache(async () => {
  const g = await getRingStone(); const t: Record<string, number> = {};
  for (const [k, [, c, cl]] of Object.entries(RING_QUALITY)) for (const n of RING_LADDER)
    t[`${n}|${k}`] = g.base + addonFor(g.options, completeSel(g.options, { "Diamond Weight": `${n} Carat`, "Diamond Color": c, "Diamond Clarity": cl }));
  return t;
}, ["ring-stone-table-v1"], { revalidate: 600 });
export async function ringStonePrice(ct = 1, quality = "good"): Promise<number> {
  try { const t = await table(); return t[`${ct}|${quality}`] ?? t["1|good"] ?? 0; } catch { return 0; }
}
export const nearestCarat = (n: number) => RING_LADDER.reduce((a, b) => (Math.abs(b - n) < Math.abs(a - n) ? b : a), RING_LADDER[0]);

/** Adds the diamond to every engagement ring in a list (the card's own price and the prices of its other metals). `all`: every item is a ring.
 *  `qs`: what the card's link carries so the ring's page opens on the same weight and quality. */
export async function withRingStone<T extends Product>(list: T[], o: { all?: boolean; ct?: number; quality?: string; qs?: string } = {}): Promise<T[]> {
  if (!RING_FULL_PRICE || !list.some(p => o.all || p.ring)) return list;
  const add = await ringStonePrice(o.ct, o.quality); if (!add) return list;
  const up = (price: string | number) => String(Number(price) + add), upC = (c?: number) => (c ? c + 2 * add : c);
  return list.map(p => (o.all || p.ring) ? { ...p, ring: true, price: up(p.price), compareAt: upC(p.compareAt), ...(o.qs ? { qs: o.qs } : {}), variants: p.variants?.map(v => ({ ...v, price: up(v.price), compareAt: upC(v.compareAt) })) } : p);
}
