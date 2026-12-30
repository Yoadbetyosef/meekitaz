import { NextRequest } from "next/server";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/* 2026-12-30 (his request, approved in chat): hands a Ready to Ship film to the browser as a download, for /lab/rts-films.html. The films sit on
   the supplier's server, which does not let a page on our site read them, so the page asks for them through here. Only .mp4 files of that server
   pass. Temporary: delete this route and the page once he has his folder. */
const HOSTS = new Set(["im.lgdus.co", "lgdus.co"]);
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  let u: URL; try { u = new URL(sp.get("u") || ""); } catch { return new Response("bad address", { status: 400 }); }
  if (u.protocol !== "https:" || !HOSTS.has(u.host) || !/\.mp4$/i.test(u.pathname)) return new Response("not allowed", { status: 400 });
  const up = await fetch(u.href, { cache: "no-store" }).catch(() => null);
  if (!up || !up.ok || !up.body) return new Response("film not found", { status: 502 });
  const name = (sp.get("name") || "film").replace(/[^\w .()-]+/g, " ").trim().slice(0, 120) || "film";
  const h = new Headers({ "Content-Type": "video/mp4", "Content-Disposition": `attachment; filename="${name}.mp4"`, "Cache-Control": "no-store" });
  const len = up.headers.get("content-length"); if (len) h.set("Content-Length", len);
  return new Response(up.body, { headers: h });
}
