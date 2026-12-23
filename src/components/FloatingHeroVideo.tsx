"use client";
import { useEffect, useRef } from "react";

/* The Floating film. The page carries it twice (the card on computers, the full screen on phones); `when` loads and plays it only on the
   screens that show it, so the other one costs nothing. Without `when` it plays everywhere (the layout before 2026-12-23). */
export default function FloatingHeroVideo({ when }: { when?: "computer" | "phone" }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current; if (!el) return;
    const mq = window.matchMedia("(max-width:767px)");
    const set = () => { const on = !when || (when === "phone") === mq.matches; if (on) { if (!el.getAttribute("src")) el.src = "/media/floating-collection.mp4"; el.muted = true; el.play().catch(() => {}); } else el.pause(); };
    set(); mq.addEventListener("change", set); return () => mq.removeEventListener("change", set);
  }, [when]);
  return <video ref={v} className="flp-vid" poster="/media/floating-collection-poster.jpg" muted loop playsInline preload="none" />;
}
