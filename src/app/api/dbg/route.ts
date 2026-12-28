import { NextRequest, NextResponse } from "next/server";
import { dbgTags } from "@/lib/shopify";
export const dynamic = "force-dynamic";
// TEMPORARY (preview branch only): handles, titles and tags for a product search. Removed before going live.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  return NextResponse.json(await dbgTags(q));
}
