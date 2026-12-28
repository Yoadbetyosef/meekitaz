"use client";
/* The product page, new layout (approved 2026-12-20 on /lab/product-page.html: "1 · Two columns" of photos, panel "Ice card", choices as
   "Rows that open", page "Light grey") — for every category. The photos sit in two columns on the left; every choice, the price and the
   button live in one ice card on the right. All the choosing itself (metal, shape, weight / colour / clarity, care, the ring steps, the bag)
   is still ProductView's: this file only lays it out. The layout before this one (the full-screen photo with the glass panel) is still whole
   in ImmersiveHero.tsx; set NEW_LAYOUT to false in ProductView.tsx to get it back. */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { photoSrc, isCleaned } from "@/lib/img";
import { RATING, REVIEWS, GIFT_MIN, GIFT_PIC, GIFT_NAME, ETA_DAYS } from "@/lib/offer";
import { UnderButton } from "./TrustBits";
import { useCart } from "./CartProvider";

export type StageRow = { id: string; label: string; value: string; body: React.ReactNode; sw?: string; ico?: string };
type Pic = { url: string; alt: string };
/* 2026-12-24 (chosen on /lab/film-cards.html: computer "3 · Photo, then film", phone "2 · Photo first, film second"): the film is the second
   picture, right after the first photo, and plays by itself, silent, whenever it is in view. On phones the first photo carries a small "Film"
   button that slides to it, and a row of marks under the photos follows the finger. Set FILM_SECOND to false to put the film back as the last
   tile, playing only under the mouse or on a tap (how it was). */
const FILM_SECOND = true;
// 2026-12-28 (chosen on the "stars and gift" pages: layout "1", gift colour "5"): the top of the panel leads with the stars, the price stands
// without its frame, and the gift is a large white card with a thick green edge and a green "Free gift" tag.
// To go back to the layout before it (name, small stars line, framed price, thin green gift card): set this to false.
const HEAD_STARS_FIRST = true;
const HAND = /NS-\d+-\d+-\d+-1\.(jpe?g|png|webp)/i; // the supplier's own hand photo: shown as a photo, not as a cut-out piece

