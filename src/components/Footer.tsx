import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/data";
import { legalLinks } from "@/lib/legal";
import FooterFx from "./FooterFx";
import FooterSignup from "./FooterSignup";
import Logo from "./Logo";

/** The closing of the site, "3 · White, giant name" (approved 2026-12-19 night on /lab/footer-new.html) with an email sign-up for offers and updates:
    a clean white footer, the close-up with the ring as a small card beside the line and the button, the sign-up under them, three columns of links,
    and the Carat Reign name across the full width at the bottom. It is still revealed under the page as the page lifts (FooterFx).
    The pink footer before it ("Shhh.", the woman with the scarf behind the giant white name) is kept whole in Footer.pink.old.tsx.txt; its styles are still in globals.css. */
export default function Footer() {
  return (
    <footer className="mkfoot f3" id="mkfoot">
      <div className="mkfoot-in" id="mkfoot-in">
        <div className="f3-up">
          <div className="f3-l">
            <div className="f3-rw">
              <div className="f3-ph"><Image src="/media/hercarats/footer-ring.webp" alt="An emerald-cut diamond ring and a diamond stud" fill sizes="220px" quality={78} /></div>
              <div className="f3-say"><p>Serious diamonds,<br />worn lightly.</p><Link href="/engagement-rings" className="f3-btn">Shop the collection <span aria-hidden="true">&rarr;</span></Link></div>
            </div>
            <FooterSignup />
          </div>
          <div className="f3-cols">
            <nav aria-label="Shop"><b>Shop</b>{categories.filter(c => c.slug !== "diamonds").map(c => <Link key={c.slug} href={`/${c.slug}`}>{c.nav}</Link>)}</nav>
            <nav aria-label="House"><b>House</b><Link href="/#reviews">Reviews</Link><Link href="/#contact">Private clients</Link><a href="mailto:hello@caratreign.com"><span className="f3-em-l">hello@caratreign.com</span><span className="f3-em-s">Email us</span>{/* phones show the short words: the address does not fit a narrow column */}</a><a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a></nav>
            <nav aria-label="Help"><b>Help</b>{legalLinks.map(l => <Link key={l.href} href={l.href}>{l.label}</Link>)}</nav>
          </div>
        </div>
        <div className="f3-giant" aria-hidden="true"><Logo className="f3-logo" /></div>
        <div className="f3-base"><span>&copy; {new Date().getFullYear()} Carat Reign &middot; New York</span><span>Lab-grown diamonds, graded by IGI or GIA</span></div>
      </div>
      <FooterFx />
    </footer>
  );
}
