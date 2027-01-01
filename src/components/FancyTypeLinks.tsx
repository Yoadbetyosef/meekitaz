"use client";
// 2027-01-01: the Fancy colors jewelry circles choose their filter in the browser (the address changes in place and the list below loads once).
// Before, each circle loaded the whole page from the server again and then the list a second time, and the page shook while both arrived.
// Undo: in FancyTypeCircles.tsx put the <Link> row back in place of <FancyTypeLinks>.
import { useSearchParams } from "next/navigation";

export default function FancyTypeLinks({ kinds }: { kinds: { k: string; pic: string }[] }) {
  const sp = useSearchParams(); const type = sp.get("type") || "";
  const url = (k: string) => { const q = new URLSearchParams(sp.toString()); if (type === k) q.delete("type"); else q.set("type", k); const s = q.toString(); return `/fancy-colors${s ? `?${s}` : ""}`; };
  return (
    <div className="ooo-circles"><div className="sp-row">{kinds.map(({ k, pic }) => (
      <a key={k} href={url(k)} className={`sp${type === k ? " on" : ""}`} aria-current={type === k ? "page" : undefined}
        onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; e.preventDefault(); window.history.replaceState(null, "", url(k)); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <span className="sp-img"><img src={pic} alt="" loading="lazy" /></span><b>{k}</b>
      </a>
    ))}</div></div>
  );
}
