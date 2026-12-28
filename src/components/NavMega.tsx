"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { categories } from "@/lib/data";
import { cutFor } from "@/lib/cutouts";
import { RING_STYLES, RING_METALS } from "@/lib/ringfilters";
import { NAV_PICKS } from "@/lib/navPicks";

/* 2026-12-23 (chosen on /lab/nav-hover.html: "1 · The sheet"). With the pointer on a name in the top bar, a frosted sheet opens under the bar
   with that category's shortcuts: its pictures (shapes or styles), columns of filters, the metals, three pieces, and a button to the whole page.
   The name itself stays a link to the category page. Computers only (the names are not in the bar on phones).
   A shortcut leads to the category page with that filter where the page has it, and to the search where it does not (search understands
   "3 carat engagement ring", "earrings under 500", "oval necklace"). Set NAV_MEGA in Nav.tsx to false to switch the sheet off. */
/* 2026-12-23, later: Yoad chose the lettering (the site's mono, in capitals), a photo for every shortcut circle of the categories that had none
   (Bracelets, Fancy colors, One of One, Ready to ship — which now has a sheet too) and the three pieces of every sheet, on /lab/nav-picks.html.
   His choices are in src/lib/navPicks.ts. NMG_MONO = false returns the lettering to the sans; NMG_PICKS = false returns the three pieces to the
   first results of the "top" search and the photo circles to plain columns (the old columns are kept below as "plain"). */
const NMG_MONO = true;
const NMG_PICKS = true;
type Pic = { label: string; href: string; src: string; s: number };
type Col = { title: string; items: { label: string; href: string }[] };
type Slot = { label: string; href: string };
type Menu = { pics?: { title: string; items: Pic[] }; photos?: { title: string; items: Slot[] }; plain?: Col[]; cols: Col[]; metals?: (m: string) => string; top?: string; all: string };

