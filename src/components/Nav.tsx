"use client";
import { MenuGift } from "./TrustBits";
import NavMega, { MEGA } from "./NavMega";
import Logo from "./Logo";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { menuTiles as allMenuTiles } from "@/lib/data";
// 2026-12-19: Diamonds is no longer shown as a category. Its page still exists (the ring builder uses it to pick a stone); to show it again, drop this filter and put it back in BAR_LINKS.
const menuTiles = allMenuTiles.filter(t => t.href !== "/diamonds");
import { useCart } from "./CartProvider";
import SearchPalette from "./SearchPalette";

// 2026-12-19 (evening): every category sits in the bar, in mono capitals (the way the Rolu bar is set). Before that the bar had three in Jost
// (Engagement rings, Earrings, Necklaces) and the rest behind the "All categories" button; that button now shows only where the seven do not fit.
// 2026-12-20: the phone sign in the top bar. Put the number here (digits with country code, e.g. "+12125550100") and the sign calls it;
// while it is empty the sign leads to the Private clients form.
const PHONE = "+19174954300"; // 2026-12-25: his number, +1 917-495-4300 (was empty: the sign led to the contact form)
// 2026-12-23: with the pointer on a name, a sheet of that category's shortcuts opens under the bar (NavMega.tsx). false: the names are plain links, as before.
const NAV_MEGA = true;
const BAR_LINKS = [{ href: "/engagement-rings", label: "Engagement rings" }, { href: "/earrings", label: "Earrings" }, { href: "/necklaces", label: "Necklaces" }, { href: "/bracelets", label: "Bracelets" }, { href: "/bands", label: "Bands" }, { href: "/fancy-colors", label: "Fancy colors" }, { href: "/one-of-one", label: "One of One" }, { href: "/ready-to-ship", label: "Ready to ship" }];
const SUBS: Record<string, string> = { "/engagement-rings": "One stone. The whole conversation.", "/diamonds": "Loose stones, serious sizes.", "/earrings": "A ball cap. Two carats.", "/necklaces": "Layered. Then layered again.", "/bracelets": "Stacked for breakfast.", "/bands": "The one you never take off.", "/gemstones": "Emerald, sapphire, ruby." };
const t_sub = (t: { href: string; sub?: string }) => t.sub || SUBS[t.href] || "";
// The two photos of the phone menu: the ones he picked on /lab/menu-photos.html (2026-12-27). Before them it showed the Necklaces and Bracelets menu photos.
const M1_PHOTOS = [
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3DSL63TGngiexHNYyHPnuPUiRZB/hf_20261019_024828_c7f5e352-cb14-4d30-ae23-e7a19ea500a8.png", href: "/one-of-one", label: "One of One", pos: "50% 50%" },
  { src: "/media/hercarats/opening-still-m.webp", href: "/engagement-rings", label: "Engagement rings", pos: "50% 50%" },
];
// The phone menu (2026-12-27): three groups that open, then two plain links.
const M1: { label: string; links: [string, string][] }[] = [
  { label: "Engagement", links: [["Engagement Rings", "/engagement-rings"], ["Bands", "/bands"]] },
  { label: "Jewelry", links: [["Earrings", "/earrings"], ["Necklaces", "/necklaces"], ["Bracelets", "/bracelets"], ["Gemstones", "/gemstones"]] },
  { label: "Collections", links: [["One of One", "/one-of-one"], ["Fancy Colors", "/fancy-colors"], ["Floating", "/floating"], ["Ready to ship", "/ready-to-ship"]] },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [wishN, setWishN] = useState(0);
  useEffect(() => { const r = () => { try { setWishN(JSON.parse(localStorage.getItem("mk_wish") || "[]").length); } catch { setWishN(0); } }; r(); window.addEventListener("mk-wish", r); return () => window.removeEventListener("mk-wish", r); }, []);
  const pathname = usePathname();
  const { bagCount, setOpen: openCart } = useCart();
  const count = bagCount;
  useEffect(() => { setOpen(false); setSearching(false); }, [pathname]);
  // ⌘K / Ctrl+K opens search from anywhere
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(false); openCart(false); setSearching(s => !s); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [openCart]);
  useEffect(() => { document.body.style.overflow = open || searching ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open, searching]);
  // The bar is clear with white lettering only at the very top of the home page (over the film); anywhere else it is frosted light with ink lettering.
  const [top, setTop] = useState(true);
  useEffect(() => { const f = () => setTop(window.scrollY < 40); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  const [sec, setSec] = useState(""); // phones: which group of the menu is open
  const [on, setOn] = useState(0); // which category's photo shows in the frame of the open menu
  // the sheet under the bar: opens with the pointer on a name (computers), stays while the pointer is on it, closes a moment after it leaves
  const [mega, setMega] = useState(""); const megaT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const megaOpen = (href: string) => { if (!NAV_MEGA || !MEGA[href] || !window.matchMedia("(hover:hover) and (min-width:1181px)").matches) return; if (megaT.current) clearTimeout(megaT.current); setMega(href); };
  const megaStay = () => { if (megaT.current) clearTimeout(megaT.current); };
  const megaLater = () => { if (megaT.current) clearTimeout(megaT.current); megaT.current = setTimeout(() => setMega(""), 240); };
  useEffect(() => { setMega(""); }, [pathname]);
  const clear = pathname === "/" && top && !open && !mega;
  // 2026-12-20, phones: on every page the bar is see-through (no frost) until the first scroll, then it turns frosted.
  const [atTop, setAtTop] = useState(true);
  useEffect(() => { const f = () => setAtTop(window.scrollY < 6); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, [pathname]);
  // 2026-12-24 night, phones: on the home page the bar stays see-through with white lettering for as long as the opening photo is behind it (class "onopen").
  const [onOpen, setOnOpen] = useState(true);
  useEffect(() => { const f = () => setOnOpen(window.scrollY < window.innerHeight - 270) /* ends before the words low on the photo pass under the bar, so the logo never sits on them */; f(); window.addEventListener("scroll", f, { passive: true }); window.addEventListener("resize", f); return () => { window.removeEventListener("scroll", f); window.removeEventListener("resize", f); }; }, [pathname]);
  return (
    <>
      {/* Carat Reign top bar (approved 2026-12-19): logo on the left, categories in the middle, "All categories" opens the menu.
          The pink glass pill that stood here before is kept whole in NavPill.old.tsx.txt (and its styles are still in globals.css). */}
      <nav className={`crb${clear ? " clear" : ""}${open ? " open" : ""}${atTop && !open ? " attop" : ""}${mega ? " mega" : ""}${pathname === "/" && onOpen && !open ? " onopen" : ""}`} aria-label="Main">
        <Link href="/" className="crb-logo" aria-label="Carat Reign, home"><Logo className="crb-logo-svg" /></Link>
        <div className="crb-mid">
          {BAR_LINKS.map(l => { const on = pathname === l.href || pathname.startsWith(l.href + "/"); return <Link key={l.href} href={l.href} className={`crb-link${on ? " on" : ""}${mega === l.href ? " hov" : ""}`} aria-current={on ? "page" : undefined} onMouseEnter={() => megaOpen(l.href)} onMouseLeave={megaLater} onClick={() => setMega("")}>{l.label}</Link>; })}
          <button className="crb-all" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Menu"} onClick={() => setOpen(o => !o)}>
            {/* 2026-12-20 night, phones: three lines in place of the white Shop button ("1 · Hamburger right", /lab/mobile-menu.html) */}<span className="crb-burg" aria-hidden="true"><i /><i /><i /></span>
            <span className="crb-all-d">{open ? "Close" : "All categories"}</span><span className="crb-all-m">{open ? "Close" : "Menu"}</span>{/* phones show this word in place of the three lines since 2026-12-24 (it said "Shop" before and was hidden) */}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
          </button>
        </div>
        <div className="crb-r">
          <a className="crb-ic crb-tel" href={PHONE ? `tel:${PHONE}` : "/#contact"} aria-label="Call us">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6.6 3.8h3l1.5 3.9-2 1.3a11.500 11.500 0 0 0 5.900 5.900l1.300-2 3.900 1.500v3a1.800 1.800 0 0 1-1.900 1.800A15.700 15.700 0 0 1 4.800 5.700 1.800 1.800 0 0 1 6.600 3.800z" /></svg>
          </a>
          <button className="nav-wish crb-ic" aria-label={`My Dream list${wishN ? `, ${wishN} saved` : ""}`} onClick={() => { setOpen(false); openCart(false); window.dispatchEvent(new Event("mk-dream-open")); }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.6 4.6 7 4.6c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.7-1.8 4.6-9.3 9.2-9.3 9.2z" /></svg>
            {wishN > 0 && <b>{wishN}</b>}
          </button>
          <button className="crb-ic" aria-label="Search" onClick={() => { setOpen(false); openCart(false); setSearching(true); }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          </button>
          <button className="crb-ic" aria-label={`Open bag${count ? `, ${count} items` : ""}`} onClick={() => { setOpen(false); openCart(true); }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 8h14l-1.2 12H6.2L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
            {count > 0 && <b>{count}</b>}
          </button>
        </div>
      </nav>
      {NAV_MEGA && <div className={`nmg-wrap${mega && !open ? " on" : ""}`} aria-hidden={!mega}>{mega && <NavMega href={mega} onEnter={megaStay} onLeave={megaLater} onPick={() => setMega("")} />}</div>}
      <SearchPalette open={searching} onClose={() => setSearching(false)} />
      {/* The open menu (approved 2026-12-19, "Names + frame" on Sky): the category names on the left, one framed photo on the right that follows the name under the pointer. */}
      <div id="menu" className={`crmn${open ? " open" : ""}`} aria-hidden={!open}>
        <div className="crmn-in">
          <div className="crmn-names">
            <MenuGift />
            {menuTiles.map((t, i) => (
              <Link key={t.href} href={t.href} className={on === i ? "on" : ""} tabIndex={open ? 0 : -1} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)}>
                <small>{String(i + 1).padStart(2, "0")}</small>{t.label}
              </Link>
            ))}
          </div>
          <Link href={menuTiles[on].href} className="crmn-frame" tabIndex={-1} aria-hidden="true">
            <span className="crmn-ph">
              {open && menuTiles.map((t, i) => <Image key={t.href} src={t.img} alt="" fill sizes="(max-width:767px) 92vw, 46vw" className={on === i ? "on" : ""} style={{ objectPosition: t.pos || "50% 50%" }} />)}
            </span>
            <span className="crmn-sub">{t_sub(menuTiles[on])}</span>
          </Link>
        </div>
        {/* Phones (his choice "1 · Like GRWN", 2026-12-27, /lab/menu-options.html): a clean list with rules and plus signs that open, two photos, a line and a black button.
            The menu above (names + one framed photo) is still what computers show, and is only hidden on phones by block (26) in globals.css. */}
        <div className="crm1">
          <div className="crm1-rows">
            {M1.map(s => { const o = sec === s.label; return (
              <div key={s.label} className={o ? "open" : ""}>
                <button className="crm1-row" aria-expanded={o} tabIndex={open ? 0 : -1} onClick={() => setSec(o ? "" : s.label)}><span>{s.label}</span><span aria-hidden="true">{o ? "–" : "+"}</span></button>
                <div className="crm1-sub">{s.links.map(([l, h]) => <Link key={h} href={h} tabIndex={open && o ? 0 : -1} onClick={() => setOpen(false)}>{l}</Link>)}</div>
              </div>
            ); })}
            <Link className="crm1-row" href="/#contact" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>Appointments</Link>
            <Link className="crm1-row" href="/faq" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>FAQ</Link>
          </div>
          <div className="crm1-two">
            {M1_PHOTOS.map(x => <Link key={x.src} href={x.href} aria-label={x.label} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>{open && <Image src={x.src} alt="" fill sizes="46vw" style={{ objectPosition: x.pos }} />}</Link>)}
          </div>
          <p className="crm1-cap">Free 1 ct diamond studs over $1,500</p>
          <Link className="crm1-go" href="/engagement-rings" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>Shop the sale</Link>
        </div>
      </div>
    </>
  );
}
