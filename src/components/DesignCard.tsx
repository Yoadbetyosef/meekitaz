"use client";
import { useEffect, useRef, useState } from "react";
import WishHeart, { ShareArrow } from "./WishHeart";
import { DailyCardPrice } from "./DailyPrice";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/shopify";
import { METAL_LINE, shownMetals } from "@/lib/designs";
import { isCleaned, photoSrc } from "@/lib/img";
import { categories } from "@/lib/data";
import { cutFor } from "@/lib/cutouts";

// The engagement rings list (2026-12-20, /lab/ring-wake2.html): one design in every shape and metal, asked for once per design when its card first wakes.
type Fam = { handle: string; title: string; shape: string; metal: string; price: number; compareAt: number; images: string[]; modelImage?: string };
const famCache = new Map<string, Promise<Fam[]>>();
const loadFam = (qs: string) => { let q = famCache.get(qs); if (!q) { q = fetch(`/api/ring-family?${qs}`).then(r => r.json()).then(j => (j.items || []) as Fam[]).catch(() => [] as Fam[]); famCache.set(qs, q); } return q; };
const STONES: Record<string, { src: string; s: number }> = Object.fromEntries((categories.find(c => c.slug === "engagement-rings")?.styles ?? []).map(st => { const c = cutFor(st.img); return [st.label, { src: c?.src || st.img, s: c?.s || 1 }]; }));

const GOLDS = ["White gold", "Yellow gold", "Rose gold"];
const usd = (n: number | string, cur = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(+n);
const Gem = () => <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d="M12 8h24l8 12-20 22L4 20z" /><path d="M4 20h40M12 8l12 34M36 8L24 42M18 20l6-12 6 12" /></svg>;

/* 2026-12-24 (chosen on /lab/film-cards.html: phone lists "1 · Two in a row, bigger piece"). On phones (touch screens):
   (1) the photos of a card sit side by side in a row that moves with the finger (the browser's own scrolling, so it is smooth and a
       sideways move never opens the product), in place of the swipe that was guessed from where the finger went down and came up;
   (2) every piece that is not an engagement ring is drawn to fill its card: the piece is measured in its photo once and enlarged to fit.
   Set PHONE_ROW to false to get the earlier phone card back (photos stacked, flipped by a swipe, the piece at 110%). */
const PHONE_ROW = true;
/** Where the piece sits in its photo and how much it can grow to fill the card: measured on a tiny copy of the photo (white = background). */
// 2027-01-01, phones: a photo is measured once (remembered by its address), and the measuring itself runs off the page's own thread where the
// browser allows it. Before, every photo was decoded and read on the page's thread each time its card came up, and the scroll stuttered.
type Fit = { full?: boolean; box?: [number, number, number, number] } | null;
const fitSeen = new Map<string, Fit>();
const FN = 56;
function applyFit(img: HTMLImageElement, m: Fit, grow: boolean) {
  if (!m) return;
  if (m.full) { img.dataset.fit = "full"; return; } // kept on the picture itself (data-fit): the class list is rewritten whenever the card is slid
  if (!grow || !m.box) return;
  const [x0, y0, x1, y1] = m.box, N = FN;
  const bw = img.clientWidth, bh = img.clientHeight; if (!bw || !bh || !img.naturalWidth) return;
  // the photo is drawn whole inside its box (contain): its drawn size and place in the box
  const r = img.naturalWidth / img.naturalHeight, dw = Math.min(bw, bh * r), dh = dw / r, ox = (bw - dw) / 2, oy = (bh - dh) / 2;
  const pw = ((x1 - x0 + 1) / N) * dw, ph = ((y1 - y0 + 1) / N) * dh, cx = ox + ((x0 + x1 + 1) / 2 / N) * dw, cy = oy + ((y0 + y1 + 1) / 2 / N) * dh;
  const k = Math.max(1, Math.min(2.6, Math.min((bw * 0.8) / pw, (bh * 0.66) / ph)));
  img.style.setProperty("--fit", k.toFixed(3)); img.style.setProperty("--fx", `${((cx / bw) * 100).toFixed(2)}%`); img.style.setProperty("--fy", `${((cy / bh) * 100).toFixed(2)}%`);
  img.classList.add("fit"); img.dataset.fit = "fit";
}
function measureFit(src: CanvasImageSource): Fit {
  const N = FN, c = document.createElement("canvas"); c.width = N; c.height = N;
  const x = c.getContext("2d", { willReadFrequently: true }); if (!x) return null;
  x.fillStyle = "#fff"; x.fillRect(0, 0, N, N); x.drawImage(src, 0, 0, N, N);
  const d = x.getImageData(0, 0, N, N).data; let x0 = N, y0 = N, x1 = -1, y1 = -1;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4; if (d[o] < 236 || d[o + 1] < 236 || d[o + 2] < 236) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } }
  if (x1 < 0) return null;
  // 2026-12-25: a photo with no white ground (on a model, on a hand) is not a piece to enlarge: it fills its whole card instead
  let edge = 0, on = 0; for (let i = 0; i < N; i++) for (const o of [i * 4, ((N - 1) * N + i) * 4, (i * N) * 4, (i * N + N - 1) * 4]) { edge++; if (d[o] < 236 || d[o + 1] < 236 || d[o + 2] < 236) on++; }
  if (on / edge > 0.6) return { full: true };
  return { box: [x0, y0, x1, y1] };
}
/** Where the piece sits in its photo and how much it can grow to fill the card: measured on a tiny copy of the photo (white = background). */
function fitPiece(img: HTMLImageElement, grow = true) {
  if (!img.naturalWidth) return;
  const key = img.currentSrc || img.src;
  if (fitSeen.has(key)) { applyFit(img, fitSeen.get(key)!, grow); return; }
  const run = (src: CanvasImageSource) => { try { const m = measureFit(src); fitSeen.set(key, m); if (img.isConnected) applyFit(img, m, grow); } catch { /* a photo the page may not read: it keeps its usual size */ } };
  if (typeof createImageBitmap === "function") createImageBitmap(img, { resizeWidth: FN, resizeHeight: FN }).then(b => { run(b); b.close(); }).catch(() => run(img));
  else run(img);
}
// when the page last moved: cards wake (ask for their other photos) only while it rests
let lastScrollAt = 0;
if (typeof window !== "undefined") window.addEventListener("scroll", () => { lastScrollAt = Date.now(); }, { passive: true });

