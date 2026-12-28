"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { reviews } from "@/lib/data";
import Stars from "./Stars";

/* Home · films of the rings on the hand + the reviews (approved 2026-12-19 on /lab/films-reviews.html: films above, "Moving row",
   ground "Fade to white", heading with stars, green stars, cards with photo). The seven films are his own (public/media/hercarats/hand-N.mp4),
   silent and looping, in a row that drifts sideways; under them a small centred heading and the review cards.
   The section before this (heading on the left with arrows, cards only, no films) is kept whole in Reviews.old.tsx.txt. */
const FILMS = [1, 2, 3, 4, 5, 6, 7];

/* The row of hand films: it drifts to the left for ever (the films repeat), and a finger or the mouse can drag it either way; after a drag
   it glides on and settles back into its slow drift. Up and down swipes still scroll the page. Only the films on screen play. */
const COPIES = 3;
function FilmRow() {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = row.current; if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let unit = 0, x = 0, vel = 0, base = 0, drag = false, lastX = 0, lastT = 0, raf = 0, prev = 0, seen = false;
    const measure = () => { const gap = parseFloat(getComputedStyle(el).columnGap) || 0; unit = (el.scrollWidth + gap) / COPIES; base = still ? 0 : -unit / 46; };
    const paint = () => { if (unit) { x = x % unit; if (x > 0) x -= unit; } el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; };
    const tick = (t: number) => {
      raf = 0;
      const dt = prev ? Math.min(0.05, (t - prev) / 1000) : 0; prev = t;
      if (!drag) { vel += (base - vel) * Math.min(1, dt * 2.2); x += vel * dt; paint(); }
      if (seen) raf = requestAnimationFrame(tick);
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      drag = true; lastX = e.clientX; lastT = e.timeStamp; vel = 0;
      try { el.setPointerCapture(e.pointerId); } catch {}
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - lastX, dt = (e.timeStamp - lastT) / 1000;
      if (dt > 0) vel = 0.7 * (dx / dt) + 0.3 * vel;
      x += dx; lastX = e.clientX; lastT = e.timeStamp; paint();
    };
    const up = (e: PointerEvent) => {
      if (!drag) return;
      drag = false;
      if (e.timeStamp - lastT > 90) vel = 0;
      vel = Math.max(-3200, Math.min(3200, vel));
    };
    measure(); paint();
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("lostpointercapture", up);
    const noDrag = (e: Event) => e.preventDefault(); el.addEventListener("dragstart", noDrag);
    const ro = new ResizeObserver(measure); ro.observe(el);
    // run only while the row is near the screen
    const near = new IntersectionObserver(([e]) => { seen = e.isIntersecting; prev = 0; if (seen && !raf) raf = requestAnimationFrame(tick); }, { rootMargin: "200px 0px" });
    near.observe(el.parentElement || el);
    // only the films on screen play
    const play = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) { v.muted = true; v.play().catch(() => {}); } else v.pause();
    }), { rootMargin: "0px 160px" });
    el.querySelectorAll("video").forEach(v => play.observe(v));
    return () => {
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("lostpointercapture", up);
      el.removeEventListener("dragstart", noDrag);
      ro.disconnect(); near.disconnect(); play.disconnect(); if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="rvf-row drag" ref={row}>
      {Array.from({ length: COPIES }).flatMap((_, c) => FILMS.map(n => (
        <div className="rvf-fm" key={`${c}-${n}`}><video src={`/media/hercarats/hand-${n}.mp4`} poster={`/media/hercarats/hand-${n}.jpg`} muted loop playsInline preload="none" /></div>
      )))}
    </div>
  );
}

/* 2026-12-28 (chosen on the "customer photos" page: "3"): his customers' own photos sit between the review cards in the two moving rows,
   each shown whole. The files are in /public/media/couples; the numbers are each photo's width and height.
   To go back to the rows of cards alone: set PHOTOS_BETWEEN to false. */
const PHOTOS_BETWEEN = true;
const COUPLES: [number, number][] = [[461,462],[461,462],[461,578],[461,462],[461,462],[461,462],[461,616],[461,476],[461,527],[461,462],[461,462],[461,462],[461,578],[461,578],[461,462],[461,660],[461,578],[461,380],[461,462],[461,462],[461,462],[461,616],[461,616],[461,492],[461,462]];

/* cards={false}: only the row of hand films (used on product pages since 2026-12-20, in place of "You may also like"). */
type Rv = { img: string; text: string; name: string; city: string; product: string };
/* list: the reviews to show (product pages pass the real ones); without it, the home page's own list. */
export default function Reviews({ cards = true, list }: { cards?: boolean; list?: Rv[] }) {
  const all: Rv[] = list || reviews;
  return (
    <section className="rvf" id="reviews" aria-label="Reviews">
      {/* 2026-12-20 night: the row of films never runs out and can be dragged from side to side (FilmRow below). The row before this drifted by a
          CSS animation alone and could not be dragged; on his iPhone it showed empty. To get it back: render
          <div className="rvf-row">{[...FILMS, ...FILMS].map((n, i) => (<div className="rvf-fm" key={i}><video src=... poster=... muted loop playsInline autoPlay preload="metadata" /></div>))}</div>
          in place of <FilmRow />. */}
      <div className="rvf-films" aria-hidden="true"><FilmRow /></div>
      {cards && (<>
      <div className="rvf-head"><div className="rvf-sum"><Stars /><span className="rvf-tag">Reviews</span></div><h2>Worn lightly, loved loudly</h2></div>
      {/* 2026-12-19 night: "6 · Two moving rows" from /lab/reviews-ways.html: text cards with a small round face, in two rows that drift
          in opposite directions. The row of photo cards before this is kept whole in Reviews.cards.old.tsx.txt. */}
      <div className={`rvm${PHOTOS_BETWEEN ? " mix" : ""}`}>
        {[all.slice(0, Math.ceil(all.length / 2)), all.slice(Math.ceil(all.length / 2))].map((half, k) => (
          <div className={`rvm-row${k ? " b" : ""}`} key={k}>
            {[...half, ...half].flatMap((r, i) => {
              const cardEl = (
              <article className="rvm-c" key={i} aria-hidden={i >= half.length}>
                <Stars />
                <p>“{r.text}”</p>
                <div className="rvm-by"><span className={`rvm-face${r.img ? "" : " ini"}`}>{r.img ? <Image src={r.img} alt="" fill sizes="40px" quality={70} /> : r.name.charAt(0)}</span><div className="rvm-who"><b>{r.name}</b><span>{r.city}</span><em>{r.product}</em></div></div>
              </article>);
              if (!PHOTOS_BETWEEN) return [cardEl];
              /* a customer photo after every card: the first row takes the odd photos, the second the even ones, so the same photo is never in both rows.
                 The photos stand on their own: none belongs to the review beside it. */
              const n = ((i % half.length) * 2 + k) % COUPLES.length;
              // eslint-disable-next-line @next/next/no-img-element
              return [cardEl, <img key={`p${i}`} className="rvm-ph" src={`/media/couples/couple-${String(n + 1).padStart(2, "0")}.jpg`} width={COUPLES[n][0]} height={COUPLES[n][1]} alt="" aria-hidden={i >= half.length} loading="lazy" draggable={false} />];
            })}
          </div>
        ))}
      </div>
      </>)}
    </section>
  );
}
