"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import WishHeart from "@/components/WishHeart";
import ViewBy from "@/components/ViewBy";
import type { ReelItem } from "@/lib/shopify";

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const MATS = ["#F7D3DA", "#F7E9A8", "#DCEBF4", "#DDE6CF", "#EFC5CA", "#E4E8EC"];
type Mood = { at: number; img: string; tag: string; l1: string; l2: string };
const MOODS: Mood[] = [
  { at: 4, img: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261021_005300_520e34ad-6539-4260-82ac-59d4202aeb20.png", tag: "Ready to ship", l1: "Pack light.", l2: "Wear the yellow." },
  { at: 11, img: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261018_013055_5d071409-989e-4bfe-9770-4fbaf0874ed1.png", tag: "In stock now", l1: "Ask tonight.", l2: "Not in six weeks." },
];

/* Ready to Ship · design C ("night & day"): the black films stay black and dramatic, each card carries a thin band and a tag in one of
   our colours, and two fashion blocks break the grid. The film plays on hover (desktop) or when the card is in view (phone). */
/* Shopify's CDN resizes on the fly: the supplier's photos are multi-megabyte PNGs, a card needs ~600px */
const sized = (u: string | null | undefined, w: number) => !u ? "" : u.includes("cdn.shopify.com") ? `${u}${u.includes("?") ? "&" : "?"}width=${w}` : u;

/* Only ONE film plays at a time. The supplier's films are big and come from a slow server; letting every card in view play at once froze
   the page.
   2026-12-20, repaired (the version before is in RtsGrid.before-fix.old.tsx.txt). What was wrong:
   1. Every film opens on a black frame, and the film was shown the moment it began: photo, a black flash, then the film. Now a film starts a
      little way in (START) and is shown only once it is really moving past that point.
   2. A film that stopped was thrown away, so coming back to a card downloaded it again from the slow server, and the card snapped back to its
      photo. Now a stopped film just pauses where it is; the three most recent stay in the page and only older ones are let go.
   3. Nothing showed that a film was on its way. Now the play sign turns while it arrives. */
const START = 0.6;
let current: HTMLVideoElement | null = null;
const kept: HTMLVideoElement[] = [];
function unload(v: HTMLVideoElement | null) { if (!v) return; v.pause(); if (v.getAttribute("src")) { v.removeAttribute("src"); v.load(); } const i = kept.indexOf(v); if (i >= 0) kept.splice(i, 1); if (current === v) current = null; }
function stopFilm(v: HTMLVideoElement | null) { if (!v) return; v.pause(); if (current === v) current = null; v.dispatchEvent(new Event("rts-stop")); }
function startFilm(v: HTMLVideoElement) {
  if (current && current !== v) stopFilm(current);
  current = v; const i = kept.indexOf(v); if (i >= 0) kept.splice(i, 1); kept.push(v);
  while (kept.length > 3) unload(kept[0]);
  if (!v.getAttribute("src") && v.dataset.src) { v.preload = "auto"; v.src = v.dataset.src; }
  v.muted = true; v.play().catch(() => {});
}

/* Phones, 2026-12-20 night: when a film plays. Before, every card decided for itself ("I am 75% in view, so I start in 700 ms"); with two
   cards in a row and four on screen they all asked at once, each stopped the other, and four loading signs turned while nothing played.
   Now the page decides, by one rule:
   - nothing starts while the page is moving;
   - 350 ms after the scrolling stops, the one card that is whole on screen and nearest the middle plays (the left one of a pair);
   - it keeps playing until it is more than half off the screen, or until another card is chosen after the next stop.
   The rule before this is in git (commit 283ece6): an IntersectionObserver in each card. */
type Entry = { el: HTMLElement; vid: HTMLVideoElement; go: () => void; halt: () => void };
const cards = new Set<Entry>();
let chosen: Entry | null = null, settle: ReturnType<typeof setTimeout> | null = null, wired = false;
function choose() {
  const vh = window.innerHeight, mid = vh * 0.46;
  let best: Entry | null = null, bestD = Infinity;
  cards.forEach(c => {
    const r = c.el.querySelector(".rts-media")?.getBoundingClientRect(); if (!r || !r.height) return;
    if (r.top < 56 || r.bottom > vh) return; // the picture must be whole on screen, clear of the top bar
    const d = Math.abs((r.top + r.bottom) / 2 - mid) + r.left / 1000; // the left card wins a tie
    if (d < bestD) { bestD = d; best = c; }
  });
  if (best === chosen) return;
  if (chosen) chosen.halt();
  chosen = best;
  if (best) (best as Entry).go();
}
function onMove() {
  if (settle) clearTimeout(settle);
  if (chosen) { // let go of a film that has mostly left the screen, even while the page is still moving
    const r = chosen.el.querySelector(".rts-media")?.getBoundingClientRect(), vh = window.innerHeight;
    if (!r || Math.min(r.bottom, vh) - Math.max(r.top, 0) < r.height / 2) { chosen.halt(); chosen = null; }
  }
  settle = setTimeout(choose, 350);
}
function join(c: Entry) {
  cards.add(c);
  if (!wired) { wired = true; window.addEventListener("scroll", onMove, { passive: true }); window.addEventListener("resize", onMove); }
  if (settle) clearTimeout(settle); settle = setTimeout(choose, 700);
}
function leave(c: Entry) {
  cards.delete(c); if (chosen === c) chosen = null;
  if (!cards.size && wired) { wired = false; window.removeEventListener("scroll", onMove); window.removeEventListener("resize", onMove); if (settle) clearTimeout(settle); }
}

const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !/[?&]phone=1/.test(window.location.search); // ?phone=1 lets a computer try the phone rule

function Card({ it, k }: { it: ReelItem; k: number }) {
  const v = useRef<HTMLVideoElement>(null), box = useRef<HTMLAnchorElement>(null), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [shown, setShown] = useState(false); // the photo stays until the film is really moving — never a black square
  const [playing, setPlaying] = useState(false), [asked, setAsked] = useState(false), [got, setGot] = useState(false);
  const go = (vid: HTMLVideoElement) => { setAsked(true); startFilm(vid); };
  const halt = (vid: HTMLVideoElement | null) => { setAsked(false); stopFilm(vid); };
  const later = (fn: () => void, ms: number) => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(fn, ms); };
  const cancel = () => { if (timer.current) clearTimeout(timer.current); timer.current = null; };
  useEffect(() => {
    const el = box.current, vid = v.current; if (!el || !vid) return;
    if (finePointer()) return () => { cancel(); unload(vid); };
    // phones: one chooser for the whole page decides which film plays (see "phones" above)
    const me: Entry = { el, vid, go: () => go(vid), halt: () => halt(vid) };
    const stopped = () => setAsked(false);
    vid.addEventListener("rts-stop", stopped);
    join(me);
    return () => { leave(me); vid.removeEventListener("rts-stop", stopped); cancel(); unload(vid); };
  }, []);
  // 2026-12-20, the card in our language (chosen on /lab/rts-design.html: "1 · Ice card, black window", film plays on hover, four in a row).
  // The card before this one is whole in RtsGrid.before-redesign.old.tsx.txt.
  const m = it.title.match(/^(.*?)(?:\s·\s|,\s)([\d.]+\s?ct)$/i);
  const ct = m ? m[2] : "";
  const metal = (it.title.match(/(Yellow|White|Rose) gold/i) || [""])[0];
  const rest = (m ? m[1] : it.title).replace(/^Lab Grown /i, "").replace(/ in 14K \w+ Gold$/i, "").replace(/^(Yellow|White|Rose) gold /i, "");
  const off = it.compare && it.compare > it.price ? Math.round((1 - it.price / it.compare) * 100) : 0;
  return (
    <Link ref={box} href={`/products/${it.handle}`} className="rts-card rc2" style={{ ["--mat" as string]: MATS[k % MATS.length] }}
      onMouseEnter={() => { if (!finePointer()) return; const vid = v.current; if (vid) later(() => go(vid), 220); }} onMouseLeave={() => { if (!finePointer()) return; cancel(); halt(v.current); }}>
      <div className="rts-media">
        {off > 0 && <span className="rts-tag">{off}% off</span>}
        <span className="rts-heart" onClick={e => e.preventDefault()}><WishHeart item={{ handle: it.handle, title: it.title, image: it.image || "", price: it.price, compareAt: it.compare || null }} /></span>
        {/* the still is asked for at once (it is ~40 KB) and fades in when it has arrived: waiting for the browser's lazy loading left black tiles that popped in while scrolling */}
        {it.image && <img src={sized(it.image, 640)} alt={it.title} loading="eager" fetchPriority={k < 6 ? "high" : "low"} decoding="sync" className={got ? "in" : ""} ref={el => { if (el && el.complete && el.naturalWidth && !got) setGot(true); }} onLoad={() => setGot(true)} />}
        {it.video && <video ref={v} className={shown ? "on" : ""} data-src={it.video} muted playsInline preload="none"
          onLoadedMetadata={e => { const x = e.currentTarget; if (x.currentTime < START && (!x.duration || x.duration > START + 1)) x.currentTime = START; }}
          onTimeUpdate={e => { const x = e.currentTarget; if (!shown && !x.paused && x.currentTime >= START + 0.05) setShown(true); }}
          onEnded={e => { const x = e.currentTarget; x.currentTime = START; if (current === x) x.play().catch(() => {}); }}
          onPlaying={() => setPlaying(true)} onPause={() => { setPlaying(false); setShown(false); }} onEmptied={() => { setShown(false); setPlaying(false); }} />}
        {it.video && !(shown && playing) && <span className={`rts-play${asked && !shown ? " busy" : ""}`} aria-hidden="true" onClick={e => { e.preventDefault(); if (v.current) go(v.current); }}><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>}
      </div>
      <div className="rts-txt"><b>{rest}</b><span className="rts-sub"><i />In stock{ct ? ` · ${ct}` : ""}{metal ? ` · ${metal}` : ""}</span><span className="rts-price"><span>{usd(it.price)}</span>{off > 0 && <s>{usd(it.compare as number)}</s>}</span></div>
    </Link>
  );
}

export default function RtsGrid({ initial, hasNext: h0, cursor: c0, type, sort: s0 }: { initial: ReelItem[]; hasNext: boolean; cursor: string | null; type: string; sort: string }) {
  const [items, setItems] = useState(() => initial.filter((it, k) => initial.findIndex(x => x.handle === it.handle) === k)), [hasNext, setHasNext] = useState(h0), [cursor, setCursor] = useState(c0), [busy, setBusy] = useState(false), [sort, setSort] = useState(s0);
  const inflight = useRef(false), end = useRef<HTMLDivElement>(null);
  const load = async (after: string | null, s = sort, append = true) => {
    if (inflight.current) return; inflight.current = true; setBusy(true);
    const r = await fetch(`/api/reel?first=24&sort=${s}${type ? `&type=${type}` : ""}${after ? `&after=${encodeURIComponent(after)}` : ""}`).then(x => x.json()).catch(() => null);
    if (r) {
      setItems(x => { if (!append) return r.items; const seen = new Set(x.map(i => i.handle)); return [...x, ...r.items.filter((i: ReelItem) => !seen.has(i.handle))]; });
      setHasNext(r.hasNext); setCursor(r.cursor);
    }
    inflight.current = false; setBusy(false);
  };
  // the next page loads by itself when the end of the grid comes near (the button stays as a fallback)
  useEffect(() => {
    const el = end.current; if (!el || !hasNext) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) load(cursor); }, { rootMargin: "900px 0px" });
    io.observe(el); return () => io.disconnect();
  }, [cursor, hasNext]); // eslint-disable-line react-hooks/exhaustive-deps
  const cells: React.ReactNode[] = [];
  items.forEach((it, k) => {
    const m = MOODS.find(x => x.at === k);
    if (m) cells.push(<div key={"m" + k} className="rts-mood"><img src={m.img} alt="" loading="lazy" /><div><small>{m.tag}</small><h3>{m.l1}<em>{m.l2}</em></h3></div></div>);
    cells.push(<Card key={it.handle} it={it} k={k} />);
  });
  return (
    <section className="rts-grid-wrap" id="results">
      <div className="wrap">
        <div className="rts-head"><h2>The collection</h2><ViewBy />
          <label className="dsort">Sort<select value={sort} onChange={e => { setSort(e.target.value); load(null, e.target.value, false); }}>
            <option value="new">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
          </select></label>
        </div>
        <div className="rts-grid">{cells}</div>
        <div ref={end} aria-hidden="true" />
        {hasNext && <div className="dmore"><button type="button" onClick={() => load(cursor)} disabled={busy}>{busy ? "Loading…" : "Show more"}</button></div>}
      </div>
    </section>
  );
}
