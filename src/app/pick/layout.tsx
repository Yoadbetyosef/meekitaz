import type { Metadata } from "next";
// Yoad's own page for marking favourite pieces. Not linked from the site, not for search engines.
export const metadata: Metadata = { title: "My picks", robots: { index: false, follow: false } };
export default function PickLayout({ children }: { children: React.ReactNode }) { return children; }
