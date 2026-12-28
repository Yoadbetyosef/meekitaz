import Link from "next/link";
import { RATING, REVIEWS, GIFT_PIC } from "@/lib/offer";

/* 2026-12-25 night, his choices on /lab/trust-places.html: under-button A · gift A · doubts A · bag A · menu B · promise B (cards, between, moments: off).
   The small shared pieces live here. Green is used only for the stars and the checks. To take any of them off, remove its line where it is used. */
const UNDER_CENTRED = true;
export const Check = () => <i className="tb-ck" aria-hidden="true">✓</i>;
export const Stars5 = () => <b className="tb-st" aria-hidden="true">★★★★★</b>;

/** under-button A: the stars and the green checks right under Add to bag. `gift` adds the free-studs check. */
export function UnderButton({ gift }: { gift?: boolean }) {
  // 2026-12-28 (chosen on the "under the Add to bag button" page: "1"): the stars centred and large, the checks in two columns under them,
  // then the arrival date and the labs line, each under a thin rule. To go back to the single wrapped line: set UNDER_CENTRED to false.
  if (UNDER_CENTRED) return (
    <div className="tb-under u1">
      <Link href="/#reviews" className="tb-sr"><Stars5 /><strong>{RATING}</strong><u>{REVIEWS} reviews</u></Link>
      <div className="tb-g2">
        {gift && <span><Check />Free 1 ct studs included</span>}
        <span><Check />30-day returns</span><span><Check />Lifetime warranty</span><span><Check />Free insured shipping</span>
      </div>
    </div>
  );
  return (
    <div className="tb-under">
      <Link href="/#reviews"><Stars5 /> {RATING} · {REVIEWS} reviews</Link>
      {gift && <span><Check />Free 1 ct studs included</span>}
      <span><Check />30-day returns</span><span><Check />Lifetime warranty</span><span><Check />Free insured shipping</span>
    </div>
  );
}

/** doubts A: the questions people have before they pay, each with a short answer. Home page and product pages. */
const QA: [string, string][] = [
  ["Is a lab-grown diamond real?", "Yes. It is a diamond, graded by IGI or GIA like any other, and the report comes with it."],
  ["What if the size is wrong?", "Your first resize is free."],
  ["What if I don’t love it?", "Return it within 30 days."],
  ["Can I see it first?", "Yes. Our Fifth Avenue showroom, or a video call with the stones on camera."],
  ["When does it arrive?", "About three weeks from your order, insured, free."],
  ["What if something breaks?", "Lifetime warranty on how it was made."],
];
export function Doubts() {
  return (
    <section className="tb-qa" aria-label="Good to know before you buy">
      {QA.map(([q, a]) => <div key={q}><b><Check />{q}</b><p>{a}</p></div>)}
    </section>
  );
}

/** promise B: one strong block before the footer on every page. */
export function PromiseBlock() {
  return (
    <section className="tb-pr" aria-label="Our promise">
      <b>Love it, or send it back.</b>
      <p><span><Check />30-day returns</span><span><Check />Lifetime warranty</span><span><Check />Free first resize</span><span><Check />Free insured shipping</span></p>
      <p><Link href="/#reviews"><Stars5 /> {RATING} from {REVIEWS} reviews</Link></p>
    </section>
  );
}

/** menu B: the gift at the top of the open menu. */
export function MenuGift() {
  return (
    <div className="tb-mg">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={GIFT_PIC} alt="" /><div><b>Free 1 ct diamond studs</b><small>With every order over $1,500</small></div></div>
  );
}
