import Link from "next/link";
import { getOneOfOneByHandles } from "@/lib/shopify";

/* Home, phones only · Ready to ship (2026-12-25, his choice "3 · Full picture, words inside" on /lab/rts-phone.html): no sliding strip of films; the film
   of one ring fills almost the whole screen on the page ground, with the heading (the size of the Floating sentence) and a mono link on it in white.
   The film is the product's own (metafield meekitaz.video). On phones this stands in place of the black Ready to ship screen (<BlackRise><ReelStrip />),
   which is hidden there in globals.css (.rtsp block) and unchanged on computers. */
const FILM_OF = "emerald-lab-grown-diamond-three-stone-ring-in-14k-white-gold-2-6-ct";

export default async function RtsPhone() {
  const [p] = await getOneOfOneByHandles([FILM_OF]).catch(() => []);
  if (!p?.video) return null;
  return (
    <section className="rtsp" aria-label="Ready to ship">
      <Link href="/ready-to-ship" className="rtsp-f">
        <video src={p.video} muted loop playsInline autoPlay preload="metadata" aria-hidden="true" />
        <span className="rtsp-in"><b>In stock and ready to ship.</b></span>
      </Link>
      {/* he asked for the link under the film, on the page ground, not on the film */}
      <Link href="/ready-to-ship" className="rtsp-go">Shop ready to ship <span aria-hidden="true">&rarr;</span></Link>
    </section>
  );
}
