import Image from "next/image";
import Link from "next/link";
import { newFancy } from "@/lib/data";

/* Home · Fancy colors, "Three portraits" (approved 2026-12-19): the three colours side by side on the page ground, all seen at once, nothing pinned
   and nothing swapping while you scroll. The colour comes from the photos only. The earlier block (one card pinned to the screen, the next colour
   flooding in from the NEW badge) is kept whole in NewFancy.pinned.old.tsx.txt; its styles (.nf-*) are still in globals.css. */
const CARDS: { href: string; img: string; alt: string; name: string; go: string; pos?: string }[] = [
  { href: "/fancy-colors", img: newFancy.img, alt: "Fancy yellow cushion diamond ring", name: "Fancy colors.", go: "Shop fancy colors" },
  // 2026-12-19: his own photo replaces the earlier pink one (newPink.img, the woman in the pink scarf), which is still in data.ts
  { href: "/fancy-colors?color=Pink", img: "/media/hercarats/fancy-pink.webp", alt: "Oval pink diamond ring worn with a diamond band", name: "Pink, obviously.", go: "Shop pink", pos: "50% 55%" },
  // 2026-12-19: his own photo replaces the earlier green one (newGreen.img, the woman with the ice cream), which is still in data.ts
  { href: "/gemstones", img: "/media/hercarats/fancy-green.webp", alt: "Emerald rings and an emerald drop earring", name: "Green with envy.", go: "Shop gemstones", pos: "50% 42%" },
];

export default function NewFancy() {
  return (
    <section className="fc3" id="new" aria-label="New: Fancy colors">
      <div className="fc3-head"><small>New &middot; Fancy colors</small><h2>Yellow, pink, green.</h2></div>
      <div className="fc3-row">
        {CARDS.map((c) => (
          <Link key={c.href} href={c.href} className="fc3-card">
            <span className="fc3-ph"><Image src={c.img} alt={c.alt} fill sizes="(max-width:767px) 92vw, 33vw" quality={78} style={c.pos ? { objectPosition: c.pos } : undefined} /></span>
            {/* name and button sit on the photo in white ("On the photo, white", approved 2026-12-19); the first version had them under the photo */}
            <span className="fc3-cap"><b>{c.name}</b><i>{c.go} <span aria-hidden="true">&rarr;</span></i></span>
          </Link>
        ))}
      </div>
    </section>
  );
}
