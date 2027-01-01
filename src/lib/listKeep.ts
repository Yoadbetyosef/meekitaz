// 2026-12-31: a product list remembers what it has loaded ("Show more", filters) for as long as the site stays open, so coming back from a
// product page shows the same list at the same place, in place of a short or empty list that loads again (the page used to jump to its end).
// Undo: make listKeep.get always return undefined.
import type { Product } from "@/lib/shopify";
export type Kept = { items: Product[]; cursor: string | null; hasNext: boolean; seed?: number; sort?: string; mix?: unknown };
const m = new Map<string, Kept>();
export const listKeep = {
  get: (id: string) => m.get(id),
  set: (id: string, v: Kept) => { m.delete(id); m.set(id, v); while (m.size > 12) m.delete(m.keys().next().value as string); },
};
