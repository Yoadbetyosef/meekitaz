import { unstable_cache } from "next/cache";
import { getAllByQuery, getByHandles, type Product } from "./shopify";
import { PICKS } from "./picks";
import { RING_CLEAN_ONLY } from "./ringfilters";

/* The mixed engagement rings list (2026-12-23, his request): every design appears once, in a different order on each visit, and each card
   opens on a different stone shape; the card still offers every shape of its design. How: the list of every ring in yellow gold (one per
   design and shape, about 1,650) is read from Shopify once an hour and kept; each visit gets a seed, the designs are shuffled by it and one
   shape is drawn per design. Filters and the other sort orders do not use this (they ask Shopify as before).
   To switch it off, set RING_MIX to false: the list goes back to one round card per design (RING_LIST_SHAPE in ringfilters.ts). */
export const RING_MIX = true;
type Row = [code: string, shape: string, handle: string, title: string, image: string, model: string, price: string, compareAt: number];
const load = unstable_cache(async (): Promise<Row[] | null> => {
  const all = await getAllByQuery(`tag:'Engagement Ring' AND title:'Yellow gold' AND -title:Fancy${RING_CLEAN_ONLY ? " AND tag:photos-clean" : ""}`);
  if (!all || all.length < 50) return null;
  return all.filter(p => p.code && p.shape && p.image).map(p => [p.code!, p.shape!, p.handle, p.title, p.image!.url, p.modelImage || "", p.price, p.compareAt || 0]);
}, ["ring-mix-v2"], { revalidate: 3600 });

const loadPicked = unstable_cache(async (handles: string[]): Promise<Row[]> => {
  const ps = await getByHandles(handles);
  return ps.filter(p => p.image).map(p => [p.code || p.handle, p.shape || "", p.handle, p.title, p.image!.url, p.modelImage || "", p.price, p.compareAt || 0]);
}, ["ring-picked-v1"], { revalidate: 3600 });

function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const newSeed = () => Math.floor(Math.random() * 2147483647) + 1;

export async function ringMixPage(seed: number, page: number, size = 24): Promise<{ products: Product[]; hasNext: boolean; cursor: string | null } | null> {
  let rows: Row[] | null = null;
  try { rows = await load(); } catch { rows = null; }
  if (!rows) return null;
  const by = new Map<string, Row[]>();
  for (const r of rows) { const g = by.get(r[0]); if (g) g.push(r); else by.set(r[0], [r]); }
  const rand = rng(seed), designs = [...by.values()];
  for (let i = designs.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [designs[i], designs[j]] = [designs[j], designs[i]]; }
  // 2026-12-26: his picks (src/lib/picks.ts) open the list, in his order and in the shape he picked; the shuffled designs follow, without the picked ones.
  const want = PICKS["engagement-rings"] || [], byHandle = new Map(rows.map(r => [r[2], r] as const));
  const missing = want.filter(h => !byHandle.has(h)); // picked rings that are not in the yellow-gold list (other metals, fancy colours)
  if (missing.length) { try { for (const r of await loadPicked(missing)) byHandle.set(r[2], r); } catch { /* the list still opens with the picks it has */ } }
  const lead = want.map(h => byHandle.get(h)).filter((r): r is Row => !!r), leadCodes = new Set(lead.map(r => r[0]));
  const picks = [...lead, ...designs.filter(g => !leadCodes.has(g[0][0])).map(g => g[Math.floor(rand() * g.length)])];
  const from = (Math.max(1, page) - 1) * size, part = picks.slice(from, from + size);
  const products: Product[] = part.map(r => {
    const metal = (r[3].match(/^(White gold|Rose gold|Silver)/) || [])[1] || (/platinum/i.test(r[3]) ? "Platinum" : "Yellow gold");
    const v = { metal, handle: r[2], title: r[3], image: { url: r[4], alt: r[3] }, modelImage: r[5] || undefined, price: r[6], compareAt: r[7] || undefined };
    return { id: r[2], currency: "USD", code: r[0], shape: r[1], stone: "", ...v, variants: [v] } as Product;
  });
  const hasNext = from + size < picks.length;
  return { products, hasNext, cursor: hasNext ? String(page + 1) : null };
}
