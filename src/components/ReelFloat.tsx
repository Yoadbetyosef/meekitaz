"use client";
/* Home · Ready to ship on the black screen (approved 2026-12-19, "One at a time"): the films float with no card and no frame, one large in the
   middle, the next and the last waiting small at the sides; they change every few seconds. A small title sits at the side; the name and price of
   the piece in front sit under it. The fan version is still whole in ReelHand.tsx.

   2026-12-20, repaired (the version before is in ReelFloat.before-fix.old.tsx.txt). What was wrong:
   1. Every film opens on a black frame. A waiting film rested on that frame, so the right side looked empty, and each film that came to the
      front began black and then popped in. Now a film rests on, and starts from, a frame a little way in (START), and its still picture
      lies under it, so there is always something to see while a film is still arriving.
   2. A film that had not arrived in time was brought to the front anyway. Now the front moves only to a film that is ready (it may skip one);
      if none is ready the film in front simply keeps playing.
   3. Ten players lived in the page at once and three began downloading with the home page. Now there are five at most (front, the next three,
      the last one) and none before the section is near the screen. */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Item = { handle: string; title: string; price: number; video?: string; image?: string; detail: string };
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const EVERY = 3500; // ms between films
const START = 0.6;  // seconds: past the black opening frame of the films
const still = (u?: string) => !u ? "" : /cdn\.shopify\.com/.test(u) && !/[?&]width=/.test(u) ? `${u}${u.includes("?") ? "&" : "?"}width=900` : u;

export default function ReelFloat({ items }: { items: Item[] }) {
  const [front, setFront] = useState(0);
  const [near, setNear] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  const frontRef = useRef(0);
  const n = items.length;
  const rel = (k: number) => (k - front + n) % n;
  const mounted = (k: number) => { if (!near) return false; const r = rel(k); return r <= 3 || r === n - 1; };

  // a film is ready when it can play straight through and is not in the middle of a jump
  const ready = (k: number) => { const v = vids.current[k]; return !items[k].video || (!!v && v.readyState >= 3 && !v.seeking); };
  // make a waiting film fetch itself (phones ignore preload, so a muted play-then-pause makes them do it)
  const warm = (k: number) => {
    const v = vids.current[k]; if (!v || v.readyState >= 3) return;
    if (v.networkState === 0 || v.readyState === 0) v.load();
    v.play().then(() => { if (k !== frontRef.current) v.pause(); }).catch(() => {});
  };
  const rest = (v: HTMLVideoElement) => { if (v.currentTime < START && (!v.duration || v.duration > START + 1)) v.currentTime = START; };

  // players exist only once the section is within a few screens of the view (a plain measure on scroll: the section sits in a pinned,
  // clipped screen, where an observer with a margin proved unreliable)
  useEffect(() => {
    const el = ref.current; if (!el || near) return;
    const check = () => { if (!el.getClientRects().length) return; /* hidden (phones, 2026-12-25): no players, no films fetched */ const r = el.getBoundingClientRect(), vh = window.innerHeight; if (r.top < vh * 4 && r.bottom > -vh * 4) setNear(true); };
    check();
    window.addEventListener("scroll", check, { passive: true }); const t = setInterval(check, 1500);
    return () => { window.removeEventListener("scroll", check); clearInterval(t); };
  }, [near]);

  // move to the next film every few seconds — only while the block is on screen, never under reduced motion
  useEffect(() => {
    if (n < 2 || !near || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setInterval> | null = null;
    const deal = () => {
      const f = frontRef.current;
      for (let s = 1; s <= 3; s++) if (ready((f + s) % n)) { setFront((f + s) % n); return; }
      warm((f + 1) % n); // nothing has arrived yet: the film in front keeps playing
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { warm(frontRef.current); if (!timer) timer = setInterval(deal, EVERY); }
      else if (timer) { clearInterval(timer); timer = null; }
    }, { threshold: 0.35 });
    if (ref.current) io.observe(ref.current);
    return () => { io.disconnect(); if (timer) clearInterval(timer); };
  }, [n, near]); // eslint-disable-line react-hooks/exhaustive-deps

  // only the film in front plays, from where it rests; the others are stills
  useEffect(() => {
    frontRef.current = front;
    vids.current.forEach((v, k) => {
      if (!v) return;
      if (k === front) { rest(v); v.play().catch(() => {}); }
      else v.pause();
    });
    warm((front + 1) % n); warm((front + 2) % n);
  }, [front, n, near]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = items[front];
  const posOf = (k: number) => { const r = rel(k); return r <= 2 ? String(r) : r === n - 1 ? "m1" : r === n - 2 ? "m2" : "h"; };

  return (
    <section className="rf" aria-label="Ready to Ship" ref={ref}>
      <div className="rf-deck" aria-hidden="true">
        {items.map((it, k) => (
          <Link key={it.handle} href={`/ready-to-ship#${it.handle}`} className="rf-film" data-pos={posOf(k)} tabIndex={-1}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {it.image && <img src={still(it.image)} alt="" loading={near ? "eager" : "lazy"} decoding="async" />}
            {it.video && mounted(k) && (
              <video ref={el => { vids.current[k] = el; }} src={it.video} muted playsInline preload="auto"
                onLoadedMetadata={e => rest(e.currentTarget)}
                onEnded={e => { const v = e.currentTarget; v.currentTime = START; if (k === frontRef.current) v.play().catch(() => {}); }} />
            )}
          </Link>
        ))}
      </div>
      <div className="rf-side">
        <p className="rf-eye"><i />In stock</p>
        <h2 className="rf-h">Ready to ship.</h2>
        <Link href="/ready-to-ship" className="rf-btn">Shop in-stock jewelry <span aria-hidden="true">&rarr;</span></Link>
      </div>
      <p className="rf-cap" aria-live="polite" key={cur.handle}><b>{cur.title}</b><em>{usd(cur.price)}</em></p>
    </section>
  );
}
