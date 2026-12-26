import { SALE_LINE, PHONE_SHOWN, PHONE_TEL } from "@/lib/offer";

/* 2026-12-25 (chosen on /lab/audit.html: sale bar "A · one line"): the dark sale bar at the top of every page. On computers the phone number
   sits at its right end. To take it off: remove <SaleBar /> from src/app/layout.tsx (the page moves back up by itself, see .sbar in globals.css). */
export default function SaleBar() {
  return (
    <div className="sbar" role="note">
      <span className="sbar-t">{SALE_LINE[0]} <i>·</i> <b>{SALE_LINE[1]}</b> <i>·</i> {SALE_LINE[2]}</span>
      <a className="sbar-tel" href={`tel:${PHONE_TEL}`}>{PHONE_SHOWN}</a>
    </div>
  );
}
