"use client";
import Image from "next/image";
import { reviews } from "@/lib/data";
import Stars from "./Stars";

/* Home · films of the rings on the hand + the reviews (approved 2026-12-19 on /lab/films-reviews.html: films above, "Moving row",
   ground "Fade to white", heading with stars, green stars, cards with photo). The seven films are his own (public/media/hercarats/hand-N.mp4),
   silent and looping, in a row that drifts sideways; under them a small centred heading and the review cards.
   The section before this (heading on the left with arrows, cards only, no films) is kept whole in Reviews.old.tsx.txt. */
const FILMS = [1, 2, 3, 4, 5, 6, 7];

/* cards={false}: only the row of hand films (used on product pages since 2026-12-20, in place of "You may also like"). */
type Rv = { img: string; text: string; name: string; city: string; product: string };
/* list: the reviews to show (product pages pass the real ones); without it, the home page's own list. */
export default function Reviews({ cards = true, list }: { cards?: boolean; list?: Rv[] }) {
  const all: Rv[] = list || reviews;
  return (
    <section className="rvf" id="reviews" aria-label="Reviews">
      <div className="rvf-films" aria-hidden="true">
        <div className="rvf-row">
          {[...FILMS, ...FILMS].map((n, i) => (
            <div className="rvf-fm" key={i}><video src={`/media/hercarats/hand-${n}.mp4`} poster={`/media/hercarats/hand-${n}.jpg`} muted loop playsInline autoPlay preload="metadata" /></div>
          ))}
        </div>
      </div>
      {cards && (<>
      <div className="rvf-head"><div className="rvf-sum"><Stars /><span className="rvf-tag">Reviews</span></div><h2>Worn lightly, loved loudly</h2></div>
      {/* 2026-12-19 night: "6 · Two moving rows" from /lab/reviews-ways.html: text cards with a small round face, in two rows that drift
          in opposite directions. The row of photo cards before this is kept whole in Reviews.cards.old.tsx.txt. */}
      <div className="rvm">
        {[all.slice(0, Math.ceil(all.length / 2)), all.slice(Math.ceil(all.length / 2))].map((half, k) => (
          <div className={`rvm-row${k ? " b" : ""}`} key={k}>
            {[...half, ...half].map((r, i) => (
              <article className="rvm-c" key={i} aria-hidden={i >= half.length}>
                <Stars />
                <p>“{r.text}”</p>
                <div className="rvm-by"><span className={`rvm-face${r.img ? "" : " ini"}`}>{r.img ? <Image src={r.img} alt="" fill sizes="40px" quality={70} /> : r.name.charAt(0)}</span><div className="rvm-who"><b>{r.name}</b><span>{r.city}</span><em>{r.product}</em></div></div>
              </article>
            ))}
          </div>
        ))}
      </div>
      </>)}
    </section>
  );
}
