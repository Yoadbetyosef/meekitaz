"use client";
import { useEffect, useState } from "react";
/* PREVIEW ONLY (branch desk-lab2, never on the live site): a small bar to try the computer layouts of the home page. */
const A = [["0", "Now: side by side"], ["1", "1 · Tall photo, four under"], ["2", "2 · Shorter photo, four under"], ["3", "3 · Narrower photo, four under"], ["4", "4 · Edge to edge, four under"]];
const B = [["0", "Now: cut"], ["1", "1 · Whole ring, wide"], ["2", "2 · Whole ring, full screen"], ["3", "3 · Film left, words right"], ["4", "4 · Tall card in the middle"], ["5", "5 · Square card"]];
export default function LabSwitch() {
  const [a, setA] = useState("1"), [b, setB] = useState("1");
  useEffect(() => { document.documentElement.dataset.hl = a; document.documentElement.dataset.rts = b; }, [a, b]);
  const row = (name: string, list: string[][], v: string, set: (x: string) => void) => (
    <div><b>{name}</b>{list.map(([k, t]) => <button key={k} title={t} className={v === k ? "on" : ""} onClick={() => set(k)}>{k === "0" ? "Now" : k}</button>)}<i>{list.find(x => x[0] === v)?.[1]}</i></div>
  );
  return <div className="labsw">{row("Photo and pieces", A, a, setA)}{row("Black ring section", B, b, setB)}</div>;
}