/** One card per design. The three gold dots swap the photo, link and price in place; the product page still offers every metal. */
/** `strip` (engagement rings list, 2026-12-20): a sale tag from the real compare-at price, an optional tag, and on hover a strip of small
 *  pictures (the piece, worn, the other metals) that change the photo when clicked; the worn photo no longer swaps in by itself on hover. */
export default function DesignCard({ p, from, strip, tag }: { p: Product; from?: boolean; strip?: boolean; tag?: string }) {
  const [fam, setFam] = useState<Fam[] | null>(null);
  // 2026-12-31: on phones a woken card keeps its extra photos only while it is near the screen. Before, every card scrolled past kept
  // all its photos loaded for good, and a long scroll (Fancy colors) made the phone stutter and then reload the page.
  const [near, setNear] = useState(true);
  // A card of the mixed rings list arrives with its yellow gold version only; its other golds come with the design's family when the card wakes.
  const own = shownMetals(p);
  const lazy = !!strip && own.length < 2 && !!p.code;
  const famMetals = lazy && fam ? GOLDS.flatMap(m => { const v = fam.find(x => x.metal === m && x.shape === (p.shape || "")); return v ? [{ metal: v.metal, handle: v.handle, title: v.title, image: v.images[0] ? { url: v.images[0], alt: v.title } : undefined, modelImage: v.modelImage, price: String(v.price), compareAt: v.compareAt || undefined }] : []; }) : [];
  const metals = famMetals.length > 1 ? famMetals.map(v => v.handle === p.handle ? { ...v, image: p.image, price: p.price, compareAt: p.compareAt } : v) : own;
  const [metal, setMetal] = useState(p.metal || metals[0]?.metal || "");
  const baseCur = metals.find(v => v.metal === metal) || { metal: p.metal || "", handle: p.handle, title: p.title, image: p.image, modelImage: p.modelImage, price: p.price, compareAt: p.compareAt };
  const [shape, setShape] = useState(p.shape || ""); const [awake, setAwake] = useState(false);
  const wake = () => { if (!strip || awake) return; setAwake(true); const col = p.title.match(/Fancy (Yellow|Pink|Blue|Green)/i)?.[1] || ""; loadFam(new URLSearchParams({ code: p.code || "", color: col ? col.charAt(0).toUpperCase() + col.slice(1).toLowerCase() : "", handles: (metals.length ? metals.map(v => v.handle) : [p.handle]).join(",") }).toString()).then(setFam); };
  const orig = shape === (p.shape || "");
  const fv = strip && fam ? ((orig ? fam.find(v => v.handle === baseCur.handle) : undefined) || fam.find(v => !!v.shape && v.shape === shape && v.metal === metal) || (!orig ? fam.find(v => v.shape === shape) : undefined)) : undefined;
  // the card's own product keeps its own first picture and price; another shape of the design brings its own
  const cur = fv && fv.handle !== baseCur.handle ? { metal: fv.metal, handle: fv.handle, title: fv.title, image: fv.images[0] ? { url: fv.images[0], alt: fv.title } : baseCur.image, modelImage: fv.modelImage, price: String(fv.price), compareAt: fv.compareAt || undefined } : baseCur;
  // the on-model photo: this metal's, or the design's (the model shot is made once per design, in yellow gold)
  const model = fv && fv.handle !== baseCur.handle ? fv.modelImage : cur.modelImage || fv?.modelImage || p.modelImage || metals.find(v => v.modelImage)?.modelImage;
  const [onModel, setOnModel] = useState(false); const [held, setHeld] = useState(false); // after choosing a metal, the piece photo stays up while the pointer is on the card, so the change is seen // phones: a tap on the dots or a horizontal swipe flips the photo
  const touch = useRef<{ x: number; y: number; t: number } | null>(null);
  // phones: the photos stand in a row that the finger moves (PHONE_ROW)
  const [rowOn, setRowOn] = useState(false); const row = useRef<HTMLSpanElement>(null);
  useEffect(() => { let test = false; try { test = sessionStorage.getItem("perfPhone") === "1"; } catch { /* ignore */ } if (PHONE_ROW && strip && (test || window.matchMedia("(hover:none) and (max-width:767px)").matches)) setRowOn(true); }, [strip]);
  const grow = !/engagement ring/i.test(p.title);
  // phones, "View by 1" (2026-12-25): one piece across shows every photo of the piece; its card wakes (asks for its photos) when it comes near the screen
  const [one, setOne] = useState(false); const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const r = () => setOne(document.documentElement.dataset.pv === "1" && window.matchMedia("(max-width:767px)").matches); r(); window.addEventListener("cr-pv", r); return () => window.removeEventListener("cr-pv", r); }, []);
  const swipeStart = (e: React.TouchEvent) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY, t: Date.now() }; };
  const swipeEnd = (e: React.TouchEvent) => {
    const s = touch.current; touch.current = null; if (!s || !model) return;
    const t = e.changedTouches[0]; const dx = t.clientX - s.x, dy = t.clientY - s.y;
    // a sideways swipe (not a vertical scroll, not a tap) flips the photo; the link does not open
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - s.t < 600) { e.preventDefault(); if (strip) { wake(); setSeg(v => Math.max(0, Math.min(nSeg - 1, (v < 0 ? 0 : v) + (dx < 0 ? 1 : -1)))); } else setOnModel(dx < 0 ? true : false); }
  };
  const off = cur.compareAt && Number(cur.compareAt) > Number(cur.price) ? Math.round((1 - Number(cur.price) / Number(cur.compareAt)) * 100) : 0;
  // Slide across the photo (third choice, 2026-12-20): the photo is cut into upright slices, one per picture: the ring's angles, then the ring
  // on the hand. The metal does not change by sliding (the dots do that). Leaving the card puts the first picture back.
  // The version before this one (slices were the three metals + worn) is kept in DesignCard.slide-metals.old.tsx.txt.
  const [seg, setSeg] = useState(-1);
  // phones: another metal or shape starts its row at the first photo again; photos that were already loaded are measured too
  useEffect(() => { const el = row.current; if (rowOn && el) el.scrollLeft = 0; }, [rowOn, cur.handle]);
  useEffect(() => { const el = row.current; if (!rowOn || !el) return;
    el.querySelectorAll<HTMLImageElement>("img.pc3-im:not(.w)").forEach(im => { if (im.complete && im.naturalWidth && !im.dataset.fit) fitPiece(im, grow); });
  }, [rowOn, cur.handle, fam, grow]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = box.current; if (!(one || rowOn) || !strip || awake || !el) return; let t: ReturnType<typeof setTimeout> | undefined; const arm = () => { t = setTimeout(() => { if (Date.now() - lastScrollAt < 300) { arm(); return; } io.disconnect(); wake(); }, 350); }; const io = new IntersectionObserver(es => { clearTimeout(t); if (es[es.length - 1].isIntersecting) arm(); }, { rootMargin: "100px 0px" }); io.observe(el); return () => { clearTimeout(t); io.disconnect(); }; }, [one, rowOn, awake]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = box.current; if (!(one || rowOn) || !strip || !el) return; const io = new IntersectionObserver(es => setNear(es[es.length - 1].isIntersecting), { rootMargin: "1400px 0px" }); io.observe(el); return () => io.disconnect(); }, [one, rowOn, awake, strip]);
  const norm = (u: string) => u.split("?")[0].replace(/-clean(?=\.)/, "");
  const first = cur.image ? [cur.image.url] : [];
  const ringPics = fv && near ? [...first, ...fv.images.filter(u => (!first[0] || norm(u) !== norm(first[0])) && (!model || norm(u) !== norm(model)))].slice(0, one ? 8 : 3) : first;
  const pics = !strip ? [] : [...ringPics.map(u => ({ src: photoSrc(u, 700, cur.title), worn: false })), ...(model && near ? [{ src: model, worn: true }] : [])];
  const nSeg = pics.length; const at = Math.max(0, Math.min(seg, nSeg - 1));
  const slide = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!strip || nSeg < 2 || (e.target as Element).closest?.(".pc-wish, .pc3-dock")) return;
    const r = e.currentTarget.getBoundingClientRect(); const k = Math.min(nSeg - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * nSeg)));
    if (k !== seg) setSeg(k);
  };
  const rest = () => { setHeld(false); if (strip) setSeg(-1); };
  // 2026-12-27, phones: a tap also sends mouse events; "slide" then moved the card to another photo (the sale tag and share button appeared) and
  // the phone took the tap for a hover, so the product page did not open until a second or third tap. Mouse-only actions now run for a real mouse only.
  // Undo: replace mouse(x) with x in the three handlers below.
  const mouse = <A extends unknown[]>(fn: (...a: A) => void) => (...a: A) => { if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) fn(...a); };
  const shapes = strip && fam ? Object.keys(STONES).filter(n => fam.some(v => v.shape === n)) : [];
  const shp = fv?.shape || p.shape || "";
  const pick = (n: string) => { if (n === shp || !fam) return; setShape(n); setSeg(-1); if (!fam.some(v => v.shape === n && v.metal === metal)) { const f = fam.find(v => v.shape === n); if (f) setMetal(f.metal); } };
  const title = (strip || (p.variants && p.variants.length > 1)) ? cur.title.replace(/^(Rose gold|Yellow gold|White gold|Platinum|Silver) /i, "") : cur.title;
  const restT = !strip ? "" : title.replace(/ engagement ring$/i, "").replace(shp ? new RegExp(`\\b${shp}\\b`, "i") : /^$/, "").replace(/\bdiamond\b/i, "").replace(/\s+/g, " ").trim();
  const sub = !strip ? "" : shp && /engagement ring/i.test(cur.title) ? `${shp} cut${restT ? ` + ${restT}` : ""}` : cur.metal || "";
  return (
    <Link href={`/products/${cur.handle}${p.qs || ""}`} className={`pcard${strip ? " pc2 pc3" : ""}`} onMouseEnter={mouse(wake)} onMouseLeave={mouse(rest)}>
      <div ref={box} className={strip ? `pcard-img${at > 0 ? " slid" : ""}` : `pcard-img${model ? " has-model" : ""}${onModel || (!cur.image && model) ? " on-model" : ""}${held ? " hold" : ""}`} onTouchStart={rowOn ? undefined /* 2026-12-31: the card wakes by itself when it rests on screen; waking under a scrolling finger made the list stutter */ : model ? e => { wake(); swipeStart(e); } : undefined} onTouchEnd={!rowOn && model ? swipeEnd : undefined} onMouseMove={strip ? mouse(slide) : undefined}>{strip && off > 0 && <span className="pc2-sale">{off}% off</span>}{strip && tag && <span className="pc2-tag">{tag}</span>}{strip && nSeg > 1 && <span className="pc2-bars" aria-hidden="true">{Array.from({ length: nSeg }, (_, k) => <i key={k} className={k === at ? "on" : ""} />)}</span>}{/* 2026-12-26, his choice "1 · Outlined pill" on /lab/ooo-tag.html: only One of One pieces carry it, in every list */}{p.one && <span className="pc-one">One of One</span>}{strip && shapes.length > 1 && (
          <span className="pc3-dock" onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
            {shapes.map(n => <button key={n} type="button" title={n} aria-label={n} aria-pressed={n === shp} className={n === shp ? "on" : ""} onMouseEnter={() => pick(n)} onClick={e => { e.preventDefault(); e.stopPropagation(); pick(n); }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/_next/image?url=${encodeURIComponent(STONES[n].src)}&w=96&q=75`} alt="" style={{ "--s": STONES[n].s } as React.CSSProperties} /></button>)}
          </span>
        )}{strip ? <><span className="pc-wish">{(() => { const w = { handle: cur.handle, title: cur.title, image: cur.image?.url || "", price: Number(cur.price), compareAt: cur.compareAt ? Number(cur.compareAt) : null }; return <><WishHeart item={w} /><ShareArrow item={w} /></>; })()}</span>{nSeg ? <span className={`pc3-sw${rowOn ? " row" : ""}`} ref={row} onScroll={rowOn ? e => { const el = e.currentTarget; const k = Math.round(el.scrollLeft / (el.clientWidth || 1)); if (k !== seg) setSeg(k); } : undefined}>{/* 2027-01-01, phones: a card far from the screen holds no photo at all (its box keeps its size). A long list with every photo and its sideways row kept alive ran the phone out of memory: the page stuttered, then went white and reloaded. Undo: remove the "!near" case. */(!near && (rowOn || one) ? [] : awake || rowOn ? pics : pics.slice(0, 1)).map((x, k) => <Image key={x.src} className={`pc3-im${x.worn ? " w" : ""}${k === at ? " on" : ""}`} src={x.src} alt={k === 0 ? cur.title : ""} aria-hidden={k !== at} width={800} height={x.worn ? 1000 : 800} sizes="(max-width:767px) 50vw, 380px" quality={x.worn ? 78 : 75} unoptimized={!x.worn && isCleaned(x.src)} onLoad={rowOn && !x.worn ? e => fitPiece(e.currentTarget, grow) : undefined} />)}</span> : <Gem />}</> : <>{model && <Image className="pcard-model" src={model} alt={`${cur.title} worn`} width={800} height={1000} sizes="(max-width:767px) 50vw, 380px" quality={78} />}{model && <button type="button" className="pcard-flip" aria-label={onModel ? "Show the piece" : "Show it worn"} onClick={e => { e.preventDefault(); e.stopPropagation(); setOnModel(v => !v); }}><i /><i /></button>}<span className="pc-wish">{(() => { const w = { handle: cur.handle, title: cur.title, image: cur.image?.url || "", price: Number(cur.price), compareAt: cur.compareAt ? Number(cur.compareAt) : null }; return <><WishHeart item={w} /><ShareArrow item={w} /></>; })()}</span>{cur.image ? (metals.length > 1
          // every metal's photo is in the card (loaded lazily with it), stacked: a dot only changes which one shows, so the swap is instant
          ? metals.filter(v => v.image).map(v => { const src = photoSrc(v.image!.url, 700, v.title); return <Image key={v.metal} className={`pc-mimg${v.metal === cur.metal ? " on" : ""}`} src={src} alt={v.metal === cur.metal ? v.image!.alt : ""} aria-hidden={v.metal !== cur.metal} width={800} height={800} sizes="(max-width:767px) 50vw, 380px" quality={75} unoptimized={isCleaned(src)} />; })
          : <Image src={photoSrc(cur.image.url, 700, cur.title)} alt={cur.image.alt} width={800} height={800} sizes="(max-width:767px) 50vw, 380px" quality={75} unoptimized={isCleaned(photoSrc(cur.image.url, 700, cur.title))} />) : <Gem />}</>}</div>
      <div className="pcard-txt">
        <b>{title}</b>
        {lazy && metals.length < 2 && (
          <span className="pc-metals" aria-label="Metal" onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
            {GOLDS.map(m => <i key={m} className={m === metal ? "on" : ""} style={{ "--lc": METAL_LINE[m] || "#B3B8C0" } as React.CSSProperties} title={m} onMouseEnter={() => { wake(); if (m !== metal) { setMetal(m); setSeg(-1); } }} onClick={e => { e.preventDefault(); e.stopPropagation(); wake(); setMetal(m); setSeg(-1); }} />)}
          </span>
        )}
        {metals.length > 1 && (
          <span className="pc-metals" aria-label="Metal" onClick={e => { e.preventDefault(); e.stopPropagation(); }}>
            {metals.map(v => <i key={v.metal} className={v.metal === metal ? "on" : ""} style={{ "--lc": METAL_LINE[v.metal] || "#B3B8C0" } as React.CSSProperties} title={v.metal} onMouseEnter={strip ? () => { if (v.metal !== metal) { setMetal(v.metal); setSeg(-1); } } : undefined} onClick={e => { e.preventDefault(); e.stopPropagation(); setMetal(v.metal); setSeg(-1); setHeld(true); setOnModel(false); }} />)}
          </span>
        )}
        {sub && <span className="pc3-sub">{sub}</span>}
        <DailyCardPrice price={Number(cur.price)} />
        <span className="price">{from && <em className="from">From</em>}{usd(cur.price, p.currency)}{cur.compareAt ? <s className="was">{usd(cur.compareAt, p.currency)}</s> : null}</span>{/* settings: the price is the setting alone, so "From" (2026-11-04) */}
      </div>
    </Link>
  );
}
