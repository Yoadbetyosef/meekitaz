"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";

/* Home opening (Carat Reign): Yoad's brand film fills the first screen, silent and looping, with the Holiday Sale words on it (2026-12-19);
   Shop by category follows straight after. The site's own menu stays as it is.
   The earlier opening (blue intro, yellow curtain, hero and the film card) is still in the code: to bring it back, put <Intro />, the ycur-stage block
   and <Film /> back in src/app/page.tsx in place of <OpeningFilm />. To take the words off the film, remove the hc-open-copy block and the two shades below. */
// What opens the home page. "hand" = the portrait with the hand over the face (2026-12-19, light photo: ink lettering on the left);
// "red" = the red campaign photo (earlier the same day); null = Yoad's film. Change STILL to go back to any of them.
const STILLS = {
  hand: { d: "/media/hercarats/opening-hand.webp", m: "/media/hercarats/opening-hand-m.webp", light: true, alt: "A woman with slicked-back hair covering half her face with her hand, wearing an emerald-cut diamond ring and a diamond stud" },
  red: { d: "/media/hercarats/opening-still.webp", m: "/media/hercarats/opening-still-m.webp", light: false, alt: "A woman in red and dark sunglasses lying on a red-striped towel, wearing diamond studs, a tennis bracelet and a large diamond ring" },
};
// 2026-12-19 (later): the laughing film opens the page now, "As filmed, Centred, Soft shade": she fills the screen in the middle and the words sit
// on her in white, small and low. To go back to the hand portrait set STILL to "hand"; FILM is only used while STILL is null.
const STILL = null as keyof typeof STILLS | null;
// 2026-12-19 night: his campaign film (black top, jeans, the chair, the ring close-up) opens the home page. The laughing film before it is the line below:
// const FILM = { cls: "film-laugh", d: "/media/hercarats/opening-laugh.mp4", m: "/media/hercarats/opening-laugh.mp4", poster: "/media/hercarats/opening-laugh-poster.webp" };
const FILM = { cls: "film-laugh film-camp", d: "/media/hercarats/opening-campaign.mp4", m: "/media/hercarats/opening-campaign-m.mp4", poster: "/media/hercarats/opening-campaign-poster.webp", posterM: "/media/hercarats/opening-campaign-m-poster.webp" }; // phones get his vertical cut of the same film
// the brand film that was here before: { cls: "", d: "/media/hercarats/opening.mp4", m: "/media/hercarats/opening-720.mp4", poster: "/media/hercarats/opening-poster.jpg" }

export default function OpeningFilm() {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current; if (!el) return;
    el.muted = true; // React drops the attribute; without it phones refuse to autoplay
    const phone = window.matchMedia("(max-width:767px)").matches;
    if (phone && "posterM" in FILM) el.poster = FILM.posterM;
    el.src = phone ? FILM.m : FILM.d;
    el.play().catch(() => {});
  }, []);
  return (
    <section className={`hc-open${STILL ? ` still-${STILL}` : FILM.cls ? ` ${FILM.cls}` : ""}${STILL && STILLS[STILL].light ? " light" : ""}`} aria-label="Carat Reign">
      {STILL ? (
        <picture>
          <source media="(max-width:767px)" srcSet={STILLS[STILL].m} />
          <img className="hc-open-still" src={STILLS[STILL].d} alt={STILLS[STILL].alt} fetchPriority="high" />
        </picture>
      ) : (
        <video ref={v} muted loop playsInline autoPlay preload="auto" poster={FILM.poster} />
      )}
      <div className="hc-open-shade" aria-hidden="true" />
      <div className="hc-open-copy">
        <p className="hc-open-eb"><span>holiday sale</span></p>
        <h1>50% off lab-grown diamond jewelry</h1>
        <p className="hc-open-body"><b>Every piece at half price.</b>{" "}<br />Rings, bands, earrings and more.</p>
        <div className="hc-open-cta">
          <Link className="hc-pill fill" href="/engagement-rings">Shop engagement rings <span aria-hidden="true">→</span></Link>
          {/* 2026-12-19: one button only. The second one was:
          <Link className="hc-pill line" href="/earrings">Shop earrings <span aria-hidden="true">→</span></Link> */}
        </div>
      </div>
      <p className="hc-open-foot">Holiday sale · <b>50% off</b> · Limited time</p>
    </section>
  );
}
