"use client";
import { useEffect, useRef } from "react";

/* A film that is fetched and played only when it comes near the screen, and paused when it leaves (2026-12-25: the home page felt slow on phones
   because every film on it was fetched as soon as the page opened). The picture itself is untouched: same file, same quality. A film inside a
   hidden block never loads at all. To go back to a plain <video autoPlay>, use the tag written in the comment where this is used. */
export default function LazyVideo({ src, poster, label, className }: { src: string; poster?: string; label?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    v.muted = true; // React drops the attribute; without it phones refuse to start films by themselves
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!v.getAttribute("src")) v.src = src; v.play().catch(() => {}); }
      else v.pause();
    }, { rootMargin: "400px 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} poster={poster} className={className} muted loop playsInline preload="none" aria-label={label} aria-hidden={label ? undefined : true} />;
}
