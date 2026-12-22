"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { PIXEL_ID, track } from "@/lib/pixel";

/* Loads the Meta Pixel once and sends PageView on every page change. Renders nothing when no pixel id is set. */
export default function MetaPixel() {
  const pathname = usePathname(), first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; } // the first PageView is sent by the script below
    track("PageView");
  }, [pathname]);
  // every way to the checkout is a link or button in the bag: one listener covers them all
  useEffect(() => {
    const on = (e: MouseEvent) => { const t = e.target as HTMLElement | null; if (t && t.closest && t.closest(".cd-co, .cd-wgo")) track("InitiateCheckout", { currency: "USD" }); };
    document.addEventListener("click", on, true); return () => document.removeEventListener("click", on, true);
  }, []);
  if (!PIXEL_ID) return null;
  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL_ID}');fbq('track','PageView');`}</Script>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <noscript><img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`} /></noscript>
    </>
  );
}
