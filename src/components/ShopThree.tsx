"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

/* Home · Shop earrings, necklaces, bracelets (approved 2026-12-19): one photo in the middle of the page with small rounded corners,
   and three frosted "ice" buttons in a row on the bottom of the photo. Chosen on /lab/shop-middle.html as
   "1 · Ice on the photo", photo Tall, corners Small.
   Later the same day he had it joined with the sentence above it into one white section, design "2 · The photo opens"
   (/lab/join-white.html): the photo starts small under the sentence and grows to full size as you scroll; the buttons appear once it is open.
   Before that it stood as its own section on the page grey (#F3F1F3), at full size, with no motion: to go back, drop the effect below and
   the .sh3.grow rules in globals.css. Phones show it at full size with no motion. */
const LINKS = [
  { href: "/earrings", label: "Shop earrings" },
  { href: "/necklaces", label: "Shop necklaces" },
  { href: "/bracelets", label: "Shop bracelets" },
];

export default function ShopThree() {
  const ph = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ph.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion:no-preference)"); // 2026-12-20: phones too (was computers only: "(min-width:768px) and …")
    const small = window.matchMedia("(max-width:767px)");
    let raf = 0;
    const run = () => {
      raf = 0;
      if (!mq.matches) { el.style.removeProperty("--k"); el.style.setProperty("--o", "1"); return; }
      const h = window.innerHeight;
      const t = Math.max(0, Math.min(1, 1 - (el.getBoundingClientRect().top - h * 0.2) / (h * 0.42)));
      const k0 = small.matches ? 0.6 : 0.42; // on a phone the photo starts at 60% so it is never tiny
      el.style.setProperty("--k", (k0 + (1 - k0) * t).toFixed(3));
      el.style.setProperty("--o", t > 0.9 ? "1" : "0");
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <section className="sh3 grow" aria-label="Shop earrings, necklaces and bracelets">
      <div className="sh3-ph" ref={ph}>
        <Image src="/media/hercarats/shop-three-sq.webp" alt="Stud and hoop earrings, a tennis necklace with a gold chain, and a station bracelet" fill sizes="(max-width:767px) 92vw, 60vw" quality={78} />
        <div className="sh3-row">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="sh3-btn">{l.label} <span aria-hidden="true">&rarr;</span></Link>
          ))}
        </div>
      </div>
    </section>
  );
}
