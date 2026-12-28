import { NextRequest, NextResponse } from "next/server";
import { adminGraphql } from "@/lib/shopifyAdmin";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/* One of One · styling pass for everything that is not a ring (2026-12-28, his request). The first pass (../style) named ring styles for every piece,
   so a One of One earring never knew it was a stud or a hoop and stayed out of the style lists of Earrings, Necklaces, Bracelets and Bands. Here the
   model looks at the main photo and picks from the styles those pages filter by; each lands as a one-word tag ("oooStud", "oooTennis"…), which
   catQuery in src/lib/ringfilters.ts matches (OOO_STYLE). A piece is marked "kindstyled" when done. From the cron, a batch per run.
   To undo: remove the tags starting with "ooo" and "kindstyled" from the One of One products, and empty OOO_STYLE. */
const KINDS: { kind: string; is: (t: string[]) => boolean; noun: string; allowed: string[]; rules: string }[] = [
  { kind: "Earrings", is: t => t.includes("Earrings"), noun: "a pair of diamond earrings (or one earring)", allowed: ["Stud", "Hoop", "Drop", "Climber", "Cluster", "ThreeStone", "Solitaire", "Halo", "Bezel"],
    rules: "At most one of Stud / Hoop / Drop / Climber. Stud = sits on the lobe on a post, nothing hangs. Hoop = a hoop or huggie that circles the lobe. Drop = a part hangs below the lobe (dangle, teardrop, chandelier, line drop). Climber = climbs up along the ear. Then any that apply: Cluster = several stones grouped into one motif. ThreeStone = each earring is made of exactly three main stones. Solitaire = each earring is one single stone with nothing around it. Halo = a centre stone ringed by small stones. Bezel = the stones sit in a smooth metal rim." },
  { kind: "Bracelets", is: t => t.includes("Bracelets"), noun: "a diamond bracelet", allowed: ["Tennis", "Bolo", "Bangle", "Statement", "Bezel", "Prong"],
    rules: "Tennis = a flexible, continuous single line of stones all the way round. Bolo = an adjustable sliding clasp with two hanging ends. Bangle = a rigid hoop or cuff. Statement = wide, several rows, or stones of mixed shapes. Any that apply; also the setting when it is clear: Bezel = stones in smooth metal rims, Prong = stones held by claws." },
  { kind: "Necklaces", is: t => t.includes("Necklaces") || t.includes("Pendants"), noun: "a diamond necklace", allowed: ["Pendant", "Tennis", "Lariat", "Station"],
    rules: "Pendant = a chain with one motif hanging from it. Tennis = a continuous line of stones all the way round (riviera). Lariat = a Y shape, a line dropping down the front. Station = stones spaced apart along a chain. Usually one; none if it is something else." },
  { kind: "Bands", is: t => t.includes("Bands"), noun: "a diamond band ring (no single centre stone)", allowed: ["Eternity", "Bezel", "Channel", "Bar", "Chevron", "Curved", "Nature", "Pave", "Stackable", "Twisted"],
    rules: "Any that apply. Eternity = stones run in a row around the band (full or half). Bezel = stones in smooth metal rims. Channel = stones set between two metal walls. Bar = stones separated by metal bars. Chevron = a V-shaped band. Curved = a curved or contoured band. Nature = leaves, flowers, vines. Pave = a surface of many tiny stones. Stackable = a slim band meant for stacking. Twisted = a twisted or braided band." },
];
type Node = { id: string; title: string; tags: string[]; featuredMedia: { preview: { image: { url: string } | null } | null } | null };

async function one(n: Node): Promise<string> {
  const k = KINDS.find(x => x.is(n.tags)); const url = n.featuredMedia?.preview?.image?.url;
  if (!k || !url) return "";
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST",
    headers: { "x-api-key": process.env.ANTHROPIC_API_KEY!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-5-5", max_tokens: 400, messages: [{ role: "user", content: [
      { type: "image", source: { type: "url", url: url.replace(/(\.jpg|\.png)(\?.*)?$/i, "$1") + "?width=800" } },
      { type: "text", text: `This is ${k.noun} on white. Answer with JSON only, no prose: {"styles": [every one that clearly applies, from ${JSON.stringify(k.allowed)}]}. ${k.rules} Leave out anything you are not sure of.` } ] }] }) });
  if (!r.ok) throw new Error(`model ${r.status}`);
  const j = await r.json() as { content: { type: string; text?: string }[] };
  const text = j.content.filter(b => b.type === "text").map(b => b.text || "").join("");
  // the answer is {"styles":[…]}; a bare list ([] or ["Stud"]) means the same
  const m = /\{[\s\S]*\}/.exec(text), arr = m ? null : /\[[^\]]*\]/.exec(text);
  if (!m && !arr) throw new Error(`no answer: ${text.slice(0, 160).replace(/\s+/g, " ")}`);
  const list = m ? (JSON.parse(m[0]) as { styles?: string[] }).styles || [] : JSON.parse(arr![0]) as string[];
  const got = list.filter(s => typeof s === "string" && k.allowed.includes(s));
  const tags = ["kindstyled", ...got.map(s => `ooo${s}`)];
  const w = await adminGraphql<{ tagsAdd: { userErrors: { message: string }[] } }>(`mutation($id:ID!,$t:[String!]!){ tagsAdd(id:$id, tags:$t){ userErrors{ message } } }`, { id: n.id, t: tags });
  if (w.tagsAdd.userErrors.length) throw new Error(w.tagsAdd.userErrors[0].message);
  return `${k.kind} · ${n.title}: ${got.join(", ") || "none"}`;
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const ok = process.env.CRON_SECRET && (req.headers.get("authorization") === `Bearer ${process.env.CRON_SECRET}` || sp.get("key") === process.env.CRON_SECRET);
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "no model key" }, { status: 500 });
  const t0 = Date.now(), log: string[] = []; let done = 0, failed = 0;
  const d = await adminGraphql<{ products: { nodes: Node[] } }>(`query{ products(first:200, query:"tag:'One of One' AND -tag:'kindstyled' AND status:active AND (tag:'Earrings' OR tag:'Bracelets' OR tag:'Necklaces' OR tag:'Pendants' OR tag:'Bands')"){ nodes{ id title tags featuredMedia{ preview{ image{ url } } } } } }`, {});
  const todo = (d?.products.nodes || []).filter(n => !n.tags.includes("kindstyled"));
  for (let i = todo.length - 1; i > 0; i--) { const r = Math.floor(Math.random() * (i + 1)); [todo[i], todo[r]] = [todo[r], todo[i]]; } // a piece that keeps failing must not hold the others up
  for (let i = 0; i < todo.length && Date.now() - t0 < 230_000; i += 6) {
    const res = await Promise.allSettled(todo.slice(i, i + 6).map(one));
    res.forEach(x => { if (x.status === "fulfilled") { if (x.value) { done++; log.push(x.value); } } else { failed++; log.push(`! ${x.reason instanceof Error ? x.reason.message : String(x.reason)}`); } });
    if (failed > 12 && !done) break; // the model or the store is refusing: stop, the next run tries again
  }
  console.log(`[one-of-one kind-style] ${done} tagged, ${failed} failed, ${todo.length} were waiting`, log.slice(0, 40).join(" | "));
  return NextResponse.json({ done, failed, waiting: todo.length, log });
}
