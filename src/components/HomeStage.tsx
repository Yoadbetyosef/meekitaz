"use client";
import { useEffect, useRef } from "react";

/* Home page staging (2026-12-19).
   <Hold>: the page so far (opening + Shop by category) freezes in place once its end reaches the bottom of the screen.
   <BlackRise>: a black screen rises over the frozen page, holds the scroll while it fills the screen, and its content
   (Ready to ship) climbs onto it. Both live inside <StageA>, so the freeze ends when the black screen has passed.
   To go back to plain scrolling, render the children without these wrappers in src/app/page.tsx. */

export function StageA({ children }: { children: React.ReactNode }) { return <div className="stage-a">{children}</div>; }

export function Hold({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    // 2026-12-20: the freeze works on phones too. The offset is written against the tall phone screen (100lvh), so it does not jump when
    // the browser's address bar slides in and out. Before: el.style.top = Math.min(0, window.innerHeight - el.offsetHeight) + "px".
    const lvh = typeof CSS !== "undefined" && CSS.supports("height", "100lvh") ? "100lvh" : "100vh";
    const set = () => { el.style.top = `min(0px, calc(${lvh} - ${el.offsetHeight}px))`; };
    set();
    const ro = new ResizeObserver(set); ro.observe(el);
    window.addEventListener("resize", set);
    return () => { ro.disconnect(); window.removeEventListener("resize", set); };
  }, []);
  return <div className="stage-hold" ref={ref}>{children}</div>;
}

const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3));

export function BlackRise({ children }: { children: React.ReactNode }) {
  const pin = useRef<HTMLDivElement>(null), scr = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const p = pin.current, s = scr.current; if (!p || !s) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const run = () => {
      raf = 0;
      const r = p.getBoundingClientRect(), vh = window.innerHeight;
      const t = -r.top / Math.max(1, r.height - vh);
      s.style.setProperty("--c", String(still ? 1 : ease(t / 0.42)));
      s.style.setProperty("--w", String(still ? 1 : ease((t - 0.14) / 0.36)));
      document.body.classList.toggle("on-black", r.top < 33 && r.bottom > 33);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); if (raf) cancelAnimationFrame(raf); document.body.classList.remove("on-black"); };
  }, []);
  return <div className="br-pin" ref={pin}><div className="br-scr" ref={scr}>{children}</div></div>;
}
