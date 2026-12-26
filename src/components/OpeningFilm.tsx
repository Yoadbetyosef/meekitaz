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
// 2026-12-25: the same film re-shot with the red top, sent by him as two files (wide for computers, tall for phones). The one before is the next line.
// 2026-12-25 afternoon: his second cut of the red-top film ("Option 2, no opening walk": it opens on the ring close-up), wide for computers and tall for phones. The cut before is the next line.
const FILM = { cls: "film-laugh film-camp film-red film-red2", d: "/media/hercarats/opening-red2.mp4", m: "/media/hercarats/opening-red2-m-720.mp4" /* lighter cut for phones; the 1080 one is opening-red2-m.mp4 */, poster: "/media/hercarats/opening-red2-first.webp", posterM: "/media/hercarats/opening-red2-m-first.webp" };
// const FILM = { cls: "film-laugh film-camp film-red", d: "/media/hercarats/opening-red.mp4", m: "/media/hercarats/opening-red-m-720.mp4" /* lighter cut for phones; the 1080 one is opening-red-m.mp4 */, poster: "/media/hercarats/opening-red-first.webp", posterM: "/media/hercarats/opening-red-m-first.webp" };
// const FILM = { cls: "film-laugh film-camp", d: "/media/hercarats/opening-campaign.mp4", m: "/media/hercarats/opening-campaign-m-720.mp4" /* lighter cut for phones; the 1080 one is opening-campaign-m.mp4 */, poster: "/media/hercarats/opening-campaign-poster.webp", posterM: "/media/hercarats/opening-campaign-m-poster.webp" }; // phones get his vertical cut of the same film
// the brand film that was here before: { cls: "", d: "/media/hercarats/opening.mp4", m: "/media/hercarats/opening-720.mp4", poster: "/media/hercarats/opening-poster.jpg" }

// 2026-12-24 night, phones only: her photo (the blonde, looking up, rings on both hands) opens the home page in place of the film, a little smaller than
// full-bleed so her hands are not cut, and the categories sit low on it as wide see-through glass cards to drag sideways ("1 · Like Rolu", /lab/glass-categories.html
// and /lab/blonde-opening.html). The words and the button are off the opening on phones. Computers still open with the film and the words.
// To go back to the film on phones: set PHONE_STILL to null (the phone styles are the block dated 2026-12-24 at the end of globals.css).
const PHONE_STILL: string | null = "/media/hercarats/one-of-one-gaze.webp";
// 2026-12-25 morning: he asked for our film back as the main picture on phones, with everything else left as it is (logo, Menu, the sentence and the
// mono categories on it). PHONE_FILM = true plays the film in place of her photo; set it to false to show her photo again.
const PHONE_FILM = true;
const PHONE_CARDS = false;
// 2026-12-24 late night: her photo is 3:4 and a phone screen is far taller, so the same photo was extended DOWNWARD only (Higgsfield outpaint) to fill the whole
// screen. The original photo is drawn on top, untouched, at the size and place he chose ("3" on /lab/opening-mono.html); only the strip under it comes from PHONE_STILL_EXT.
// not used: he decided against extending the photo. const PHONE_STILL_EXT = "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261225_040832_ceeada02-3576-4934-a536-761423b0c4e2.png";
const PHONE_LINE = "Lab-grown diamond jewelry, 50% off";
const PHONE_CATS = [["Engagement rings", "/engagement-rings", "engagement-rings"], ["Earrings", "/earrings", "earrings"], ["Necklaces", "/necklaces", "necklaces"], ["Bracelets", "/bracelets", "bracelets"], ["Bands", "/bands", "bands"], ["Fancy colors", "/fancy-colors", "fancy-colors"], ["One of One", "/one-of-one", "one-of-one"], ["Ready to ship", "/ready-to-ship", ""]];

