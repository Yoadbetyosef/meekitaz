"use client";
import { useEffect, useState } from "react";

/* 2026-12-25, phones (chosen on /lab/list-phone.html, "1 · Like GRWN"): "View by 1 2" on the lists.
   2 = two pieces across; 1 = one piece across, every photo of the piece in its row, and the share button.
   The choice is kept on the phone. The styles are the "2026-12-25 lists on phones" block in globals.css. */
function apply(s: string) { document.documentElement.dataset.pv = s; window.dispatchEvent(new CustomEvent("cr-pv", { detail: s })); }
export default function ViewBy() {
  const [v, setV] = useState("2");
  useEffect(() => { let s = "2"; try { s = localStorage.getItem("cr-pv") === "1" ? "1" : "2"; } catch { /* private mode */ } apply(s); setV(s); }, []);
  const pick = (s: string) => { setV(s); apply(s); try { localStorage.setItem("cr-pv", s); } catch { /* private mode */ } };
  return <span className="pvb"><i>View by</i>{["1", "2"].map(s => <button key={s} type="button" className={s === v ? "on" : ""} aria-pressed={s === v} aria-label={`${s} across`} onClick={() => pick(s)}>{s}</button>)}</span>;
}
