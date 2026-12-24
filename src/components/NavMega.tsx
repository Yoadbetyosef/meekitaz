"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { categories } from "@/lib/data";
import { cutFor } from "@/lib/cutouts";
import { RING_STYLES, RING_METALS } from "@/lib/ringfilters";

/* 2026-12-23 (chosen on /lab/nav-hover.html: "1 · The sheet"). With the pointer on a name in the top bar, a frosted sheet opens under the bar
   with that category's shortcuts: its pictures (shapes or styles), columns of filters, the metals, three pieces, and a button to the whole page.
   The name itself stays a link to the category page. Computers only (the names are not in the bar on phones).
   A shortcut leads to the category page with that filter where the page has it, and to the search where it does not (search understands
   "3 carat engagement ring", "earrings under 500", "oval necklace"). Set NAV_MEGA in Nav.tsx to false to switch the sheet off. */
type Pic = { label: string; href: string; src: string; s: number };
type Col = { title: string; items: { label: string; href: string }[] };
type Menu = { pics?: { title: string; items: Pic[] }; cols: Col[]; metals?: (m: string) => string; top?: string; all: string };

const q = (s: string) => `/search?q=${encodeURIComponent(s)}`;
const pics = (slug: string, href: (label: string) => string): Pic[] => (categories.find(c => c.slug === slug)?.styles ?? []).map(st => { const c = cutFor(st.img); return { label: st.label, href: href(st.label), src: c?.src || st.img, s: Math.min(1.9, c?.s || 1) }; });
const SHAPES8 = ["Round", "Oval", "Cushion", "Emerald", "Pear", "Princess", "Radiant", "Heart"];
const shapeCol = (noun: string): Col => ({ title: "Shape", items: SHAPES8.map(s => ({ label: s, href: q(`${s.toLowerCase()} ${noun}`) })) });
const budgetCol = (noun: string, steps: number[]): Col => ({ title: "Budget", items: steps.map(n => ({ label: `Under $${n.toLocaleString("en-US")}`, href: q(`${noun} under ${n}`) })) });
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
    pics: { title: "Style", items: pics("earrings", l => q(/earring|stud/i.test(l) ? l : `${l} earrings`)) },
    cols: [shapeCol("earrings"), budgetCol("earrings", [500, 1000, 2500]), { title: "Popular", items: ["Solitaire stud earrings", "Bezel stud earrings", "Halo stud earrings", "Bezel hoop earrings"].map(s => ({ label: s.replace(/ earrings$/, "s").replace("studs", "studs").replace("hoops", "hoops"), href: q(s) })) }],
    metals: m => q(`${m} earrings`), top: "stud earrings", all: "See all earrings",
  },
  "/necklaces": {
    pics: { title: "Style", items: pics("necklaces", l => `/necklaces?style=${encodeURIComponent(l)}`) },
    cols: [shapeCol("necklace"), budgetCol("necklace", [500, 1500, 3000])],
    metals: m => q(`${m} necklace`), top: "pendant necklace", all: "See all necklaces",
  },
  "/bracelets": {
    cols: [{ title: "Style", items: ["Tennis bracelet", "Bezel tennis bracelet", "Four-prong tennis bracelet", "Bolo bracelet", "Bangle bracelet"].map(s => ({ label: s.replace(/ bracelet$/, ""), href: q(s) })) }, shapeCol("bracelet"), budgetCol("bracelet", [2000, 4000, 6000])],
    metals: m => q(`${m} bracelet`), top: "tennis bracelet", all: "See all bracelets",
  },
  "/bands": {
    pics: { title: "Style", items: pics("bands", l => `/bands?style=${encodeURIComponent(l)}`) },
    cols: [shapeCol("band"), budgetCol("band", [1000, 2000, 3000])],
    metals: m => q(`${m} band`), top: "eternity band", all: "See all bands",
  },
  "/fancy-colors": {
    cols: [{ title: "Colour", items: ["Yellow", "Pink", "Blue", "Green"].map(c => ({ label: c, href: `/fancy-colors?color=${c}` })) }, { title: "Piece", items: ["Rings", "Earrings", "Necklaces", "Bracelets"].map(t => ({ label: t, href: `/fancy-colors?type=${t}` })) }],
    top: "fancy pink diamond ring", all: "See all fancy colors",
  },
  "/one-of-one": {
    cols: [{ title: "Piece", items: [...["Rings", "Earrings", "Necklaces", "Bracelets"].map(t => ({ label: t, href: `/one-of-one?style=${t}` })), { label: "All pieces", href: "/one-of-one?style=all" }] }],
    all: "See all One of One",
  },
  // Ready to ship has no sheet: its page has no filters to offer, so the name is a plain link.
};

type Top = { handle: string; qs?: string; ring?: boolean; title: string; price: string; image?: { url: string } };
const topCache = new Map<string, Promise<Top[]>>();
const loadTop = (text: string) => { let p = topCache.get(text); if (!p) { p = fetch(`/api/search?q=${encodeURIComponent(text)}`).then(r => r.json()).then(j => ((j.designs || []) as Top[]).filter(d => d.image?.url).slice(0, 3)).catch(() => []); topCache.set(text, p); } return p; };
const usd = (n: string) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(+n);
const noMetal = (t: string) => t.replace(/^(Rose gold|Yellow gold|White gold|Platinum|Silver) /i, "");

export default function NavMega({ href, onEnter, onLeave, onPick }: { href: string; onEnter: () => void; onLeave: () => void; onPick: () => void }) {
  const m = MEGA[href];
  const [tops, setTops] = useState<Record<string, Top[]>>({});
  useEffect(() => { const t = m?.top; if (!t || tops[t]) return; let live = true; loadTop(t).then(list => { if (live) setTops(x => ({ ...x, [t]: list })); }); return () => { live = false; }; }, [m, tops]);
  if (!m) return null;
  const top = m.top ? tops[m.top] || [] : [];
  return (
    <div className="nmg" onMouseEnter={onEnter} onMouseLeave={onLeave} onClick={e => { if ((e.target as Element).closest("a")) onPick(); }}>
      <div className="nmg-g">
        {m.pics && <div className="nmg-pics"><p className="nmg-t"><i />{m.pics.title}</p><div className="nmg-st">{m.pics.items.map(p => (
          // eslint-disable-next-line @next/next/no-img-element
          <Link key={p.label} href={p.href} className="nmg-s"><span><img src={`/_next/image?url=${encodeURIComponent(p.src)}&w=128&q=75`} alt="" loading="lazy" style={{ "--s": p.s } as React.CSSProperties} /></span>{p.label}</Link>))}</div></div>}
        {m.cols.map(c => <div key={c.title} className="nmg-col"><p className="nmg-t"><i />{c.title}</p>{c.items.map(i => <Link key={i.label} href={i.href} className="nmg-l">{i.label}</Link>)}</div>)}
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