export default function OpeningFilm() {
  const v = useRef<HTMLVideoElement>(null);
  // 2026-12-20 night: on phones the film often sat frozen on a stretched picture. Why: the page first showed the wide computer still, and the
  // film file was only asked for after the page's scripts had loaded. Now the right file is named in the page itself (the <source> lines), the
  // still behind it is the film's own first frame in the right shape (CSS, .film-camp), phones get a lighter 720p cut, and the film is started
  // again whenever it is able to play. The effect before this: el.muted = true; pick phone or computer file; el.src = ...; el.play().
  useEffect(() => {
    const el = v.current; if (!el) return;
    el.muted = true; // React drops the attribute; without it phones refuse to autoplay
    const phone = window.matchMedia("(max-width:767px)").matches;
    if (phone && PHONE_STILL && !PHONE_FILM) return; // phones open with her photo: the film is not asked for at all
    const want = phone ? FILM.m : FILM.d;
    if (el.currentSrc && !el.currentSrc.endsWith(want)) { el.src = want; el.load(); } // a browser that ignores media= on <source>
    const go = () => { if (el.paused) el.play().catch(() => {}); };
    const shown = () => el.classList.add("on");
    go();
    if (!el.paused && el.readyState >= 3) shown();
    el.addEventListener("canplay", go); el.addEventListener("loadeddata", go); el.addEventListener("playing", shown);
    el.addEventListener("stalled", go); el.addEventListener("suspend", go);
    const vis = () => { if (!document.hidden) go(); };
    document.addEventListener("visibilitychange", vis); window.addEventListener("pageshow", go);
    // a phone that refuses to start films by itself (Low Power Mode): the first touch starts it
    window.addEventListener("touchstart", go, { passive: true }); window.addEventListener("click", go);
    return () => {
      el.removeEventListener("canplay", go); el.removeEventListener("loadeddata", go); el.removeEventListener("playing", shown);
      el.removeEventListener("stalled", go); el.removeEventListener("suspend", go);
      document.removeEventListener("visibilitychange", vis); window.removeEventListener("pageshow", go);
      window.removeEventListener("touchstart", go); window.removeEventListener("click", go);
    };
  }, []);
  return (
    <section className={`hc-open${STILL ? ` still-${STILL}` : FILM.cls ? ` ${FILM.cls}` : ""}${STILL && STILLS[STILL].light ? " light" : ""}`} aria-label="Carat Reign">
      {STILL ? (
        <picture>
          <source media="(max-width:767px)" srcSet={STILLS[STILL].m} />
          <img className="hc-open-still" src={STILLS[STILL].d} alt={STILLS[STILL].alt} fetchPriority="high" />
        </picture>
      ) : (
        <video ref={v} muted loop playsInline autoPlay={!PHONE_STILL || PHONE_FILM} preload={PHONE_STILL && !PHONE_FILM ? "none" : "auto"}>{/* with PHONE_STILL the film is started by the effect, on computers only */}
          <source src={FILM.m} media="(max-width:767px)" type="video/mp4" />
          <source src={FILM.d} type="video/mp4" />
        </video>
      )}
      {PHONE_STILL && <div className={"hc-open-ps" + (PHONE_FILM ? " film" : "")} aria-hidden="true">{!PHONE_FILM && <img className="fg" src={PHONE_STILL} alt="" fetchPriority="high" />}</div>}
      <div className="hc-open-shade" aria-hidden="true" />
      <div className="hc-open-copy">
        {/* 2026-12-25 night (he chose "5 · The offer is the headline" on /lab/offer-line.html): no yellow tag and no dark strip; the offer itself is the headline.
            Before it: <p className="hc-open-eb"><span>holiday sale</span></p> <h1>50% off lab-grown diamond jewelry</h1>
            <p className="hc-open-body"><b>Every piece at half price.</b> Rings, bands, earrings and more.</p> */}
        <h1 className="hc-o5">50% off everything</h1>
        <p className="hc-open-body hc-o5b">+ free 1 ct diamond studs over $1,500</p>
        <div className="hc-open-cta">
          <Link className="hc-pill fill" href="/engagement-rings">Shop engagement rings <span aria-hidden="true">→</span></Link>
          {/* 2026-12-19: one button only. The second one was:
          <Link className="hc-pill line" href="/earrings">Shop earrings <span aria-hidden="true">→</span></Link> */}
        </div>
      </div>
      {/* 2026-12-24 night, later: he asked for her alone on the full screen, so the glass category cards are switched off (PHONE_CARDS); they are kept here to switch back on */}
      {PHONE_STILL && PHONE_CARDS && <nav className="hc-open-cats" aria-label="Shop by category">
        {PHONE_CATS.map(([label, href, pic]) => <Link key={href} href={href}><span>{label}</span><i aria-hidden="true">&rsaquo;</i>{pic && <img src={`/media/cats/${pic}.webp`} alt="" loading="lazy" />}</Link>)}
      </nav>}
      {/* 2026-12-25: on the film (PHONE_FILM) he chose "5" on /lab/film-cta.html: the sentence centred with one white button under it. The mono category row
          below is kept for her photo; to bring it back on the film too, remove the PHONE_FILM test here. */}
      {/* 2026-12-25 (chosen on /lab/audit.html: opening offer "B · dark strip along the bottom"): the offer on a solid dark strip, so it reads on every frame of the film */}
      {/* off since "5": <p className="hc-offer">{OFFER_LINE}</p> */}
      {PHONE_STILL && PHONE_FILM && <div className="hc-open-low film o5">
        {/* before "5": <p>{PHONE_LINE}</p> */}
        <p className="hc-o5m"><b>50% off everything</b><i>+ free 1 ct diamond studs over $1,500</i></p>
        <Link className="hc-pill fill" href="/engagement-rings">Shop engagement rings <span aria-hidden="true">→</span></Link>
      </div>}
      {PHONE_STILL && !PHONE_FILM && <div className="hc-open-low">
        <p>{PHONE_LINE}</p>
        <nav aria-label="Shop by category">{PHONE_CATS.map(([label, href]) => <Link key={href} href={href}><span>{label}</span><svg viewBox="0 0 9 14" aria-hidden="true"><path d="M1.5 1.5l5.5 5.5-5.5 5.5" /></svg></Link>)}</nav>
      </div>}
      <p className="hc-open-foot">Holiday sale · <b>50% off</b> · Limited time</p>
    </section>
  );
}
