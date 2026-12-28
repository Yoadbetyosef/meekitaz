import { arrivalLabel } from "@/lib/arrival";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { addCartLines, addToCart, createCart, createCartWithLines, getCart, removeCartLine, removeCartLines, setCartDiscountCodes, shopifyConfigured, updateCartLine, updateLineAttributes, type Cart } from "@/lib/shopify";
import { getDiamond, vdbConfigured } from "@/lib/vdb";
import { adminConfigured, ensureConfiguredVariant, ensureKaratVariant, ensureStoneVariant, getProductOptions } from "@/lib/shopifyAdmin";
import { addonFor, completeSel, selLabel } from "@/lib/options";
import { getRingStone } from "@/lib/ringStone";

// 2026-12-27: quarter sizes too (US 3–13). Before, only whole and half sizes were accepted here, so a quarter size picked in the bag was dropped without a word.
const SIZES = new Set(Array.from({ length: 41 }, (_, i) => String(3 + i * 0.25)));

const COOKIE = "meekitaz_cart";
const FREE_STUDS_VARIANT = "gid://shopify/ProductVariant/67828260569325";
const FREE_STUDS_CODE = "FREESTUDS";
/* 2026-12-25, the gift: free 1 ct studs (white-gold-round-diamond-solitaire-stud-earrings) when the pieces in the bag come to $1,500 or more.
   Shopify's automatic discount "Free 1 ct diamond studs over $1,500" makes them $0; here they are put into the bag (or taken out when the bag
   drops under the line). If Shopify does not make them free, they come straight out again, so nobody is ever charged for the gift.
   To switch off: make syncGift return its cart untouched. */
const GIFT_VARIANT = "gid://shopify/ProductVariant/67828260602093";
const GIFT_MIN = 1500;
const isGift = (l: Cart["lines"][number]) => l.attributes.some(a => a.key === "Gift");
async function syncGift(cart: Cart): Promise<Cart> {
  try {
    const gift = cart.lines.find(isGift);
    const sum = cart.lines.filter(l => !isGift(l) && !l.handle.startsWith("care-package") && l.handle !== "express-shipping-3-5-days").reduce((t, l) => t + l.price * l.quantity, 0);
    if (sum >= GIFT_MIN && !gift) {
      const added = await addCartLines(cart.id, [{ merchandiseId: GIFT_VARIANT, quantity: 1, attributes: [{ key: "Gift", value: "Free with your order" }] }]);
      if (!added) return cart;
      const g = added.lines.find(isGift);
      if (g && g.paid > 0.004) { console.error("[gift] not free at Shopify, taken out", g.paid); return (await removeCartLine(added.id, g.id)) ?? cart; }
      return added;
    }
    if (gift && (sum < GIFT_MIN || gift.quantity !== 1)) {
      if (sum < GIFT_MIN) return (await removeCartLine(cart.id, gift.id)) ?? cart;
      return (await updateCartLine(cart.id, gift.id, 1)) ?? cart;
    }
  } catch (e) { console.error("[gift]", e instanceof Error ? e.message : e); }
  return cart;
}
// Care packages (one item each): 3-Year $250, Lifetime $390 — hidden Shopify products, line attribute "Covers" names the piece
const CARE: Record<string, string> = { "3y": "gid://shopify/ProductVariant/67951860285677", life: "gid://shopify/ProductVariant/67951860318445", life425: "gid://shopify/ProductVariant/67957023539437" };
// Carat Reign Daily preview only: express delivery (3–5 days), one line per bag
const EXPRESS = "gid://shopify/ProductVariant/67957023506669";
const opts = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 };

export async function GET() {
  if (!shopifyConfigured) return NextResponse.json({ cart: null, configured: false });
  const id = (await cookies()).get(COOKIE)?.value;
  const cart = id ? await getCart(id) : null; // expired/checked-out carts come back null
  return NextResponse.json({ cart, configured: true });
}

