"use client";
/* Home · the line about us, in place of Shop by category (approved 2026-12-19: words "3 · Biggest yes", last words in the brand oval, size as the
   reference): one large centred sentence with two small pictures inside it that change quickly, a piece from the shop and people from the reviews
   photos, and a short paragraph under it. The Shop by category circles are still whole in Categories.tsx; to bring them back, put <Categories />
   in src/app/page.tsx where <AboutLine /> is. */
import { useEffect, useState } from "react";
import Image from "next/image";
import { reviews } from "@/lib/data";

const S = "https://cdn.shopify.com/s/files/1/0841/2905/4957/files/";
// six pieces, one from each kind: engagement ring, earrings, band, the yellow toi et moi ring, bracelet, the pear and princess studs
const PIECES = ["NS-2116-3-1-0.jpg?v=1792334011", "NS-2495-3-11-0.jpg?v=1792311509", "NS-2313-3-0-clean.jpg?v=1793609436", "SJR63597PE_Y-YW-1.jpg?v=1793249574", "NS-2464-3-0.jpg?v=1792311782", "SJPSE210110PEPR-Y-1.jpg?v=1793377472"].map(f => `${S}${f}&width=300`);
const PEOPLE = reviews.map(r => r.img).filter(Boolean).slice(0, 8);
const EVERY = 750; // ms between pictures

export default function AboutLine() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setTick(x => x + 1), EVERY);
    return () => clearInterval(t);
  }, []);
  const p = tick % PIECES.length, h = (tick + 3) % Math.max(1, PEOPLE.length);
  return (
    <section className="abl" id="shop" aria-label="About Carat Reign">
      <p className="abl-line">
        Lab-grown diamonds{" "}
        <span className="abl-pic abl-p" aria-hidden="true">{PIECES.map((u, i) => <img key={u} src={u} alt="" className={i === p ? "on" : ""} loading="lazy" />)}</span>{" "}
        made for your{" "}
        <span className="abl-pic abl-h" aria-hidden="true">{PEOPLE.map((u, i) => <Image key={u} src={u} alt="" fill sizes="160px" quality={78} className={i === h ? "on" : ""} />)}</span>{" "}
        <span className="abl-end">biggest yes</span>
      </p>
      <p className="abl-para">Every Carat Reign piece carries a lab-grown diamond graded by IGI or GIA, set in gold or platinum. Insured shipping is free, and so is your first resize.</p>
    </section>
  );
}
