import Script from "next/script";
import { GA_ID } from "@/lib/pixel";

/* Loads the Google tag (Analytics 4). Renders nothing when NEXT_PUBLIC_GA4_ID is not set. Events are sent from track() in lib/pixel. */
export default function GoogleTag() {
  if (!GA_ID) return null;
  return (
    <>
      <Script id="google-tag-src" strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
      <Script id="google-tag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}</Script>
    </>
  );
}
