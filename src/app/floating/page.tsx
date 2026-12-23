import Link from "next/link";
import ProductBrowser from "@/components/ProductBrowser";
import FloatingHeroVideo from "@/components/FloatingHeroVideo";
import { getProductsByQuery } from "@/lib/shopify";
import { floatingQuery } from "@/lib/ringfilters";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Floating Collection — CARAT REIGN",
  description: "No prongs, no bezel: each lab-grown diamond threaded onto the gold through a tiny drilled channel, so light comes in from every side.",
};

const KINDS = ["Earrings", "Necklaces", "Bracelets"];

/* /floating, 2026-12-23 (chosen on /lab/floating-page.html: "1 · Opening band" on computers, "4 · Film wall" on phones).
   The page is laid out like every other collection page (full-width list, four in a row). On computers it opens with the film beside the
   name and the three steps, and the drilled marquise sits in the list as a tile. On phones the film fills the first screen with the name
   on it, and the three steps come after two rows on the butter panel.
   The page before this (film fixed on the left half, list on the right) is kept in page.split-D.old.tsx.txt, with its styles (.flpD-*) still in globals.css. */
export default async function FloatingPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type = "" } = await searchParams;
  const kind = KINDS.includes(type) ? type : ""; // opens on All
  const r = await getProductsByQuery(floatingQuery(kind), { first: 24, sort: "new" }).catch(() => null);
  const steps = (
    <div className="flx-steps">
      <div><b>01</b><h4>Drilled</h4><p>A channel finer than a hair is laser-drilled through the tip of the stone.</p></div>
      <div><b>02</b><h4>Threaded</h4><p>A single gold ring passes through it and onto the chain. Nothing grips the diamond.</p></div>
      <div><b>03</b><h4>Free</h4><p>Light comes in from every side and leaves as fire. It moves when you move.</p></div>
    </div>
  );
  const tile = <div className="flx-tile"><img src="/media/floating-diamond.webp" alt="A marquise diamond threaded onto a gold chain through a drilled channel" loading="lazy" /><span>How it floats</span></div>;
  const howPhone = <div className="flx-how"><p className="flx-eye"><i />How it floats</p><h3>Light, all the way through.</h3>{steps}</div>;
  return (
    <main className="flp flx">
      {/* computers: the opening band */}
      <section className="flx-band" aria-label="The Floating collection">
        <div className="flx-film"><FloatingHeroVideo when="computer" /></div>
        <div className="flx-tx">
          <div>
            <p className="flx-eye"><i />Floating collection</p>
            <h1>Floating.</h1>
            <p className="flx-sub"><em>Light, all the way through.</em> No prongs, no bezel: each diamond is threaded onto the gold through a tiny drilled channel.</p>
          </div>
          {steps}
        </div>
      </section>
      {/* phones: the film wall */}
      <section className="flx-wall" aria-label="The Floating collection">
        <FloatingHeroVideo when="phone" />
        <div className="flx-wall-in">
          <div><p className="flx-eye"><i />Floating collection</p><h2 className="flx-h1">Floating.</h2><p className="flx-it">Light, all the way through.</p></div>
          <div className="flx-card"><img src="/media/floating-diamond.webp" alt="" loading="lazy" /><div><h4>How it floats</h4><p>A channel finer than a hair is drilled through the stone and a single gold ring passes through it. Nothing grips the diamond.</p></div></div>
        </div>
      </section>
      <div className="catbody flx-body" id="results">
        <div className="flx-hd">
          <p className="flx-eye"><i />Floating collection</p>
          <nav className="flpD-tabs" aria-label="Jewelry type">
            {["", ...KINDS].map(k => (
              <Link key={k || "all"} href={k ? `/floating?type=${k}` : "/floating"} scroll={false} className={kind === k ? "on" : ""} aria-current={kind === k ? "page" : undefined}>{k || "All"}</Link>
            ))}
          </nav>
        </div>
        {r && r.products.length > 0 && <ProductBrowser key={kind} handle="floating" style={kind} sort0="new" initial={r.products} hasNext={r.hasNext} cursor={r.cursor} slot={tile} slotAt={8} slotM={howPhone} slotAtM={4} />}
      </div>
    </main>
  );
}
