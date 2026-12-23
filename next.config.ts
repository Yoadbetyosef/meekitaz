import type { NextConfig } from "next";

// 2026-12-23: no loose diamonds and no ring building on the site for now (see src/lib/siteMode.ts). Set to true to open these pages again.
const LOOSE_STONES_ON = false;
const nextConfig: NextConfig = {
  async redirects() { return [
    // 2026-12-20: Meekitaz is now Carat Reign. Every old meekitaz.com address goes to the same page on caratreign.com.
    { source: "/:path*", has: [{ type: "host", value: "www.meekitaz.com" }], destination: "https://www.caratreign.com/:path*", permanent: true },
    { source: "/:path*", has: [{ type: "host", value: "meekitaz.com" }], destination: "https://www.caratreign.com/:path*", permanent: true },
    { source: "/collections/one-of-one", destination: "/one-of-one", permanent: true }, { source: "/reel", destination: "/ready-to-ship", permanent: true },
    ...(LOOSE_STONES_ON ? [] : [
      { source: "/diamonds", destination: "/engagement-rings", permanent: false }, { source: "/diamonds/:id", destination: "/engagement-rings", permanent: false },
      { source: "/build", destination: "/engagement-rings", permanent: false }])]; },
  async headers() {
    // our own files (video, poster, logo shapes): the browser may keep them for a day and refresh in the background
    const c = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
    return [{ source: "/media/:path*", headers: c }, { source: "/press/:path*", headers: c }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "d8j0ntlcm91z4.cloudfront.net" },
      { protocol: "https", hostname: "d2ol7oe51mr4n9.cloudfront.net" },
      { protocol: "https", hostname: "cdn.shopify.com" },
    ],
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 78],
    deviceSizes: [390, 430, 640, 768, 1024, 1280, 1536, 1920, 2560],
  },
};

export default nextConfig;
