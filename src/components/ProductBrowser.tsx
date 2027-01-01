"use client";
import GridReelTile from "./GridReelTile";
import { fillPage, mixOrder, weave } from "@/lib/designs";
import DesignCard from "./DesignCard";
import ViewBy from "./ViewBy";
import GridMood, { type Reveal } from "./GridMood";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { listKeep } from "@/lib/listKeep";
import type { Product } from "@/lib/shopify";

// Mood clips per category (silent, looping). Hosted on the Higgsfield CDN; move to /public/media to self-host.
const MOOD: Record<string, { src: string; poster: string; reveal?: Reveal }> = {
  gemstones: { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261022_152830_ac33aa34-4a67-4562-999f-dc78c0d9ea1c.mp4", poster: "/_next/image?url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_3DSL63TGngiexHNYyHPnuPUiRZB%2Fhf_20261022_152212_65e6ebf6-a803-41d2-b08f-39da47bf3e46.png&w=1080&q=75", reveal: { tag: "Gemstones", l1: "Color,", l2: "worn lightly.", cta: "Shop the look", href: "/products/pear-cut-emerald-stud-earrings-in-yellow-gold-with-basket-setting" } },
  earrings: { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261020_155403_077e3a3c-af03-47fe-b905-7f55fefe401b.mp4", poster: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261019_202431_3c1ef1d0-1b33-46e4-8c3e-e06be191f4ef.png" },
  bands: { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261021_010122_488fa782-706a-46c5-9884-95593bf3210f.mp4", poster: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261021_005300_520e34ad-6539-4260-82ac-59d4202aeb20.png", reveal: { tag: "Wedding bands", l1: "The quiet one next to", l2: "the loud one.", cta: "Shop the look", href: "/products/yellow-gold-emerald-diamond-eternity-band" } },
  bracelets: { src: "/media/bracelets-mood.mp4", poster: "/media/bracelets-mood-poster.jpg" },
  necklaces: { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261020_192549_6e320ce1-d71d-450f-8631-a855c98ead92.mp4", poster: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261020_192442_05315264-b6cf-451e-a12d-9fb869e2f2b1.png", reveal: { tag: "Necklaces", l1: "Layered.", l2: "Then layered again.", cta: "Shop the look", href: "/products/yellow-gold-emerald-cut-diamond-cuban-link-chain-necklace" } },
};


export default function ProductBrowser({ handle, style = "", type = "", flt, label = "", initial, hasNext: h0, cursor: c0, sort0 = "best", slot, slotAt = 4, slotM, slotAtM = 4, mix: mix0 }: { flt?: Record<string, string>; label?: string; mix?: { oa: string | null; fa: string | null; on: boolean; fn: boolean; pool: Product[] }; handle: string; style?: string; type?: string; initial: Product[]; hasNext: boolean; cursor: string | null; sort0?: string; slot?: React.ReactNode; slotAt?: number; slotM?: React.ReactNode /* a different piece for phones, at its own place; `slot` is then for computers only */; slotAtM?: number }) {
  const id = `pb|${handle}|${style}|${type}`;
  const kept0 = useRef(listKeep.get(id)).current; // what this list had loaded the last time it was on screen (see lib/listKeep)
  const [items, setItems] = useState<Product[]>(kept0 ? kept0.items : initial);
  const [hasNext, setHasNext] = useState(kept0 ? kept0.hasNext : h0);
  const [cursor, setCursor] = useState<string | null>(kept0 ? kept0.cursor : c0);
  const [sort, setSort] = useState(kept0?.sort ?? sort0); // must match the order the first page was fetched in, or the cursor points nowhere
  const [busy, setBusy] = useState(false);
  const [mix, setMix] = useState(kept0 ? (kept0.mix as typeof mix0) : mix0); // where the One of One / Fancy colors pieces of this list have got to

  useEffect(() => { if (!busy && items.length) listKeep.set(id, { items, cursor, hasNext, sort, mix }); }, [items, cursor, hasNext, sort, mix, busy]); // eslint-disable-line react-hooks/exhaustive-deps

  async function load(reset: boolean, s = sort) {
    setBusy(true);
    try {
      const page = (after: string | null) => { const q = new URLSearchParams({ handle, sort: s }); if (style) q.set("style", style); if (type) q.set("type", type); if (flt) Object.entries(flt).forEach(([k, v]) => { if (v) q.set(k, v); }); if (after) q.set("after", after); return fetch(`/api/products?${q}`).then(r => (r.ok ? r.json() : null)); };
      const r = await fillPage(reset ? [] : items, reset ? { cursor: null, hasNext: true } : { cursor, hasNext }, page);
      if (reset && r.failed && !r.items.length) return;
      let next = r.items;
      // "Show more" on Earrings / Necklaces / Bracelets (best-selling order only): the new part of the list gets its One of One and Fancy colors pieces too
      if (!reset && mix && s === "best" && !style && !type && !flt) {
        const tail = r.items.slice(items.length);
        let m = mix;
        if (m.pool.length < Math.ceil(tail.length / 2) && (m.on || m.fn)) { // not enough waiting: fetch the next ones
          const q = new URLSearchParams({ handle, extras: "1", on: m.on ? "1" : "0", fn: m.fn ? "1" : "0" }); if (m.oa) q.set("oa", m.oa); if (m.fa) q.set("fa", m.fa);
          const e = await fetch(`/api/products?${q}`).then(x => (x.ok ? x.json() : null)).catch(() => null);
          if (e) {
            const seen = new Set(r.items.map(x => x.id).concat(m.pool.map(x => x.id)));
            m = { oa: e.ooo ? e.ooo.cursor ?? null : m.oa, fa: e.fancy ? e.fancy.cursor ?? null : m.fa, on: e.ooo ? !!e.ooo.hasNext : false, fn: e.fancy ? !!e.fancy.hasNext : false,
              pool: m.pool.concat(mixOrder(e.ooo?.products || [], e.fancy?.products || [], seen)) };
          }
        }
        const w = weave(tail, m.pool);
        next = r.items.slice(0, items.length).concat(w.out);
        setMix({ ...m, pool: w.rest });
      }
      if (reset) setMix(undefined);
      setItems(next); setCursor(r.cursor); setHasNext(r.hasNext);
    } finally { setBusy(false); }
  }
  return (
    <section className="grid-wrap" id="results" aria-label="The collection">
      <div className="wrap">
        <div className="dres">
          <h2>{label || [style, type].filter(Boolean).join(" \u00b7 ") || "The collection"}{label && <Link href={`/${handle}`} scroll={false} className="dclear">Clear</Link>}</h2>
          <ViewBy />
          <label className="dsort">Sort
            <select value={sort} onChange={e => { setSort(e.target.value); load(true, e.target.value); }}>
              <option value="best">Best selling</option><option value="new">Newest</option>
              <option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
            </select>
          </label>
        </div>
        <div className="pgrid">
          {items.map((p, i) => (
            <Fragment key={p.id}>
              {/* earrings: the silent mood clip sits after the first two rows (CSS order places it; 6 cards before it on desktop, 4 on phones) */}
              {MOOD[handle] && i === 4 && items.length > 4 && <GridMood src={MOOD[handle].src} poster={MOOD[handle].poster} reveal={MOOD[handle].reveal} />}
              {slot && i === slotAt && <div className={`pgrid-slot${slotM ? " slot-d" : ""}`}>{slot}</div>}
              {slotM && i === slotAtM && <div className="pgrid-slot slot-m">{slotM}</div>}
              {/* Bracelets: two rows after the film, the floating-bracelet portrait → the Floating collection */}
              {handle === "bracelets" && i === 12 && items.length > 12 && (
                <div className="pgrid-slot"><Link href="/floating" className="op-tile op-link"><img src="/media/floating-bracelet-tile.webp" alt="Smiling in a burgundy silk headscarf, a floating marquise diamond bracelet on her wrist" loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "55% 55%" }} /><span className="op-cap"><small>Only at Carat Reign</small><b>Explore floating &rarr;</b></span></Link></div>
              )}
              {/* Necklaces: the tennis-necklace film as a tall tile on the side, two rows after the first film (2026-11-05) */}
              {handle === "necklaces" && i === 12 && items.length > 12 && <GridReelTile src="/media/necklaces-reel.mp4" poster="/media/necklaces-reel-poster.jpg" label="Carat Reign · The neck" />}
              {/* One of One: the same portrait, four rows after the first photo tile */}
              {handle === "one-of-one" && i === 18 && items.length > 18 && (
                <div className="pgrid-slot"><div className="op-tile"><img src="/media/floating-bracelet-tile.webp" alt="Smiling in a burgundy silk headscarf, a floating marquise diamond bracelet on her wrist" loading="lazy" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "55% 55%" }} /><span className="op-cap"><small>One of One</small><b>Made once.<br />Worn every day.</b></span></div></div>
              )}
              <DesignCard p={p} strip={handle !== "ready-to-ship"} />{/* 2026-12-20: the card design and hover of the rings list, on every list but Ready to ship */}
            </Fragment>
          ))}
        </div>
        {hasNext && <div className="dmore"><button type="button" onClick={() => load(false)} disabled={busy}>{busy ? "Loading…" : "Show more"}</button></div>}
      </div>
    </section>
  );
}
