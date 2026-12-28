import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import LazyVideo from "@/components/LazyVideo";
import { getOneOfOneByHandles } from "@/lib/shopify";
import { photoSrc } from "@/lib/img";

// 2026-12-25: phones, home page: the same sliding row of four products as under her One of One photo, here under the first Fancy colors photo.
// The four are the ones he named later that day. Change the handles here to change the row.
const ROW = ["pink-pear-lab-grown-diamond-ring-in-14k-rose-white-gold-3-58-ctw", "yellow-radiant-lab-grown-diamond-ring-in-14k-yellow-white-gold-9-92-ctw", "pink-pear-lab-grown-diamond-pendant-necklace-in-14k-rose-gold-1-66-ctw", "yellow-oval-toi-et-moi-lab-grown-diamond-ring-in-14k-yellow-white-gold-2-46-ctw"];
// pieces shown by their turning film in place of the photo (he asked for it on the yellow radiant ring)
const FILMED = ["yellow-radiant-lab-grown-diamond-ring-in-14k-yellow-white-gold-9-92-ctw"];
// 2026-12-25, later: the same row under the green photo, with gemstone pieces (emerald; chosen for him to start with), and on the phone home page the
// pink photo is hidden (globals.css, .fc3-k2). Change the handles here to change the row.
const GEMS = ["green-emerald-lab-grown-diamond-ring-in-14k-white-gold-6-31-ctw", "marquise-aquamarine-eternity-band-in-yellow-gold-with-u-prong-setting", "pave-cushion-blue-sapphire-cluster-eternity-band-in-yellow-gold-with-prong-setting", "heart-cut-emerald-stud-earrings-in-platinum-with-basket-setting"]; // his picks, 2026-12-25 afternoon; the emerald studs stay from the first set
const SHOP = ["Shop Fancy Colors", "Shop Gemstones", "Shop Pink"];
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

/* Home · Fancy colors, "Three portraits" (approved 2026-12-19): the three colours side by side on the page ground, all seen at once, nothing pinned
   and nothing swapping while you scroll. The colour comes from the photos only. The earlier block (one card pinned to the screen, the next colour
   flooding in from the NEW badge) is kept whole in NewFancy.pinned.old.tsx.txt; its styles (.nf-*) are still in globals.css. */
const CARDS: { href: string; img: string; alt: string; name: string; go: string; pos?: string }[] = [
  // 2026-12-19: the same photo with its flat yellow backdrop swapped for the pale grey of the pink photo (edited in Higgsfield); the yellow original is newFancy.img in data.ts
  { href: "/fancy-colors", img: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261219_193515_9f7c2e62-71a3-45ba-b86c-c6f7960c5fe9.png", alt: "Fancy yellow cushion diamond ring", name: "Fancy colors.", go: "Shop fancy colors" },
  // 2026-12-19: his own photo replaces the earlier green one (newGreen.img, the woman with the ice cream), which is still in data.ts
  { href: "/gemstones", img: "/media/hercarats/fancy-green.webp", alt: "Emerald rings and an emerald drop earring", name: "Green with envy.", go: "Shop gemstones", pos: "50% 42%" },
  // 2026-12-19: his own photo replaces the earlier pink one (newPink.img, the woman in the pink scarf), which is still in data.ts
  { href: "/fancy-colors?color=Pink", img: "/media/hercarats/fancy-pink.webp", alt: "Oval pink diamond ring worn with a diamond band", name: "Pink, obviously.", go: "Shop pink", pos: "50% 55%" },
];

export default async function NewFancy() {
  const [row0, row1] = await Promise.all([ROW, GEMS].map(h => getOneOfOneByHandles(h).then(r => r.filter(i => i.image)).catch(() => [])));
  const rows = [row0, row1];
  return (
    <section className="fc3" id="new" aria-label="New: Fancy colors">
      <div className="fc3-head"><small>New &middot; Fancy colors</small><h2>Yellow, green, pink.</h2></div>
      <div className="fc3-row">
        {CARDS.map((c, k) => (
          <Fragment key={c.href}>
          <Link href={c.href} className={`fc3-card fc3-k${k}`}>
            <span className="fc3-ph"><Image src={c.img} alt={c.alt} fill sizes="(max-width:767px) 92vw, 33vw" quality={78} style={c.pos ? { objectPosition: c.pos } : undefined} /></span>
            {/* name and button sit on the photo in white ("On the photo, white", approved 2026-12-19); the first version had them under the photo */}
            <span className="fc3-cap"><b>{c.name}</b><i>{c.go} <span aria-hidden="true">&rarr;</span></i></span>
          </Link>
          {rows[k] && rows[k].length > 0 && (
            <div className="oo1-row fc3-prods">
              {rows[k].map(i => (
                <Link key={i.handle} href={`/products/${i.handle}`} className="oo1-p">
                  <span className="oo1-im">{i.video && FILMED.includes(i.handle) ? <LazyVideo src={i.video} poster={photoSrc(i.image!, 800, i.title)} label={i.title} /> : <img src={photoSrc(i.image!, 800, i.title)} alt={i.title} loading="lazy" />}</span>
                  <b>{i.title}</b>
                  <span className="oo1-m"><span>{usd(i.price)}</span>{i.compare && i.compare > i.price ? <s>{usd(i.compare)}</s> : null}</span>
                </Link>
              ))}
              <Link href={c.href} className="hp-shop">{SHOP[k]}</Link>
            </div>
          )}
          {/* 2026-12-28, his choice "B1" on /lab/home-cta.html: a dark Shop button always under the pieces (hp-shop inside the row on computers, hp-shop-m under the row on phones) */}
          {rows[k] && rows[k].length > 0 && <Link href={c.href} className="hp-shop-m">{SHOP[k]}</Link>}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