const q = (s: string) => `/search?q=${encodeURIComponent(s)}`;
const pics = (slug: string, href: (label: string) => string): Pic[] => (categories.find(c => c.slug === slug)?.styles ?? []).map(st => { const c = cutFor(st.img); return { label: st.label, href: href(st.label), src: c?.src || st.img, s: Math.min(1.9, c?.s || 1) }; });
const SHAPES8 = ["Round", "Oval", "Cushion", "Emerald", "Pear", "Princess", "Radiant", "Heart"];
// 2026-12-28: shape, budget, metal and style lead to the category page with a real filter (catQuery in ringfilters.ts), not to a text search.
const shapeCol = (slug: string): Col => ({ title: "Shape", items: SHAPES8.map(s => ({ label: s, href: `/${slug}?shape=${s}` })) });
const budgetCol = (slug: string, steps: number[]): Col => ({ title: "Budget", items: steps.map(n => ({ label: `Under $${n.toLocaleString("en-US")}`, href: `/${slug}?max=${n}` })) });
const sty = (slug: string, label: string) => `/${slug}?style=${encodeURIComponent(label)}`;
const metalOf = (slug: string) => (m: string) => `/${slug}?metal=${encodeURIComponent(m)}`;
const R = "/engagement-rings";
export const MEGA: Record<string, Menu> = {
  "/engagement-rings": {
    pics: { title: "Shape", items: pics("engagement-rings", l => `${R}?style=${encodeURIComponent(l)}`) },
    cols: [
      { title: "Setting", items: RING_STYLES.map(s => ({ label: s.label, href: `${R}?look=${encodeURIComponent(s.label)}` })) },
      { title: "Carat", items: [1, 1.5, 2, 3, 4, 5].map(n => ({ label: `${n} ct`, href: q(`${n} carat engagement ring`) })) },
      { title: "Budget", items: [{ label: "Under $1,500", href: `${R}?max=1500` }, { label: "$1,500 to $2,500", href: `${R}?min=1500&max=2500` }, { label: "$2,500 to $5,000", href: `${R}?min=2500&max=5000` }, { label: "$5,000 and up", href: `${R}?min=5000` }] },
    ],
    metals: m => `${R}?metal=${encodeURIComponent(m)}`, top: "engagement ring", all: "See all engagement rings",
  },
  "/earrings": {
    pics: { title: "Style", items: pics("earrings", l => sty("earrings", l)) },
    cols: [shapeCol("earrings"), budgetCol("earrings", [500, 1000, 2500]), { title: "Popular", items: ["Solitaire Studs", "Bezel Studs", "Halo Studs", "Bezel Hoops"].map(s => ({ label: s.charAt(0) + s.slice(1).toLowerCase(), href: sty("earrings", s) })) }],
    metals: metalOf("earrings"), top: "stud earrings", all: "See all earrings",
  },
  "/necklaces": {
    pics: { title: "Style", items: pics("necklaces", l => `/necklaces?style=${encodeURIComponent(l)}`) },
    cols: [shapeCol("necklaces"), budgetCol("necklaces", [500, 1500, 3000])],
    metals: metalOf("necklaces"), top: "pendant necklace", all: "See all necklaces",
  },
  "/bracelets": {
    photos: { title: "Style", items: [["Tennis", "Tennis"], ["Bezel tennis", "Bezel Tennis"], ["Bolo", "Bolo"], ["Bangle", "Bangle"], ["Statement", "Statement"]].map(([label, s]) => ({ label, href: sty("bracelets", s) })) },
    plain: [{ title: "Style", items: [["Tennis", "Tennis"], ["Bezel tennis", "Bezel Tennis"], ["Four-prong tennis", "Four-Prong"], ["Bolo", "Bolo"], ["Bangle", "Bangle"]].map(([label, s]) => ({ label, href: sty("bracelets", s) })) }],
    cols: [shapeCol("bracelets"), budgetCol("bracelets", [2000, 4000, 6000])],
    metals: metalOf("bracelets"), top: "tennis bracelet", all: "See all bracelets",
  },
  "/bands": {
    pics: { title: "Style", items: pics("bands", l => `/bands?style=${encodeURIComponent(l)}`) },
    cols: [shapeCol("bands"), budgetCol("bands", [1000, 2000, 3000])],
    metals: metalOf("bands"), top: "eternity band", all: "See all bands",
  },
  "/fancy-colors": {
    photos: { title: "Colour", items: ["Yellow", "Pink", "Blue", "Green"].map(c => ({ label: c, href: `/fancy-colors?color=${c}` })) },
    plain: [{ title: "Colour", items: ["Yellow", "Pink", "Blue", "Green"].map(c => ({ label: c, href: `/fancy-colors?color=${c}` })) }],
    cols: [{ title: "Piece", items: ["Rings", "Earrings", "Necklaces", "Bracelets"].map(t => ({ label: t, href: `/fancy-colors?type=${t}` })) }],
    top: "fancy pink diamond ring", all: "See all fancy colors",
  },
  "/one-of-one": {
    photos: { title: "Piece", items: ["Rings", "Earrings", "Necklaces", "Bracelets"].map(t => ({ label: t, href: `/one-of-one?style=${t}` })) },
    plain: [{ title: "Piece", items: [...["Rings", "Earrings", "Necklaces", "Bracelets"].map(t => ({ label: t, href: `/one-of-one?style=${t}` })), { label: "All pieces", href: "/one-of-one?style=all" }] }],
    cols: [],
    all: "See all One of One",
  },
  // Ready to ship had no sheet until Yoad's choices of 2026-12-23: now its four kinds of piece, each with a photo, and three pieces.
  ...(NMG_PICKS ? { "/ready-to-ship": {
    photos: { title: "Piece", items: [["Rings", "Ring"], ["Earrings", "Earrings"], ["Necklaces", "Necklace"], ["Bracelets", "Bracelet"]].map(([label, t]) => ({ label, href: `/ready-to-ship?type=${t}#results` })) },
    cols: [],
    all: "See all Ready to ship",
  } as Menu } : {}),
};

