"use client";
import { useRef, useState } from "react";
import WishHeart, { ShareArrow } from "./WishHeart";
import { DailyCardPrice } from "./DailyPrice";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/shopify";
import { METAL_LINE, shownMetals } from "@/lib/designs";
import { isCleaned, photoSrc } from "@/lib/img";

const usd = (n: number | string, cur = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(+n);
const Gem = () => <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 8h24l8 12-20 22L4 20z" /><path d="M4 20h40M12 8l12 34M36 8L24 42M18 20l6-12 6 12" /></svg>;

/** One card per design. The three gold dots swap the photo, link and price in place; the product page still offers every metal. */
/** `strip` (engagement rings list, 2026-12-20): a sale tag from the real compare-at price, an optional tag, and on hover a strip of small
 *  pictures (the piece, worn, the other metals) that change the photo when clicked; the worn photo no longer swaps in by itself on hover. */
export default function DesignCard({ p, from, strip, tag }: { p: Product; from?: boolean; strip?: boolean; tag?: string }) {
  const metals = shownMetals(p);
  const [metal, setMetal] = useState(p.metal || metals[0]?.metal || "");
  const cur = metals.find(v => v.metal === metal) || { metal: p.metal || "", handle: p.handle, title: p.title, image: p.image, modelImage: p.modelImage, price: p.price, compareAt: p.compareAt };
  // the on-model photo: this metal's, or the design's (the model shot is made once per design, in yellow gold)
  const model = cur.modelImage || p.modelImage || metals.find(v => v.modelImage)?.modelImage;
  const [onModel, setOnModel] = useState(false); const [held, setHeld] = useState(false); // after choosing a metal, the piece photo stays up while the pointer is on the card, so the change is seen // phones: a tap on the dots or a horizontal swipe flips the photo
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  const swipeStart = (e: React.TouchEvent) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY, t: Date.now() }; };
  const swipeEnd = (e: React.TouchEvent) => {
    const s = touch.current; touch.current = null; if (!s || !model) return;
    const t = e.changedTouches[0]; const dx = t.clientX - s.x, dy = t.clientY - s.y;
    // a sideways swipe (not a vertical scroll, not a tap) flips the photo; the link does not open
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - s.t < 600) { e.preventDefault(); setOnModel(dx < 0 ? true : false); }
  };
  const off = cur.compareAt && Number(cur.compareAt) > Number(cur.price) ? Math.round((1 - Number(cur.price) / Number(cur.compareAt)) * 100) : 0;
  const thumbs = !strip ? [] : [
    ...(cur.image ? [{ k: "piece", label: "The ring", src: photoSrc(cur.image.url, 200, cur.title), on: !onModel, go: () => setOnModel(false) }] : []),
    ...(model ? [{ k: "worn", label: "Worn", src: model, on: onModel, go: () => setOnModel(true) }] : []),
    ...metals.filter(v => v.image && v.metal !== cur.metal).map(v => ({ k: v.metal, label: v.metal, src: photoSrc(v.image!.url, 200, v.title), on: false, go: () => { setMetal(v.metal); setOnModel(false); } })),
  ];
  const title = (p.variants && p.variants.length > 1) ? cur.title.replace(/^(Rose gold|Yellow gold|White gold|Platinum|Silver) /i, "") : cur.title;
  return (
    <Link href={`/products/${cur.handle}`} className={`pcard${strip ? " pc2" : ""}`} onMouseLeave={() => setHeld(false)}>
      <div className={`pcard-img${model ? " has-model" : ""}${onModel || (!cur.image && model) ? " on-model" : ""}${held ? " hold" : ""}`} onTouchStart={model ? swipeStart : undefined} onTouchEnd={model ? swipeEnd : undefined}>{strip && off > 0 && <span className="pc2-sale">{off}% off</span>}{strip && tag && <span className="pc2-tag">{tag}</span>}{strip && thumbs.length > 1 && (
          <span className="pc2-strip" onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
            {thumbs.map(t => <button key={t.k} type="button" className={t.on ? "on" : ""} aria-label={t.label} onClick={e => { e.preventDefault(); e.stopPropagation(); t.go(); }}><Image src={t.src} alt="" width={96} height={96} sizes="48px" quality={70} unoptimized={isCleaned(t.src)} /></button>)}
          </span>
        )}{model && <Image className="pcard-model" src={model} alt={`${cur.title} worn`} width={800} height={1000} sizes="(max-width:767px) 50vw, 380px" quality={78} />}{model && <button type="button" className="pcard-flip" aria-label={onModel ? "Show the piece" : "Show it worn"} onClick={e => { e.preventDefault(); e.stopPropagation(); setOnModel(v => !v); }}><i /><i /></button>}<span className="pc-wish">{(() => { const w = { handle: cur.handle, title: cur.title, image: cur.image?.url || "", price: Number(cur.price), compareAt: cur.compareAt ? Number(cur.compareAt) : null }; return <><WishHeart item={w} /><ShareArrow item={w} /></>; })()}</span>{cur.image ? (metals.length > 1
          // every metal's photo is in the card (loaded lazily with it), stacked: a dot only changes which one shows, so the swap is instant
          ? metals.filter(v => v.image).map(v => { const src = photoSrc(v.image!.url, 700, v.title); return <Image key={v.metal} className={`pc-mimg${v.metal === cur.metal ? " on" : ""}`} src={src} alt={v.metal === cur.metal ? v.image!.alt : ""} aria-hidden={v.metal !== cur.metal} width={800} height={800} sizes="(max-width:767px) 50vw, 380px" quality={75} unoptimized={isCleaned(src)} />; })
          : <Image src={photoSrc(cur.image.url, 700, cur.title)} alt={cur.image.alt} width={800} height={800} sizes="(max-width:767px) 50vw, 380px" quality={75} unoptimized={isCleaned(photoSrc(cur.image.url, 700, cur.title))} />) : <Gem />}</div>
      <div className="pcard-txt">
        <b>{title}</b>
        {metals.length > 1 && (
          <span className="pc-metals" aria-label="Metal" onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
            {metals.map(v => <i key={v.metal} className={v.metal === metal ? "on" : ""} style={{ "--lc": METAL_LINE[v.metal] || "#B3B8C0" } as React.CSSProperties} title={v.metal} onClick={e => { e.preventDefault(); e.stopPropagation(); setMetal(v.metal); setHeld(true); setOnModel(false); }} />)}
          </span>
        )}
        <DailyCardPrice price={Number(cur.price)} />
        <span className="price">{from && <em className="from">From</em>}{usd(cur.price, p.currency)}{cur.compareAt ? <s className="was">{usd(cur.compareAt, p.currency)}</s> : null}</span>{/* settings: the price is the setting alone, so "From" (2026-11-04) */}
      </div>
    </Link>
  );
}
