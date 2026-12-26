"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/* Yoad's favourites page: every piece of a category in one grid, one tap marks it. The marks stay in this browser;
   "Copy my list" gives the list to send to Claude, who then puts the marked pieces first in the lists. Nothing here writes to Shopify. */
type P = { handle: string; title: string; price: string; image?: { url: string }; variants?: { handle: string }[]; one?: boolean };
type Pick = { cat: string; title: string; img?: string };
const CATS = [
  ["engagement-rings", "Engagement rings"], ["earrings", "Earrings"], ["necklaces", "Necklaces"], ["bracelets", "Bracelets"],
  ["bands", "Bands"], ["gemstones", "Gemstones"], ["fancy-colors", "Fancy colors"], ["one-of-one", "One of One"],
] as const;
const KEY = "cr-picks-v1";

export default function PickPage() {
  const [cat, setCat] = useState<string>("necklaces");
  const [items, setItems] = useState<P[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [all, setAll] = useState(false);
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [only, setOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const run = useRef(0);

  useEffect(() => { try { setPicks(JSON.parse(localStorage.getItem(KEY) || "{}")); } catch {} }, []);
  const save = (n: Record<string, Pick>) => { setPicks(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };

  const load = useCallback(async (c: string, after: string | null, id: number) => {
    setBusy(true);
    const q = new URLSearchParams({ handle: c }); if (after) q.set("after", after);
    const r = await fetch(`/api/products?${q}`).then(x => (x.ok ? x.json() : null)).catch(() => null);
    if (id !== run.current) return;
    setBusy(false);
    if (!r) { setMore(false); return; }
    setItems(prev => { const seen = new Set(prev.map(p => p.handle)); return [...prev, ...(r.products as P[]).filter(p => !seen.has(p.handle))]; });
    setCursor(r.cursor || null); setMore(Boolean(r.hasNext && r.cursor));
  }, []);

  useEffect(() => { const id = ++run.current; setItems([]); setCursor(null); setMore(false); setAll(false); load(cat, null, id); }, [cat, load]);
  // "Load everything": keeps asking for the next page until the category ends
  useEffect(() => { if (all && more && !busy) load(cat, cursor, run.current); }, [all, more, busy, cursor, cat, load]);

  const toggle = (p: P) => { const n = { ...picks }; if (n[p.handle]) delete n[p.handle]; else n[p.handle] = { cat, title: p.title, img: p.image?.url }; save(n); };
  const total = Object.keys(picks).length;
  const here = useMemo(() => Object.values(picks).filter(v => v.cat === cat).length, [picks, cat]);
  const text = useMemo(() => CATS.map(([slug, name]) => { const hs = Object.entries(picks).filter(([, v]) => v.cat === slug).map(([h]) => h); return hs.length ? `${name}:\n${hs.join("\n")}` : ""; }).filter(Boolean).join("\n\n"), [picks]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch {} };
  const shown: P[] = only ? Object.entries(picks).filter(([, v]) => v.cat === cat).map(([handle, v]) => ({ handle, title: v.title, price: "", image: v.img ? { url: v.img } : undefined })) : items;

  return (
    <main className="pk">
      <div className="pk-top">
        <div className="pk-row">
          <b className="pk-h">My picks</b>
          <span className="pk-n">{total} marked · {here} in this category</span>
          <label className="pk-only"><input type="checkbox" checked={only} onChange={e => setOnly(e.target.checked)} /> Show only my picks</label>
          <button className="pk-copy" onClick={copy} disabled={!total}>{copied ? "Copied ✓" : "Copy my list"}</button>
        </div>
        <div className="pk-cats">{CATS.map(([slug, name]) => <button key={slug} className={slug === cat ? "on" : ""} onClick={() => setCat(slug)}>{name}</button>)}</div>
      </div>
      <div className="pk-grid">
        {shown.map(p => { const on = Boolean(picks[p.handle]); return (
          <button key={p.handle} className={`pk-card${on ? " on" : ""}`} onClick={() => toggle(p)} aria-pressed={on}>
            <span className="pk-img">{p.image?.url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.image.url + (p.image.url.includes("?") ? "&" : "?") + "width=480"} alt="" loading="lazy" />}</span>
            <span className="pk-star">{on ? "★" : "☆"}</span>
            {p.one && <span className="pk-one">One of One</span>}
            <span className="pk-t">{p.title}</span>
            {p.price && <span className="pk-p">${Math.round(Number(p.price)).toLocaleString("en-US")}</span>}
          </button>
        ); })}
      </div>
      {!only && <div className="pk-more">
        {busy && <span>Loading…</span>}
        {!busy && more && <><button onClick={() => load(cat, cursor, run.current)}>Show more</button><button onClick={() => setAll(true)}>Load the whole category</button></>}
        {!busy && !more && items.length > 0 && <span>That is all {items.length} pieces.</span>}
      </div>}
      {total > 0 && <details className="pk-list"><summary>The list as text ({total})</summary><textarea readOnly value={text} rows={12} /></details>}
    </main>
  );
}