type Top = { handle: string; qs?: string; ring?: boolean; title: string; price: string; image?: { url: string } };
const topCache = new Map<string, Promise<Top[]>>();
const loadTop = (text: string) => { let p = topCache.get(text); if (!p) { p = fetch(`/api/search?q=${encodeURIComponent(text)}`).then(r => r.json()).then(j => ((j.designs || []) as Top[]).filter(d => d.image?.url).slice(0, 3)).catch(() => []); topCache.set(text, p); } return p; };
type Picked = { slots: Record<string, string>; pieces: { handle: string; title: string; price: number; image: string; ring?: boolean }[] };
const pickCache = new Map<string, Promise<Picked>>();
const loadPicks = (href: string) => { let p = pickCache.get(href); if (!p) { p = fetch(`/api/nav-picks?c=${encodeURIComponent(href)}`).then(r => r.json()).then(j => ({ slots: j.slots || {}, pieces: j.pieces || [] }) as Picked).catch(() => ({ slots: {}, pieces: [] })); pickCache.set(href, p); } return p; };
const img400 = (u: string) => `${u}${u.includes("?") ? "&" : "?"}width=400`;
const usd = (n: string | number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(+n);
const noMetal = (t: string) => t.replace(/^(Rose gold|Yellow gold|White gold|Platinum|Silver) /i, "");

export default function NavMega({ href, onEnter, onLeave, onPick }: { href: string; onEnter: () => void; onLeave: () => void; onPick: () => void }) {
  const m = MEGA[href];
  const [tops, setTops] = useState<Record<string, Top[]>>({});
  const [picks, setPicks] = useState<Record<string, Picked>>({});
  const picked = NMG_PICKS && !!NAV_PICKS[href];
  useEffect(() => { if (!picked || picks[href]) return; let live = true; loadPicks(href).then(x => { if (live) setPicks(o => ({ ...o, [href]: x })); }); return () => { live = false; }; }, [href, picked, picks]);
  const pk = picks[href];
  const needTop = !picked || (!!pk && pk.pieces.length < 3); // the search fills in only where a chosen piece has left the catalogue
  useEffect(() => { const t = m?.top; if (!needTop || !t || tops[t]) return; let live = true; loadTop(t).then(list => { if (live) setTops(x => ({ ...x, [t]: list })); }); return () => { live = false; }; }, [m, tops, needTop]);
  if (!m) return null;
  const top = needTop && m.top ? tops[m.top] || [] : [];
  const photos = NMG_PICKS ? m.photos : undefined;
  const cols = [...(!photos && m.plain ? m.plain : []), ...m.cols];
  return (
    <div className={`nmg${NMG_MONO ? " nmg-mono" : ""}`} onMouseEnter={onEnter} onMouseLeave={onLeave} onClick={e => { if ((e.target as Element).closest("a")) onPick(); }}>
      <div className="nmg-g">
        {m.pics && <div className="nmg-pics"><p className="nmg-t"><i />{m.pics.title}</p><div className="nmg-st">{m.pics.items.map(p => (
          // eslint-disable-next-line @next/next/no-img-element
          <Link key={p.label} href={p.href} className="nmg-s"><span><img src={`/_next/image?url=${encodeURIComponent(p.src)}&w=128&q=75`} alt="" loading="lazy" style={{ "--s": p.s } as React.CSSProperties} /></span>{p.label}</Link>))}</div></div>}
        {photos && <div className="nmg-pics"><p className="nmg-t"><i />{photos.title}</p><div className="nmg-st">{photos.items.map(p => (
          // eslint-disable-next-line @next/next/no-img-element
          <Link key={p.label} href={p.href} className="nmg-s nmg-ph"><span>{pk?.slots[p.label] && <img src={img400(pk.slots[p.label])} alt="" loading="lazy" />}</span>{p.label}</Link>))}</div></div>}
        {cols.map(c => <div key={c.title} className="nmg-col"><p className="nmg-t"><i />{c.title}</p>{c.items.map(i => <Link key={i.label} href={i.href} className="nmg-l">{i.label}</Link>)}</div>)}
        {picked && pk && pk.pieces.length >= 3 && <div className="nmg-tops">{pk.pieces.slice(0, 3).map(d => (
          // eslint-disable-next-line @next/next/no-img-element
          <Link key={d.handle} href={`/products/${d.handle}`} className="nmg-p"><span><img src={img400(d.image)} alt="" loading="lazy" /></span><b>{noMetal(d.title)}</b><em>{d.ring ? "From " : ""}{usd(d.price)}</em></Link>))}</div>}
        {top.length > 0 && <div className="nmg-tops">{top.map(d => (
          // eslint-disable-next-line @next/next/no-img-element
          <Link key={d.handle} href={`/products/${d.handle}${d.qs || ""}`} className="nmg-p"><span><img src={`${d.image!.url}${d.image!.url.includes("?") ? "&" : "?"}width=400`} alt="" loading="lazy" /></span><b>{noMetal(d.title)}</b><em>{d.ring ? "From " : ""}{usd(d.price)}</em></Link>))}</div>}
      </div>
      <div className="nmg-f">
        {m.metals ? <div className="nmg-m">{RING_METALS.map(x => <Link key={x.label} href={m.metals!(x.label)}><span style={{ background: x.color }} />{x.label}</Link>)}</div> : <span />}
        <Link href={href} className="nmg-all">{m.all} →</Link>
      </div>
    </div>
  );
}