export async function POST(req: Request) {
  if (!shopifyConfigured) return NextResponse.json({ error: "Shopify is not configured" }, { status: 503 });
  const jar = await cookies();
  const body = await req.json().catch(() => ({}));
  const id = jar.get(COOKIE)?.value;
  let cart: Cart | null = null;

  if (body.action === "add" && typeof body.variantId === "string") {
    const qty = Math.max(1, Math.min(10, +body.quantity || 1));
    let variantId: string = body.variantId;
    if (body.karat === "14K" || body.karat === "18K") { // the 14K and 18K versions of a design are created in Shopify the first time they are bought
      if (!adminConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
      try { variantId = await ensureKaratVariant(variantId, body.karat); } catch (e) { console.error("[karat]", e instanceof Error ? e.message : e); return NextResponse.json({ error: "failed" }, { status: 502 }); }
    }
    cart = id ? await addToCart(id, variantId, qty) : null;
    if (!cart) cart = await createCart(variantId, qty); // no cart yet, or the old one expired
  } else if (body.action === "configure" && typeof body.variantId === "string" && typeof body.handle === "string" && body.sel && typeof body.sel === "object") {
    // a piece with options (weight, colour, clarity, purity, extras): the price is recomputed here from the stored tree, never trusted from the browser
    if (!adminConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    try {
      const o = await getProductOptions(body.handle);
      if (!o) return NextResponse.json({ error: "no_options" }, { status: 400 });
      const sel = completeSel(o, body.sel as Record<string, string>), addon = addonFor(o, sel), label = selLabel(sel);
      const variantId = await ensureConfiguredVariant(body.variantId, addon, label);
      const attributes = Object.entries(sel).map(([key, value]) => ({ key, value }));
      cart = id ? await addCartLines(id, [{ merchandiseId: variantId, quantity: 1, attributes }]) : null;
      if (!cart) cart = await createCartWithLines([{ merchandiseId: variantId, quantity: 1, attributes }]);
    } catch (e) { const m = e instanceof Error ? e.message : String(e); console.error("[configure]", m); return NextResponse.json({ error: "failed", detail: m.slice(0, 200) }, { status: 502 }); }
  } else if (body.action === "ringStone" && typeof body.variantId === "string" && body.variantId.startsWith("gid://shopify/ProductVariant/") && body.sel && typeof body.sel === "object") {
    // an engagement ring bought whole: the setting + the classic studs' price for the chosen carat / colour / clarity. Priced here, never by the browser.
    if (!adminConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    const size = String(body.size || ""), karat = ["", "10K", "14K", "18K"].includes(String(body.karat || "")) ? String(body.karat || "") : "";
    if (!SIZES.has(size)) return NextResponse.json({ error: "bad_request" }, { status: 400 });
    try {
      const gem = await getRingStone();
      const sel0 = completeSel(gem.options, body.sel as Record<string, string>), addon = gem.base + addonFor(gem.options, sel0);
      // a fancy-colour ring is priced by the same list; on the order its stone colour reads "Fancy Yellow", not the white grade the price came from
      const fancy = ["Yellow", "Pink", "Blue", "Green"].includes(String(body.fancy || "")) ? String(body.fancy) : "";
      const sel = fancy ? { ...sel0, "Diamond Color": `Fancy ${fancy}` } : sel0, label = selLabel(sel);
      const settingVariant = await ensureKaratVariant(body.variantId, karat);
      const variantId = await ensureConfiguredVariant(settingVariant, addon, label);
      const attributes = [...Object.entries(sel).map(([key, value]) => ({ key, value })), { key: "Ring size", value: size }, ...(karat ? [{ key: "Gold", value: karat }] : []), { key: "Arrives by", value: arrivalLabel() }];
      cart = id ? await addCartLines(id, [{ merchandiseId: variantId, quantity: 1, attributes }]) : null;
      if (!cart) cart = await createCartWithLines([{ merchandiseId: variantId, quantity: 1, attributes }]);
    } catch (e) { const m = e instanceof Error ? e.message : String(e); console.error("[ringStone]", m); return NextResponse.json({ error: "failed", detail: m.slice(0, 200) }, { status: 502 }); }
  } else if (body.action === "ringsCheckout" && Array.isArray(body.rings) && body.rings.length > 0 && body.rings.length <= 5) {
    // rings waiting in the bag become real cart lines now: the setting, and a Shopify product for the chosen diamond
    if (!adminConfigured || !vdbConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    try {
      const lines: { merchandiseId: string; quantity: number; attributes: { key: string; value: string }[] }[] = [];
      for (const r of body.rings as { variantId?: string; vendor?: number; stock?: string; size?: string; karat?: string }[]) {
        const vendor = Number(r.vendor), stock = String(r.stock || ""), variantId = String(r.variantId || ""), size = String(r.size || "");
        if (!isFinite(vendor) || !stock || !SIZES.has(size) || !variantId.startsWith("gid://shopify/ProductVariant/")) return NextResponse.json({ error: "bad_request" }, { status: 400 });
        const d = await getDiamond(vendor, stock); // the price always comes from our supplier feed
        if (!d) return NextResponse.json({ error: "gone", stock }, { status: 410 });
        const title = `${d.carat.toFixed(2)} ct ${d.shape} lab-grown diamond`;
        const note = [title, [d.fancy || d.color, d.clarity, d.cut && `${d.cut} cut`].filter(Boolean).join(" "), `${d.lab} ${d.cert}`].filter(Boolean).join(" · ");
        const html = `<ul><li>${title}</li><li>Colour: ${d.fancy || d.color || "—"}</li><li>Clarity: ${d.clarity || "—"}</li><li>Cut: ${d.cut || "—"}</li><li>Certificate: ${d.lab} ${d.cert}</li></ul>`;
        const stoneVariant = await ensureStoneVariant({ vendor: d.vendor, stock: d.stock, title: `${title} (${d.lab} ${d.cert})`, price: d.price, html, sku: `${d.lab}-${d.cert}`, image: d.image });
        const karat = ["", "10K", "14K", "18K"].includes(String(r.karat || "")) ? String(r.karat || "") : "";
        const settingVariant = await ensureKaratVariant(variantId, karat);
        const build = crypto.randomUUID().slice(0, 8);
        const arrives = { key: "Arrives by", value: arrivalLabel() };
        lines.push({ merchandiseId: settingVariant, quantity: 1, attributes: [{ key: "Build", value: build }, { key: "Diamond", value: note }, { key: "Ring size", value: size }, ...(karat ? [{ key: "Gold", value: karat }] : []), arrives] });
        lines.push({ merchandiseId: stoneVariant, quantity: 1, attributes: [{ key: "Build", value: build }, { key: "Ring size", value: size }, arrives] });
      }
      cart = id ? await addCartLines(id, lines) : null;
      if (!cart) cart = await createCartWithLines(lines);
    } catch (e) { const m = e instanceof Error ? e.message : String(e); console.error("[ringsCheckout]", m); return NextResponse.json({ error: "failed", detail: m.slice(0, 200) }, { status: 502 }); }
  } else if (id && body.action === "ringSize" && Array.isArray(body.lineIds) && SIZES.has(String(body.size))) {
    const cur = await getCart(id); if (!cur) return NextResponse.json({ error: "Cart update failed" }, { status: 502 });
    const ids = new Set((body.lineIds as unknown[]).map(String));
    const updates = cur.lines.filter(l => ids.has(l.id)).map(l => ({ id: l.id, quantity: l.quantity, attributes: [...l.attributes.filter(a => a.key !== "Ring size"), { key: "Ring size", value: String(body.size) }] }));
    cart = updates.length ? await updateLineAttributes(id, updates) : cur;
  } else if (id && body.action === "removeRing" && Array.isArray(body.lineIds)) {
    cart = await removeCartLines(id, (body.lineIds as unknown[]).map(String));
  } else if (body.action === "care" && CARE[String(body.plan)]) {
    const attributes = [{ key: "Covers", value: String(body.covers || "Your piece").slice(0, 200) }];
    const line = { merchandiseId: CARE[String(body.plan)], quantity: 1, attributes };
    cart = id ? await addCartLines(id, [line]) : null;
    if (!cart) cart = await createCartWithLines([line]);
  } else if (body.action === "express") {
    const cur = id ? await getCart(id) : null; const line = cur?.lines.find(l => l.handle === "express-shipping-3-5-days");
    if (body.on && !line) { cart = id ? await addCartLines(id, [{ merchandiseId: EXPRESS, quantity: 1 }]) : null; if (!cart) cart = await createCartWithLines([{ merchandiseId: EXPRESS, quantity: 1 }]); }
    else if (!body.on && line && id) cart = await removeCartLine(id, line.id);
    else cart = cur;
  } else if (body.action === "freeStuds") {
    // Welcome offer from the pop-up: 0.5 ct silver round studs, free with a $1,000+ first order (Shopify code FREESTUDS)
    const studs = FREE_STUDS_VARIANT;
    const base = id ? await getCart(id) : null;
    const has = base?.lines.some(l => l.handle === "silver-round-diamond-solitaire-stud-earrings");
    const withStuds = base ? (has ? base : await addToCart(base.id, studs, 1)) : await createCart(studs, 1);
    cart = withStuds ? (await setCartDiscountCodes(withStuds.id, [FREE_STUDS_CODE])) ?? withStuds : null;
  } else if (id && body.action === "update" && typeof body.lineId === "string") {
    cart = await updateCartLine(id, body.lineId, Math.max(0, Math.min(10, +body.quantity || 0)));
  } else if (id && body.action === "remove" && typeof body.lineId === "string") {
    cart = await removeCartLine(id, body.lineId);
  } else {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  if (!cart) return NextResponse.json({ error: "Cart update failed" }, { status: 502 });
  cart = await syncGift(cart);
  jar.set(COOKIE, cart.id, opts);
  return NextResponse.json({ cart });
}
