/* Meta Pixel (2026-12-22). The pixel only exists when NEXT_PUBLIC_META_PIXEL_ID is set in Vercel; without it nothing loads and track() does nothing.
   Events sent from the site: PageView (every page), ViewContent (product page), AddToCart, InitiateCheckout, Lead (appointment request),
   CompleteRegistration (email sign-up). Purchase happens on Shopify's checkout and is sent from there (Shopify's Facebook & Instagram app). */
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
type Fbq = (...a: unknown[]) => void;
export const numId = (gid?: string | null) => (gid ? String(gid).split("/").pop()!.split("?")[0] : "");
/* Google Analytics 4 (2026-12-24). Same switch as the pixel: it only exists when NEXT_PUBLIC_GA4_ID is set in Vercel.
   The site sends view_item, add_to_cart, begin_checkout, generate_lead and sign_up (page views are counted by the Google tag itself);
   purchase is sent from Shopify's checkout by the Google & YouTube app. */
export const GA_ID = process.env.NEXT_PUBLIC_GA4_ID || "";
const GA_EVENT: Record<string, string> = { ViewContent: "view_item", AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", Lead: "generate_lead", CompleteRegistration: "sign_up" };
function ga(event: string, params?: Record<string, unknown>) {
  const name = GA_EVENT[event]; if (!GA_ID || !name || typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: unknown[] }; w.dataLayer = w.dataLayer || [];
  const p = params || {}, ids = Array.isArray(p.content_ids) ? (p.content_ids as unknown[]).map(String) : [];
  const out: Record<string, unknown> = { currency: p.currency || "USD" };
  if (typeof p.value === "number") out.value = p.value;
  if (ids.length) out.items = ids.map(id => ({ item_id: id, ...(p.content_name ? { item_name: p.content_name } : {}), ...(typeof p.value === "number" ? { price: p.value } : {}), quantity: 1 }));
  // the Google tag reads its queue as "arguments" objects, exactly as its own gtag() pushes them
  // eslint-disable-next-line prefer-rest-params, @typescript-eslint/no-unused-vars
  (function (..._a: unknown[]) { w.dataLayer!.push(arguments); })("event", name, out);
}
export function track(event: string, params?: Record<string, unknown>, tries = 0) {
  if (typeof window === "undefined") return;
  if (tries === 0) ga(event, params);
  if (!PIXEL_ID) return;
  const f = (window as unknown as { fbq?: Fbq }).fbq;
  if (f) f("track", event, params || {});
  else if (tries < 12) setTimeout(() => track(event, params, tries + 1), 500); // the pixel script loads after the page: wait for it
}
