import type { Metadata } from "next";
import DailyHow from "@/components/DailyHow";
export const metadata: Metadata = { title: "Carat Reign Daily · $15 a day", robots: { index: false, follow: false } };
export default function Page() { return <DailyHow />; }
