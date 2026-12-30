import { NextRequest, NextResponse } from "next/server";
import { adminGraphql } from "@/lib/shopifyAdmin";
import DROP from "@/data/rts-drop-2026-12-30.json";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/* Ready to Ship · the 315 pieces Yoad marked to take down on 2026-12-30 (/lab/drop-ready-to-ship.html; the list is src/data/rts-drop-2026-12-30.json).
   "Down" is the same as in ../curate: status DRAFT (off the site, kept in Shopify) plus the tags "curated-out" and "yoad-drop-2026-12-30".
   From the cron; a piece already in draft is left alone, so once all are down a run does nothing.
   To bring them back: set the products tagged "yoad-drop-2026-12-30" to ACTIVE, remove the two tags, and take this route out of vercel.json. */
const TAG = "yoad-drop-2026-12-30";
type P = { id: string; status: string; tags: string[] } | null;

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const ok = process.env.CRON_SECRET && (req.headers.get("authorization") === `Bearer ${process.env.CRON_SECRET}` || sp.get("key") === process.env.CRON_SECRET);
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const list = DROP as string[]; let down = 0, already = 0, missing = 0, failed = 0; const notFound: string[] = [];
  for (let i = 0; i < list.length; i += 25) {
    const part = list.slice(i, i + 25);
    try {
      const d = await adminGraphql<Record<string, P>>(`query{ ${part.map((h, k) => `p${k}: productByIdentifier(identifier:{ handle:${JSON.stringify(h)} }){ id status tags }`).join(" ")} }`, {});
      const todo: string[] = [];
      part.forEach((h, k) => { const p = d[`p${k}`]; if (!p) { missing++; notFound.push(h); } else if (p.status === "DRAFT" && p.tags.includes(TAG)) already++; else todo.push(p.id); });
      if (todo.length) {
        const w = await adminGraphql<Record<string, { userErrors: { message: string }[] }>>(`mutation{ ${todo.map((id, k) => `u${k}: productUpdate(product:{ id:"${id}", status:DRAFT }){ userErrors{ message } } t${k}: tagsAdd(id:"${id}", tags:["curated-out","${TAG}"]){ userErrors{ message } }`).join(" ")} }`, {});
        todo.forEach((_, k) => { if (w[`u${k}`]?.userErrors.length || w[`t${k}`]?.userErrors.length) failed++; else down++; });
      }
    } catch (e) { failed += part.length; console.log(`[reel drop] batch ${i}: ${e instanceof Error ? e.message : String(e)}`); }
  }
  console.log(`[reel drop] ${down} taken down now, ${already} already down, ${missing} not found, ${failed} failed`, notFound.slice(0, 30).join(" "));
  return NextResponse.json({ down, already, missing, failed, notFound });
}
