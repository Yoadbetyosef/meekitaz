import { NextRequest, NextResponse } from "next/server";
import { dbgTags } from "@/lib/shopify";
// temporary (preview branch only): the tags and type of a few products, to see why a filter misses them
export async function GET(req: NextRequest) {
  const hs = (req.nextUrl.searchParams.get("h") || "").split(",").filter(Boolean).slice(0, 12);
  return NextResponse.json(await Promise.all(hs.map(h => dbgTags(h))));
}
