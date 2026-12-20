"use client";
import Image from "next/image";
import { reviews } from "@/lib/data";
import Stars from "./Stars";

/* Home · films of the rings on the hand + the reviews (approved 2026-12-19 on /lab/films-reviews.html: films above, "Moving row",
   ground "Fade to white", heading with stars, green stars, cards with photo). The seven films are his own (public/media/hercarats/hand-N.mp4),
   silent and looping, in a row that drifts sideways; under them a small centred heading and the review cards.
   The section before this (heading on the left with arrows, cards only, no films) is kept whole in Reviews.old.tsx.txt. */
const FILMS = [1, 2, 3, 4, 5, 6, 7];

export default function Reviews() {
  return (
    <section className="rvf" id="reviews" aria-label="Reviews">
      <div className="rvf-films" aria-hidden="true">
        <div className="rvf-row">
          {[...FILMS, ...FILMS].map((n, i) => (
            <div className="rvf-fm" key={i}><video src={`/media/hercarats/hand-${n}.mp4`} poster={`/media/hercarats/hand-${n}.jpg`} muted loop playsInline autoPlay preload="metadata" /></div>
          ))}
        </div>
      </div>
      <div className="rvf-head"><div className="rvf-sum"><Stars /><span>Reviews</span></div><h2>Worn lightly, loved loudly</h2></div>
      <div className="rv-track">
        {reviews.map(r => (
          <article className="rv" key={r.name}>
            <div className="rv-img"><Image src={r.img} alt="" fill sizes="(max-width:767px) 80vw, 320px" quality={70} /></div>
            <div className="rv-body"><Stars /><p>“{r.text}”</p><div className="rv-who"><b>{r.name}</b><span>{r.city}</span><em>{r.product}</em></div></div>
          </article>
        ))}
      </div>
    </section>
  );
}
