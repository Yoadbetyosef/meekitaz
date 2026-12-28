import Link from "next/link";
import { getOneOfOne, getOneOfOneByHandles } from "@/lib/shopify";

// the four pieces on the home page, chosen by hand: the toi-et-moi ring, the princess-and-pear studs, the charm necklace, the drop bracelet
const PICKS = ["one-of-one-sjr63597pe-y", "one-of-one-sjpse210110pepr", "one-of-one-sjn08248", "one-of-one-sjbr20793"];
import { photoSrc } from "@/lib/img";

// 2026-12-25: the four products in the sliding row under her photo on the phone home page ("2 · Tall row" on /lab/home-products.html). The earrings he
// sent are first; the ring, necklace and bracelet are the ones he named the same day. Change the handles here to change the row.
const ROW = ["lab-grown-diamond-earrings-in-14k-yellow-gold-3-59-ctw" /* before: lab-grown-diamond-earrings-in-14k-yellow-gold-2-5-ctw-sjpse210257 */, "oval-lab-grown-diamond-ring-in-14k-yellow-gold-2-9-ctw", "lab-grown-diamond-necklace-in-14k-yellow-gold-4-57-ctw", "oval-lab-grown-diamond-bracelet-in-14k-yellow-gold-1-5-ctw"];
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

/* Home · the one-of-ones, "Four in her gaze" (approved 2026-12-19): the new photo sits on the left and melts into the page with no frame; she looks
   up and to the right, so the four pieces sit there, top right, on small white tiles; the small heading and the button sit bottom right.
   Phones: she is on top, the four pieces under her, then the heading. Tag a product "One of One" in Shopify and it can appear here; when it sells
   it stays, marked Claimed. The earlier section (the woman in the scarf in front of a giant "MADE ONCE.") is kept whole in OneOfOne.madeonce.old.tsx.txt;
   its styles (.oo2-*, .ooo-*) are still in globals.css. */
export default async function OneOfOne() {
  const picks = await getOneOfOneByHandles(PICKS).catch(() => []);
  const items = picks.length >= 4 ? picks : [...picks, ...(await getOneOfOne(8).catch(() => [])).filter(x => !picks.some(p => p.handle === x.handle))].slice(0, 4);
  const claimed = items.filter(i => i.claimed).length;
  const row = await getOneOfOneByHandles(ROW).catch(() => []);
  return (
    <section className="oo1" aria-label="One of One">
      <div className="oo1-her"><img src="/media/hercarats/one-of-one-gaze.webp" alt="" loading="lazy" />
        {/* 2026-12-25: on the phone home page her photo carries the same words as the Fancy colors photos (name and an underlined link), bottom left;
            the whole photo is the link. Shown only there (globals.css, .oo1-cap). */}
        <Link href="/one-of-one" className="oo1-cap fc3-cap"><b>One <br className="cap-br" />of One.</b><i>Shop one of one <span aria-hidden="true">&rarr;</span></i></Link>
      </div>
      {row.length > 0 && (
        <div className="oo1-row">
          {row.filter(i => i.image).map(i => (
            <Link key={i.handle} href={`/products/${i.handle}`} className="oo1-p">
              <span className="oo1-im"><img src={photoSrc(i.image!, 800, i.title)} alt={i.title} loading="lazy" /></span>
              <b>{i.title}</b>
              <span className="oo1-m"><span>{usd(i.price)}</span>{i.compare && i.compare > i.price ? <s>{usd(i.compare)}</s> : null}</span>
            </Link>
          ))}
          <Link href="/one-of-one" className="hp-shop">Shop One of One</Link>
        </div>
      )}
      {/* 2026-12-28, his choice "B1" on /lab/home-cta.html: a dark Shop button always under the pieces (hp-shop inside the row on computers, hp-shop-m under the row on phones) */}
      {row.length > 0 && <Link href="/one-of-one" className="hp-shop-m">Shop One of One</Link>}
      {/* 2026-12-19 evening: the words, the four pieces and the button are one column in reading order (label, heading, pieces, button),
          centred in the height of the section. Before, the pieces sat top right and the heading with the button sat alone bottom right. */}
      <div className="oo1-col">
        <div className="oo1-copy">
          <p className="oo1-lab">One of One{claimed ? ` · ${claimed} claimed` : ""}</p>
          <h2>Made once. Never again.</h2>
        </div>
        {items.length > 0 && (
          <div className="oo1-zone">
            {items.slice(0, 4).map(i => (
              <Link key={i.handle} href={`/products/${i.handle}`} className={`oo1-p${i.claimed ? " is-claimed" : ""}`}>
                <span className="oo1-im">{i.image && <img src={photoSrc(i.image, 500, i.title)} alt={i.title} loading="lazy" />}{i.claimed && <em>Claimed</em>}</span>
                <b>{i.title}</b>
                <span className="oo1-m"><i>{i.sub}</i><span>{usd(i.price)}</span></span>
              </Link>
            ))}
          </div>
        )}
        <Link href="/one-of-one" className="oo1-btn">See the one-of-ones <span aria-hidden="true">&rarr;</span></Link>
      </div>
    </section>
  );
}