export default function ProductStage({ crumb, title, sub, pics, worn, dark, video, boxPic, steps, price, off, note, weight, rows, extra, cta, appt, actions, trust, acc, onCta, amount = 0, whole = true, one = false }: {
  amount?: number; whole?: boolean; one?: boolean;
  crumb: { label: string; href?: string }[]; title: string; sub: string[]; pics: Pic[]; worn?: string; dark?: boolean; video?: string; boxPic?: { src: string; alt: string };
  steps?: React.ReactNode; price: React.ReactNode; off: number; note?: string; weight?: React.ReactNode; rows: StageRow[]; extra?: React.ReactNode;
  cta: React.ReactNode; appt?: React.ReactNode; actions?: React.ReactNode; trust: React.ReactNode; acc: { title: string; body: React.ReactNode }[]; onCta?: (seen: boolean) => void;
}) {
  const [open, setOpen] = useState(rows[0]?.id || "");
  const [accOpen, setAccOpen] = useState(0);
  const gal = useRef<HTMLDivElement>(null), pan = useRef<HTMLElement>(null), ctaRef = useRef<HTMLDivElement>(null);
  // the shorter of the two columns stays in view while the longer one scrolls; a column taller than the screen rests on its bottom edge
  useEffect(() => {
    const g = gal.current, p = pan.current; if (!g || !p) return;
    const set = () => {
      const wide = window.matchMedia("(min-width:901px)").matches;
      for (const el of [g, p]) { el.style.position = ""; el.style.top = ""; }
      if (!wide) return;
      const el = g.offsetHeight <= p.offsetHeight ? g : p;
      el.style.position = "sticky"; el.style.top = Math.min(84, window.innerHeight - el.offsetHeight - 24) + "px";
    };
    set();
    const ro = new ResizeObserver(set); ro.observe(g); ro.observe(p);
    window.addEventListener("resize", set);
    return () => { ro.disconnect(); window.removeEventListener("resize", set); };
  }, []);
  // on phones a small bar with the button comes up once the card's own button has scrolled away
  useEffect(() => {
    const el = ctaRef.current; if (!el || !onCta) return;
    const io = new IntersectionObserver(([e]) => onCta(e.isIntersecting || e.boundingClientRect.top > 0));
    io.observe(el); return () => io.disconnect();
  }, [onCta]);

  const shots = pics.slice(0, 8);
  const vid = useRef<HTMLVideoElement>(null); const [at, setAt] = useState(0);
  const nTiles = shots.length + (video ? 1 : 0) + (boxPic ? 1 : 0), filmAt = video ? (FILM_SECOND && shots.length ? 1 : shots.length) : -1;
  // the film plays while it is in view and rests when it is not
  useEffect(() => {
    const v = vid.current; if (!FILM_SECOND || !v) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && e.intersectionRatio > 0.55) v.play().catch(() => {}); else v.pause(); }, { threshold: [0, 0.55, 1] });
    io.observe(v); return () => io.disconnect();
  }, [video]);
  // phones: the marks under the photos follow the row
  useEffect(() => {
    const g = gal.current; if (!g) return;
    const on = () => { const w = g.clientWidth; if (w && g.scrollWidth > w + 4) setAt(Math.round(g.scrollLeft / w)); };
    g.addEventListener("scroll", on, { passive: true }); return () => g.removeEventListener("scroll", on);
  }, []);
  // 2026-12-25, phones: a gallery photo with no white ground (on a model, on a hand) fills its whole tile, like on the list cards.
  // Found from the photo's own edge: mostly not white = a photo, not a piece on white. Marked on the picture as data-fit="full".
  const shotKey = shots.map(x => x.url).join("|");
  useEffect(() => {
    const g = gal.current; if (!g) return;
    const test = (im: HTMLImageElement) => {
      if (im.dataset.fit || !im.naturalWidth) return;
      try {
        const N = 40, c = document.createElement("canvas"); c.width = N; c.height = N; const x = c.getContext("2d", { willReadFrequently: true }); if (!x) return;
        x.fillStyle = "#fff"; x.fillRect(0, 0, N, N); x.drawImage(im, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data;
        let edge = 0, on = 0; for (let i = 0; i < N; i++) for (const o of [i * 4, ((N - 1) * N + i) * 4, (i * N) * 4, (i * N + N - 1) * 4]) { edge++; if (d[o] < 236 || d[o + 1] < 236 || d[o + 2] < 236) on++; }
        im.dataset.fit = on / edge > 0.6 ? "full" : "piece";
      } catch { /* a photo the page may not read keeps its usual look */ }
    };
    const offs: (() => void)[] = [];
    g.querySelectorAll<HTMLImageElement>(".pv2-g:not(.w):not(.k):not(.box) img").forEach(im => { if (im.complete) test(im); const h = () => test(im); im.addEventListener("load", h); offs.push(() => im.removeEventListener("load", h)); });
    return () => offs.forEach(f => f());
  }, [shotKey]);
  // before the ads (batch 2): the arrival date is worked out on the visitor's own clock, and the line about what the price covers from the name
  const [eta, setEta] = useState("");
  useEffect(() => { const d = new Date(); d.setDate(d.getDate() + ETA_DAYS); setEta(d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })); }, []);
  const ctw = Number(title.match(/([\d.]+)\s*ctw?\b/i)?.[1] || 0);
  const isRing = /\bring\b/i.test(title), isBracelet = /bracelet|bangle/i.test(title);
  const frame = isRing && whole ? `Complete ring, including ${ctw ? `the ${ctw} ct of lab-grown diamonds` : "its lab-grown center diamond"}. No extra charge for the center stone.`
    : isBracelet && ctw && amount ? `${ctw} ct in all · $${Math.round(amount / ctw).toLocaleString("en-US")} per carat` : "";
  // mobile fixes (4): what is already in the bag, without the gift itself, care packages and express shipping
  const { cart } = useCart();
  const inBag = (cart?.lines || []).filter(l => !l.attributes.some(x => x.key === "Gift") && !l.handle.startsWith("care-package") && l.handle !== "express-shipping-3-5-days").reduce((t, l) => t + l.price * l.quantity, 0);
  const withThis = inBag + amount;
  const toTile = (k: number) => { const g = gal.current; if (g) g.scrollTo({ left: k * g.clientWidth, behavior: "smooth" }); };
  const filmTile = video ? <div key="film" className="pv2-g k pv2-film"><video ref={vid} src={`${video}#t=0.6`} muted loop playsInline preload="metadata" onMouseEnter={FILM_SECOND ? undefined : e => { e.currentTarget.play().catch(() => {}); }} onMouseLeave={FILM_SECOND ? undefined : e => e.currentTarget.pause()} onClick={e => { const v = e.currentTarget; if (v.paused) v.play().catch(() => {}); else v.pause(); }} /><small>Film</small></div> : null;
  return (
    <section className="pv2">
      <p className="pv2-crumb">{crumb.map((c, i) => <span key={i}>{i > 0 && <i>›</i>}{c.href ? <Link href={c.href}>{c.label}</Link> : <b>{c.label}</b>}</span>)}</p>
      <div className="pv2-grid">
        <div className="pv2-gal" ref={gal}>
          {shots.map((im, i) => {
            const photo = im.url === worn || HAND.test(im.url);
            const src = photo ? im.url : photoSrc(im.url, 1000, im.alt);
            return (
              <div key={im.url} className={`pv2-g${photo ? " w" : dark ? " k" : ""}`}>
                <Image src={src} alt={im.alt} fill priority={i < 4} sizes="(max-width:900px) 86vw, 34vw" quality={78} unoptimized={!photo && isCleaned(src)} />
                {im.url === worn && <small>Worn</small>}
                {FILM_SECOND && i === 0 && filmTile && <button type="button" className="pv2-chip" onClick={() => toTile(1)}>▶ Film</button>}
              </div>
            );
          }).flatMap((tile, i) => FILM_SECOND && i === 0 && filmTile ? [tile, filmTile] : [tile])}
          {(!FILM_SECOND || !shots.length) && filmTile}
          {boxPic && <div className="pv2-g box"><Image src={boxPic.src} alt={boxPic.alt} fill sizes="(max-width:900px) 86vw, 34vw" quality={78} /><small>How it arrives</small></div>}
        </div>
        {FILM_SECOND && nTiles > 1 && <div className="pv2-dots" aria-hidden="true">{Array.from({ length: nTiles }, (_, k) => k === filmAt ? <i key={k} className={`f${k === at ? " on" : ""}`}>Film</i> : <i key={k} className={k === at ? "on" : ""} />)}</div>}
        <aside className={`pv2-pan${HEAD_STARS_FIRST ? " hs1" : ""}`} ref={pan}>
          {steps}
          {one && <p className="pv2-one"><span>One of One</span></p>}
          {HEAD_STARS_FIRST ? <>
            <div className="pv2-rate"><Link href="/#reviews" className="pv2-stars"><b aria-hidden="true">★★★★★</b><strong>{RATING}</strong><u>{REVIEWS} reviews</u></Link>{actions && <span className="pv2-act">{actions}</span>}</div>
            <div className="pv2-top"><h1>{title}</h1></div>
          </> : <>
            <div className="pv2-top"><h1>{title}</h1>{actions && <span className="pv2-act">{actions}</span>}</div>
            {/* 2026-12-25 (chosen on /lab/audit.html: rating "A · plain line under the name") */}
            <Link href="/#reviews" className="pv2-stars"><b aria-hidden="true">★★★★★</b><span>{RATING} · {REVIEWS} reviews</span></Link>
          </>}
          {sub.length > 0 && <p className="pv2-sub"><i />{sub.join(" · ")}</p>}
          <div className="pv2-price">{off > 0 && <span className="pv2-tag">{off}% off</span>}{price}{note && <p>{note}</p>}</div>
          {/* 2026-12-25, before the ads (batch 2): what the price covers, and the free gift when the piece is over the gift line (gift box "B · butter card") */}
          {frame && <p className="pv2-frame">{frame}</p>}
          {/* gift A (2026-12-25 night): green-edged card, "Free with this piece", the price struck. The butter card before it: <b>Your free gift: {GIFT_NAME}</b><small>This piece is over $1,500, so they are included.</small> */}
          {/* 2026-12-26 (mobile fixes, 4): the gift card tells the truth about the bag. A piece of $1,500 or more brings the studs by itself; a smaller piece
              shows how far the bag (what is in it now, plus this piece) is from the gift, with a progress line, and says "unlocked" only when it gets there. */}
          {amount >= GIFT_MIN ? (HEAD_STARS_FIRST
            ? <div className="pv2-gift ga g5"><span className="pv2-gtag">Free gift</span><span className="pv2-gpic">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={GIFT_PIC.replace("width=240", "width=480")} alt="" /></span><div><b>{GIFT_NAME}</b><small>White gold. Added to your bag with this piece.</small></div><span className="pv2-gfree"><strong>Free</strong><s>$419</s></span></div>
            : <div className="pv2-gift ga">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={GIFT_PIC} alt="" /><div><b>Free with this piece</b><small>{GIFT_NAME}, white gold</small></div><span className="pv2-gfree">Free<s>$419</s></span></div>)
            : amount > 0 && <div className={`pv2-gift ga gp${withThis >= GIFT_MIN ? " on" : ""}`}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={GIFT_PIC} alt="" /><div><b>{withThis >= GIFT_MIN ? "Add this piece and your free 1 ct diamond studs are unlocked" : <>You’re ${Math.ceil(GIFT_MIN - withThis).toLocaleString("en-US")} away from free 1 ct diamond studs</>}</b><small>{inBag > 0 ? "Counting your bag and this piece" : "With this piece in your bag"} · free over ${GIFT_MIN.toLocaleString("en-US")}</small><i className="pv2-gbar"><em style={{ width: `${Math.min(100, Math.round((withThis / GIFT_MIN) * 100))}%` }} /></i></div></div>}
          {weight}
          {rows.length > 0 && (
            <div className="pv2-rows">
              {rows.map(r => (
                <div key={r.id} className={`pv2-row${open === r.id ? " open" : ""}`}>
                  <button type="button" className="pv2-rh" aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? "" : r.id)}>
                    <span className={`pv2-ico${r.sw ? " m" : ""}`} style={r.sw ? { ["--m" as string]: r.sw } : undefined}>{r.sw ? "" : r.ico || ""}</span>
                    <span className="pv2-rt"><small>{r.label}</small><b>{r.value}</b></span>
                  </button>
                  <div className="pv2-rb">{r.body}</div>
                </div>
              ))}
            </div>
          )}
          {extra}
          <div className="pv2-cta" ref={ctaRef}>{cta}{appt}</div>
          <UnderButton gift={amount >= GIFT_MIN} />
          {/* 2026-12-25, before the ads (batch 2): when it arrives (his rule: 3 weeks from the order), and the grading-report line with the two labs' own marks */}
          {eta && <p className="pv2-eta"><i />Order today, arrives by {eta}</p>}
          {/* the four small drawings that were here say the same as the checks above, so they are off: <div className="pv2-trust">{trust}</div> */}
          {false && <div className="pv2-trust">{trust}</div>}
          <p className="pv2-cert"><span>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand/labs/igi.png" alt="IGI" />{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/brand/labs/gia.png" alt="GIA" /></span>Every diamond comes with its own IGI or GIA grading report.</p>
          <div className="pv2-acc">
            {acc.map((a, i) => (
              <div key={a.title} className={accOpen === i ? "open" : ""}>
                <button type="button" aria-expanded={accOpen === i} onClick={() => setAccOpen(accOpen === i ? -1 : i)}>{a.title}</button>
                <div className="pv2-ab">{a.body}</div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
