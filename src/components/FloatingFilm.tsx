/* Home · Floating collection, "Centre stage" (approved 2026-12-19): the film of the threaded marquise sits in the middle and melts into the page
   (no box around it), the headline is split either side of it, and the tag, the small mono line and the button sit under it.
   The earlier layout (film left, italic blue note, big headline, the white M) is kept whole in FloatingFilm.old.tsx.txt; its styles are still in globals.css. */
export default function FloatingFilm() {
  return (
    <section className="flc" aria-label="Floating collection">
      <div className="flc-film"><video src="/media/floating-diamond.mp4" poster="/media/floating-diamond-poster.webp" muted loop playsInline autoPlay preload="metadata" aria-label="A marquise diamond threaded onto a gold chain through a drilled channel, with no prongs" /></div>
      <h2 className="flc-h"><span className="flc-l">Light, <br />all the</span> <span className="flc-r">way <br />through.</span></h2>
      <div className="flc-b">
        <span className="flc-eb">only at Carat Reign</span>
        <p className="flc-lab">No prongs &middot; 360&deg; of light</p>
        <a href="/floating" className="flc-cta">Shop floating <span aria-hidden="true">&rarr;</span></a>
      </div>
    </section>
  );
}
