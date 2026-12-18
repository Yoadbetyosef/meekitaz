"use client";
import { useEffect, useRef } from "react";

/* Home opening (2026-12-18, Her Carats): Yoad's brand film fills the first screen, silent and looping; Shop by category follows straight after.
   It replaces the earlier opening (blue intro, yellow curtain, hero and the film card) — those components are all still in the code:
   to bring them back, put <Intro />, the ycur-stage block and <Film /> back in src/app/page.tsx in place of <OpeningFilm />. */
export default function OpeningFilm() {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current; if (!el) return;
    el.muted = true; // React drops the attribute; without it phones refuse to autoplay
    el.src = window.matchMedia("(max-width:767px)").matches ? "/media/hercarats/opening-720.mp4" : "/media/hercarats/opening.mp4";
    el.play().catch(() => {});
  }, []);
  return (
    <section className="hc-open" aria-label="Her Carats, the film">
      <video ref={v} muted loop playsInline autoPlay preload="auto" poster="/media/hercarats/opening-poster.jpg" />
    </section>
  );
}
