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

export type StageRow = { id: string; label: string; value: string; body: React.ReactNode; sw?: string; ico?: string };
type Pic = { url: string; alt: string };
const HAND = /NS-\d+-\d+-\d+-1\.(jpe?g|png|webp)/i; // the supplier's own hand photo: shown as a photo, not as a cut-out piece

export default function ProductStage({ crumb, title, sub, pics, worn, dark, video, boxPic, steps, price, off, note, weight, rows, extra, cta, appt, actions, trust, acc, onCta }: {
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
                <Image src={src} alt={im.alt} fill priority={i === 0} sizes="(max-width:900px) 86vw, 34vw" quality={78} unoptimized={!photo && isCleaned(src)} />
                {im.url === worn && <small>Worn</small>}
              </div>
            );
          })}
          {video && <div className="pv2-g k"><video src={`${video}#t=0.6`} muted loop playsInline preload="metadata" onMouseEnter={e => { e.currentTarget.play().catch(() => {}); }} onMouseLeave={e => e.currentTarget.pause()} onClick={e => { const v = e.currentTarget; if (v.paused) v.play().catch(() => {}); else v.pause(); }} /><small>Film</small></div>}
          {boxPic && <div className="pv2-g box"><Image src={boxPic.src} alt={boxPic.alt} fill sizes="(max-width:900px) 86vw, 34vw" quality={78} /><small>How it arrives</small></div>}
        </div>
        <aside className="pv2-pan" ref={pan}>
          {steps}
          <div className="pv2-top"><h1>{title}</h1>{actions && <span className="pv2-act">{actions}</span>}</div>
          {sub.length > 0 && <p className="pv2-sub"><i />{sub.join(" · ")}</p>}
          <div className="pv2-price">{off > 0 && <span className="pv2-tag">{off}% off</span>}{price}{note && <p>{note}</p>}</div>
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
          <div className="pv2-trust">{trust}</div>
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
