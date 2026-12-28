/* Home · Floating collection, "Centre stage" (approved 2026-12-19): the film of the threaded marquise sits in the middle and melts into the page
   (no box around it), the headline is split either side of it, and the tag, the small mono line and the button sit under it.
   The film is the sharper 1080 one he sent on 2026-12-19, played forwards then backwards so the loop has no jump (the first, softer film is still at /media/floating-diamond.mp4).
   The earlier layout (film left, italic blue note, big headline, the white M) is kept whole in FloatingFilm.old.tsx.txt; its styles are still in globals.css. */
import Link from "next/link";
import LazyVideo from "@/components/LazyVideo";
import { getOneOfOneByHandles } from "@/lib/shopify";
import { photoSrc } from "@/lib/img";

// 2026-12-25, phones, home page (his choice on /lab/floating-phone.html: the film and lettering of "2" with the sentence of "3", and "Explore Floating"
// in mono in place of the black button): the film first, the sentence large and centred under it, the mono link, then a sliding row of four Floating
// pieces. He did not name the four; these were chosen for him to start with. Change the handles here to change the row.
const ROW = ["marquise-lab-grown-diamond-earrings-in-14k-yellow-gold-1-76-ctw", "lab-grown-diamond-bracelet-in-14k-yellow-gold-2-7-ctw", "lab-grown-diamond-necklace-in-14k-yellow-gold-6-38-ctw", "lab-grown-diamond-earrings-in-14k-yellow-gold-2-53-ctw"]; // his picks, sent as four screenshots (2026-12-25 afternoon)
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export default async function FloatingFilm() {
  const row = (await getOneOfOneByHandles(ROW).catch(() => [])).filter(i => i.image);
  return (
    <section className="flc" aria-label="Floating collection">
      <div className="flc-film">{/* before 2026-12-25: <video src=... poster=... muted loop playsInline autoPlay preload="metadata" aria-label=... /> */}<LazyVideo src="/media/floating-diamond-hd.mp4" poster="/media/floating-diamond-hd-poster.webp" label="A marquise diamond threaded onto a gold chain through a drilled channel, with no prongs" /></div>
      <h2 className="flc-h"><span className="flc-l">Light, <br />all the</span> <span className="flc-r">way <br />through.</span></h2>
      <div className="flc-b">
        <span className="flc-eb">only at Carat Reign</span>
        <p className="flc-lab">No prongs &middot; 360&deg; of light</p>
        <a href="/floating" className="flc-cta">Shop floating <span aria-hidden="true">&rarr;</span></a>
      </div>
      <p className="flc-mh">We drill a hair-thin channel through the diamond, so it floats on the chain.</p>
      <Link href="/floating" className="flc-mgo">Explore Floating <span aria-hidden="true">&rarr;</span></Link>
      {row.length > 0 && (
        <div className="oo1-row flc-prods">
          {row.map(i => (
            <Link key={i.handle} href={`/products/${i.handle}`} className="oo1-p">
              <span className="oo1-im"><img src={photoSrc(i.image!, 800, i.title)} alt={i.title} loading="lazy" /></span>
              <b>{i.title}</b>
              <span className="oo1-m"><span>{usd(i.price)}</span>{i.compare && i.compare > i.price ? <s>{usd(i.compare)}</s> : null}</span>
            </Link>
          ))}
          <Link href="/floating" className="hp-shop">Shop Floating</Link>
        </div>
      )}
      {/* 2026-12-28, his choice "B1" on /lab/home-cta.html: a dark Shop button always under the pieces (hp-shop inside the row on computers, hp-shop-m under the row on phones) */}
      {row.length > 0 && <Link href="/floating" className="hp-shop-m">Shop Floating</Link>}
    </section>
  );
}
