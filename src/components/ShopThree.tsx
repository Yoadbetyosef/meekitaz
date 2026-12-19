import Image from "next/image";
import Link from "next/link";

/* Home · Shop earrings, necklaces, bracelets (approved 2026-12-19): one photo in the middle of the page with small rounded corners,
   and three frosted "ice" buttons in a row on the bottom of the photo. Chosen on /lab/shop-middle.html as
   "1 · Ice on the photo", photo Tall, corners Small, ground Page grey. The other designs of that round are still on that page,
   and the first round (photo flush left) is on /lab/shop-three.html. */
const LINKS = [
  { href: "/earrings", label: "Shop earrings" },
  { href: "/necklaces", label: "Shop necklaces" },
  { href: "/bracelets", label: "Shop bracelets" },
];

export default function ShopThree() {
  return (
    <section className="sh3" aria-label="Shop earrings, necklaces and bracelets">
      <div className="sh3-ph">
        <Image src="/media/hercarats/shop-three-sq.webp" alt="Stud and hoop earrings, a tennis necklace with a gold chain, and a station bracelet" fill sizes="(max-width:767px) 92vw, 60vw" quality={78} />
        <div className="sh3-row">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="sh3-btn">{l.label} <span aria-hidden="true">&rarr;</span></Link>
          ))}
        </div>
      </div>
    </section>
  );
}
