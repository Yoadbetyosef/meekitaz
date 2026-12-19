"use client";
import Link from "next/link";

/* Home · Shop by category — "poster tiles" (approved 2026-11-04). One row that slides sideways, as before. Each tile is one of our
   editorial photos in black and white with the category name at the bottom; the tile that is "awake" (hover on computers, tap on
   phones; the first one to begin with) shows in colour with our line above the name, two small plus marks, "CARAT REIGN · …" vertical
   on the side, and a small Enter. */
const TILES = [
  { href: "/engagement-rings", title: "Engagement rings", sub: "One stone. The whole conversation.", lab: "The rings", img: "/media/cats/engagement-rings.webp" },
  // 2026-12-19: Diamonds is no longer shown as a category (to show it again, uncomment):
  // { href: "/diamonds", title: "Diamonds", sub: "Loose stones, serious sizes.", lab: "The stones", img: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261104_202102_c2afd35d-2395-4d43-bcc1-c6e2113deeb4.png", pos: "50% 50%" }, // the emerald in tweezers, colourised (Higgsfield, 2026-11-04),
  { href: "/earrings", title: "Earrings", sub: "A ball cap. Two carats.", lab: "The studs", img: "/media/cats/earrings.webp" },
  { href: "/necklaces", title: "Necklaces", sub: "Layered. Then layered again.", lab: "The neck", img: "/media/cats/necklaces.webp" },
  { href: "/bracelets", title: "Bracelets", sub: "Stacked for breakfast.", lab: "The wrist", img: "/media/cats/bracelets.webp" },
  { href: "/bands", title: "Bands", sub: "The one you never take off.", lab: "The bands", img: "/media/cats/bands.webp" },
  { href: "/fancy-colors", title: "Fancy colors", sub: "Pink is a neutral.", lab: "The colours", img: "/media/cats/fancy-colors.webp" },
  { href: "/one-of-one", title: "One of One", sub: "Made once. Never again.", lab: "Made once", img: "/media/cats/one-of-one.webp" },
];

/* 2026-12-19: the section is now "Circles" on the site's pale ground: round photos in one row with the name under each, title centred.
   The poster tiles that stood here before are kept whole in Categories.tiles.old.tsx.txt (their styles are still in globals.css). */
export default function Categories() {
  return (
    <section className="sec cc-sec" id="shop" aria-label="Shop by category">
      <div className="cc-head"><small>The collection</small><h2>Shop by category</h2></div>
      <div className="cc-row">
        {TILES.map((t, i) => (
          <Link key={t.href} href={t.href} className="cc">
            <span className="cc-ph"><img src={t.img} alt="" loading={i < 5 ? "eager" : "lazy"} style={"pos" in t ? { objectPosition: (t as { pos: string }).pos } : undefined} /></span>
            <b>{t.title}</b>
          </Link>
        ))}
      </div>
    </section>
  );
}
