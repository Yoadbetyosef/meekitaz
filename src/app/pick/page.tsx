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
const KEY = "cr-picks-v2", OLD = "cr-picks-v1";
// v2: every page (and every jewelry type inside a page) keeps its own marks, so one piece can lead several lists. A mark is stored as "<page>::<handle>".
const id = (k: string, h: string) => `${k}::${h}`;
// Fancy colors and One of One are also browsed by jewelry type, the way their pages are: the marks made inside a type are kept as that type's own order.
const SUBS: Record<string, string[]> = { "fancy-colors": ["Rings", "Earrings", "Necklaces", "Bracelets", "Bands"], "one-of-one": ["Rings", "Earrings", "Necklaces", "Bracelets"] };
const label = (k: string) => { const [c, s] = k.split("|"); return (CATS.find(x => x[0] === c)?.[1] || c) + (s ? " · " + s : ""); };

export default function PickPage() {
  const [cat, setCat] = useState<string>("one-of-one");
  const [sub, setSub] = useState<string>("");
  const key = sub ? `${cat}|${sub}` : cat;
  const [items, setItems] = useState<P[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [all, setAll] = useState(false);
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [only, setOnly] = useState(false);
  const [copied, setCopied] = useState(false);
  const run = useRef(0);

  useEffect(() => { try {
    const now = localStorage.getItem(KEY);
    if (now) {
      let n = JSON.parse(now) as Record<string, Pick>;
      // 26 Dec, his request: One of One starts clean (once). The marks made there before are dropped; every other page keeps its marks.
      if (!localStorage.getItem("cr-ooo-clean-1")) { n = Object.fromEntries(Object.entries(n).filter(([, v]) => !v.cat.startsWith("one-of-one"))); localStorage.setItem("cr-ooo-clean-1", "1"); localStorage.setItem(KEY, JSON.stringify(n)); }
      setPicks(n); return;
    }
    const old = JSON.parse(localStorage.getItem(OLD) || "{}") as Record<string, Pick>, n: Record<string, Pick> = {}; // the marks made before v2 stay, each under the page it was made on
    for (const [h, v] of Object.entries(old)) n[id(v.cat, h)] = v;
    for (const k of Object.keys(n)) if (n[k].cat.startsWith("one-of-one")) delete n[k];
    setPicks(n); localStorage.setItem(KEY, JSON.stringify(n)); localStorage.setItem("cr-ooo-clean-1", "1");
  } catch {} }, []);
  const save = (n: Record<string, Pick>) => { setPicks(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };

  const load = useCallback(async (k: string, after: string | null, id: number) => {
    setBusy(true);
    const [c, s] = k.split("|");
    const q = new URLSearchParams({ handle: c }); if (after) q.set("after", after);
    if (s) q.set(c === "fancy-colors" ? "type" : "style", s);
    const r = await fetch(`/api/products?${q}`).then(x => (x.ok ? x.json() : null)).catch(() => null);
    if (id !== run.current) return;
    setBusy(false);
    if (!r) { setMore(false); return; }
    setItems(prev => { const seen = new Set(prev.map(p => p.handle)); return [...prev, ...(r.products as P[]).filter(p => !seen.has(p.handle))]; });
    setCursor(r.cursor || null); setMore(Boolean(r.hasNext && r.cursor));
  }, []);

  useEffect(() => { const id = ++run.current; setItems([]); setCursor(null); setMore(false); setAll(false); load(key, null, id); }, [key, load]);
  // "Load everything": keeps asking for the next page until the category ends
  useEffect(() => { if (all && more && !busy) load(key, cursor, run.current); }, [all, more, busy, cursor, key, load]);

  const toggle = (p: P) => { const n = { ...picks }, i = id(key, p.handle); if (n[i]) delete n[i]; else n[i] = { cat: key, title: p.title, img: p.image?.url }; save(n); };
  const total = Object.keys(picks).length;
  const here = useMemo(() => Object.values(picks).filter(v => v.cat === key).length, [picks, key]);
  const text = useMemo(() => { const ks: string[] = []; for (const v of Object.values(picks)) if (!ks.includes(v.cat)) ks.push(v.cat);
    const order = CATS.flatMap(([slug]) => [slug, ...(SUBS[slug] || []).map(s => `${slug}|${s}`)]);
    return ks.sort((a, b) => order.indexOf(a) - order.indexOf(b)).map(k => `${label(k)}:\n${Object.entries(picks).filter(([, v]) => v.cat === k).map(([h]) => h.split("::")[1]).join("\n")}`).join("\n\n"); }, [picks]);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2500); } catch {} };
  const shown: P[] = only ? Object.entries(picks).filter(([, v]) => v.cat === key).map(([i, v]) => ({ handle: i.split("::")[1], title: v.title, price: "", image: v.img ? { url: v.img } : undefined })) : items;

  return (
    <main className="pk">
      <div className="pk-top">
        <div className="pk-row">
          <b className="pk-h">My picks</b>
          <span className="pk-n">{total} marked · {here} in {label(key)}</span>
          <label className="pk-only"><input type="checkbox" checked={only} onChange={e => setOnly(e.target.checked)} /> Show only my picks</label>
          <button className="pk-clear" disabled={!here} onClick={() => { if (window.confirm(`Clear the ${here} marks in ${label(key)}? The other pages keep theirs.`)) save(Object.fromEntries(Object.entries(picks).filter(([, v]) => v.cat !== key))); }}>Clear this page</button>
          <button className="pk-copy" onClick={copy} disabled={!total}>{copied ? "Copied ✓" : "Copy my list"}</button>
        </div>
        <div className="pk-cats">{CATS.map(([slug, name]) => <button key={slug} className={slug === cat ? "on" : ""} onClick={() => { setCat(slug); setSub(""); }}>{name}</button>)}</div>
        {SUBS[cat] && <div className="pk-cats pk-subs">{["", ...SUBS[cat]].map(s => <button key={s || "all"} className={s === sub ? "on" : ""} onClick={() => setSub(s)}>{s || "All together"}</button>)}</div>}
      </div>
      <div className="pk-grid">
        {shown.map(p => { const on = Boolean(picks[id(key, p.handle)]); return (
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
        {!busy && more && <><button onClick={() => load(key, cursor, run.current)}>Show more</button><button onClick={() => setAll(true)}>Load the whole category</button></>}
        {!busy && !more && items.length > 0 && <span>That is all {items.length} pieces.</span>}
      </div>}
      {total > 0 && <details className="pk-list"><summary>The list as text ({total})</summary><textarea readOnly value={text} rows={12} /></details>}
    </main>
  );
}
