import Link from "next/link";
import { SALE_LINE, RATING, REVIEWS, TRUST } from "@/lib/offer";

const IC = [
  <svg key="r" viewBox="0 0 24 24"><path d="M4 8h11a5 5 0 0 1 0 10H8M4 8l4-4M4 8l4 4" /></svg>,
  <svg key="w" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /></svg>,
  <svg key="s" viewBox="0 0 24 24"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.7" /><circle cx="17" cy="18" r="1.7" /></svg>,
  <svg key="z" viewBox="0 0 24 24"><circle cx="12" cy="13" r="7" /><path d="M9 4h6" /></svg>,
];

/* 2026-12-25 (his note: "one line, with the green ones, that moves up there"): ONE grey line at the top of every page, moving slowly:
   the sale, the green stars with the rating, and the four promises. It replaces the dark sale bar (SaleBar.tsx) and the grey trust line
   under it (TrustLine.tsx); both files are still here. To go back: in layout.tsx render <SaleBar /> and in page.tsx <TrustLine />. */
function Run({ hidden }: { hidden?: boolean }) {
  return (
    <span className="tk-run" aria-hidden={hidden || undefined}>
      <span className="tk-i tk-sale">{SALE_LINE[0]} · <b>{SALE_LINE[1]}</b></span>
      <span className="tk-i">{SALE_LINE[2]}</span>
      <Link href="/#reviews" className="tk-i" tabIndex={hidden ? -1 : undefined}><b className="tk-s" aria-hidden="true">★★★★★</b>{RATING}{/* 2026-12-28, his note: the top line shows the stars and 4.9 only. Before: {RATING} · {REVIEWS} reviews */}</Link>
      {TRUST.map((t, k) => <span key={t} className="tk-i">{IC[k]}{t}</span>)}
    </span>
  );
}
export default function TopLine() {
  return <div className="sbar tk" role="note"><div className="tk-move"><Run /><Run hidden /></div></div>;
}
