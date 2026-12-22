/* Meta Pixel (2026-12-22). The pixel only exists when NEXT_PUBLIC_META_PIXEL_ID is set in Vercel; without it nothing loads and track() does nothing.
   Events sent from the site: PageView (every page), ViewContent (product page), AddToCart, InitiateCheckout, Lead (appointment request),
   CompleteRegistration (email sign-up). Purchase happens on Shopify's checkout and is sent from there (Shopify's Facebook & Instagram app). */
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
type Fbq = (...a: unknown[]) => void;
export const numId = (gid?: string | null) => (gid ? String(gid).split("/").pop()!.split("?")[0] : "");
export function track(event: string, params?: Record<string, unknown>, tries = 0) {
  if (!PIXEL_ID || typeof window === "undefined") return;
  const f = (window as unknown as { fbq?: Fbq }).fbq;
  if (f) f("track", event, params || {});
  else if (tries < 12) setTimeout(() => track(event, params, tries + 1), 500); // the pixel script loads after the page: wait for it
}
