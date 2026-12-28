"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Image from "next/image";
import LoopFilm from "@/components/LoopFilm";
import StoneImg from "./StoneImg";
import RingSteps from "./RingSteps";
import ImmersiveHero from "./ImmersiveHero";
import ProductStage, { type StageRow } from "./ProductStage";

/** 2026-12-20: the product page in the new layout (photos in two columns, every choice in one ice card). false brings back the full-screen photo with the glass panel. */
const NEW_LAYOUT = true;
import { PRODUCT_VIDEOS } from "@/lib/productVideos";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCart } from "./CartProvider";
import { ringMetalOf, type ProductFull, type Related, type Sibling } from "@/lib/shopify";
import { metalOf } from "@/lib/shopify";
import type { RingVariant } from "@/lib/shopify";
import { saveSetting, diamondsUrl, loadStone, clearStone, sameShape, baseShape } from "@/lib/setting";
import WishHeart, { ShareArrow } from "./WishHeart";
import { DailyBlock, DailyLine } from "./DailyPrice";
import { useDaily } from "./DailyMode";
import { dailyPlan } from "@/lib/daily";
import { fancyColorOf } from "@/lib/fancy";
import { METAL_LINE } from "@/lib/designs";
import { addonFor, completeSel, optionRows, type ProductOptions, type Sel } from "@/lib/options";
import TopPicks from "./TopPicks";
import { GOLD_COLORS, hasKarat, isGoldMetal, karatsFor, karatStep } from "@/lib/karat";
import { toast } from "./Toast";
import Reviews from "./Reviews";
import { Doubts } from "./TrustBits";
import { track, numId } from "@/lib/pixel";
import { realReviews } from "@/lib/data";
import { photoSrc, isCleaned } from "@/lib/img";
import { fmtSize } from "./SizePicker";

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
// 2026-12-27: quarter sizes on the product page too, written like in the bag (6¼ · 6½ · 6¾). Before: 21 sizes, step 0.5, shown as "6.5".
const RING_SIZES = Array.from({ length: 41 }, (_, i) => String(3 + i * 0.25));
const SW: Record<string, string> = { "Rose Gold": "#E3AE98", "Yellow Gold": "#E6C56B", "White Gold": "#E8E8EA", Platinum: "#DADCE2", Silver: "#D3D5DB", "Rose gold": "#E3AE98", "Yellow gold": "#E6C56B", "White gold": "#E8E8EA" };
const RING_METALS = ["Silver", "Platinum", "White gold", "Yellow gold", "Rose gold"];
const nm = (m: string) => { const l = m.toLowerCase(); return l.startsWith("rose") ? "Rose gold" : l.startsWith("yellow") ? "Yellow gold" : l.startsWith("white") ? "White gold" : l.startsWith("plat") ? "Platinum" : l.startsWith("silver") ? "Silver" : m; };
const FACTS: Record<string, string> = {
  Silver: "92.5% pure silver. Everyday value; can tarnish and needs polishing.",
  "10K": "41.7% gold. The most durable gold, with a slightly paler tone.",
  "14K": "58.3% gold. The classic balance of colour and strength.",
  "18K": "75% gold. The richest colour; a little softer.",
  Platinum: "95% pure platinum. Naturally white, dense and long-wearing.",
};
/** The approved two-step picker: Silver · 10K · 14K · 18K · Platinum, then the colour (dimmed for silver and platinum). The karat prices come from our price list. */
function Material({ ns, metals, metal, karat, onMetal, onKarat, karats, steps }: { ns: string; metals: string[]; metal: string; karat: string; onMetal: (m: string) => void; onKarat: (k: string) => void; karats?: string[]; steps?: Record<string, number> }) {
  const golds = GOLD_COLORS.filter(g => metals.includes(g)), ks = golds.length ? (karats || karatsFor(ns)) : [];
  const gold = isGoldMetal(metal);
  const items: { id: string; on: boolean; go: () => void }[] = [
    ...(metals.includes("Silver") ? [{ id: "Silver", on: metal === "Silver", go: () => onMetal("Silver") }] : []),
    ...ks.map(k => ({ id: k, on: gold && karat === k, go: () => onKarat(k) })),
    ...(metals.includes("Platinum") ? [{ id: "Platinum", on: metal === "Platinum", go: () => onMetal("Platinum") }] : []),
  ];
  const picked = metal === "Silver" ? "Silver" : metal === "Platinum" ? "Platinum" : karat;
  return (
    <>
      <div className="mk-lbl">Metal <em>{gold ? `${karat} ${metal}` : metal}</em></div>
      <div className="mk-seg" style={{ gridTemplateColumns: `repeat(${items.length},1fr)` }}>{items.map(i => (
        <button key={i.id} type="button" className={i.on ? "on" : ""} aria-pressed={i.on} onClick={i.go}>{i.id}{steps && steps[i.id] ? <small>+{usd(steps[i.id])}</small> : null}</button>))}</div>
      <div className="mk-lbl">Colour <em>{gold ? metal : "Natural white"}</em></div>
      <div className="mk-cols">{golds.map(g => (
        <button key={g} type="button" title={g} className={`mk-col${gold && metal === g ? " on" : ""}${gold ? "" : " off"}`} aria-pressed={gold && metal === g} disabled={!gold} onClick={() => onMetal(g)}>
          <span style={{ "--lc": METAL_LINE[g] } as CSSProperties} />{g.replace(" gold", "")}</button>))}</div>
      <p className="mk-hint">{FACTS[picked]}</p>
    </>
  );
}
export type RingProp = { family: RingVariant[]; shapes: { img: string; label: string }[]; ns: string; color?: string; palette?: { color: string; items: { handle: string; shape: string; metal: string }[] }[]; swatches?: Record<string, string> };
const Ic = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const TRUST = [
  ["M12 3l8 4v5c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V7zM8.5 12l2.5 2.5L15.5 10", "IGI / GIA certified diamonds"],
  ["M4 8h12a4 4 0 010 8H8M7 5L4 8l3 3", "30-day free returns"],
  ["M12 12c2-3 5-4 6-2s-1 5-4 4l-4-2c-3-1-5 0-5 2s3 3 6 0z", "Lifetime warranty"],
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 17.5h.01M17 17.5h.01", "Free insured shipping"],
];

/** The Carat Reign box on a transparent background, so it sits on any page colour with no rectangle around it. */
const BOX_IMG = "/media/meekitaz-box.webp";

export default function ProductView({ product: p, siblings, related, ring, options: pieceOptions, gem, pieceShapes }: { product: ProductFull; siblings: Sibling[]; related: Related[]; ring?: RingProp; options?: ProductOptions | null; gem?: { options: ProductOptions; base: number } | null; pieceShapes?: { now: string; items: { shape: string; handle: string; img: string }[] } }) {
  const { add, busy, addRing, addConfigured, addStoneRing, addCare } = useCart();
  // 2026-12-20: a white-diamond engagement ring carries the classic studs' carat / colour / clarity list (gem); every other piece its own list
  const options = gem ? gem.options : pieceOptions;
  const [ringSize, setRingSize] = useState("");
  const [care, setCare] = useState<"" | "3y" | "life" | "life425">("");
  const daily = useDaily();
  // pieces with an option tree (weight / colour / clarity / purity / extras): the picks, with defaults filled in
  const qp = useSearchParams();
  const [rawSel, setRawSel] = useState<Sel>(() => { const k = qp.get("k"); const init: Sel = {}; if (k) init["Gold Purity"] = k; const ct = qp.get("ct"); if (gem && ct && /^\d(\.5)?$/.test(ct)) init["Diamond Weight"] = `${ct} Carat`; /* a link from the chat opens the ring at that carat */ return init; });
  const osel = useMemo(() => (options ? completeSel(options, rawSel) : {}), [options, rawSel]);
  const rows = useMemo(() => (options ? optionRows(options, osel) : []), [options, osel]);
  const addon = (options ? addonFor(options, osel) : 0) + (gem ? gem.base : 0);
  // 2026-12-23, engagement rings: colour and clarity are chosen as one Quality (Good / Better / Best / Custom), after beyondcarat.com.
  // The grades behind each name are the ones the price list has at that weight. Before: two separate rows, Diamond Color and Diamond Clarity.
  const [tier, setTier] = useState<"good" | "better" | "best" | "custom">(() => { const q = qp.get("q"); return q === "better" || q === "best" ? q : "good"; });
  // 2026-12-23: a fancy-colour ring has the same weights and the same three qualities at the same prices; its stone colour is the fancy colour,
  // so the white colour grade behind each quality is not shown, and there is no Custom.
  const fancyRing = !!(gem && ring?.color);
  const qColors = rows.find(r => r.name === "Diamond Color")?.values.map(v => v.label) || [];
  const qExact = qColors.includes("F");
  const TIERS = (qExact ? [["good", "Good", "F", "VS2"], ["better", "Better", "E", "VS1"], ["best", "Best", "D", "VVS1"]] : [["good", "Good", "F-G", "VS-SI"], ["better", "Better", "E-F", "VS-SI"], ["best", "Best", "E-F", "VVS-VS"]]) as [typeof tier, string, string, string][];
  const qWeight = osel["Diamond Weight"], qC = osel["Diamond Color"], qK = osel["Diamond Clarity"];
  useEffect(() => {
    if (!gem || tier === "custom" || !qColors.length) return;
    const t = TIERS.find(x => x[0] === tier); if (!t) return;
    if (qC !== t[2] || qK !== t[3]) setRawSel(x => ({ ...x, "Diamond Color": t[2], "Diamond Clarity": t[3] }));
  }, [gem, tier, qWeight, qExact, qC, qK]); // eslint-disable-line react-hooks/exhaustive-deps
  const hasOpts = rows.length > 0;
  const router = useRouter();
  const [rh, setRh] = useState(p.handle);
  // a shared "drop a hint" link: ?hint=…&size=6.25 shows the note on top
  const [hint, setHint] = useState<{ text: string; size: string } | null>(null);
  useEffect(() => { const t = qp.get("hint"); if (!t) return; const z = Number(qp.get("size")); const w = Math.floor(z), f = Math.round((z - w) * 100);
    setHint({ text: t.slice(0, 160), size: z ? `${w}${f === 25 ? "¼" : f === 50 ? "½" : f === 75 ? "¾" : ""}` : "" }); }, [qp]);
  const ns = ring?.ns || p.tags.find(t => /^NS-\d+$/.test(t)) || "";
  const karatOn = hasKarat(ns) && (!hasOpts || !!gem); // the option tree carries its own Gold Purity prices
  const [karatPick, setKarat] = useState("10K");
  useEffect(() => { try { const k = sessionStorage.getItem("mk_karat"); if (k === "14K" || k === "18K") setKarat(k); } catch { /* ignore */ } }, []);
  const pickKarat = (k: string) => { setKarat(k); try { sessionStorage.setItem("mk_karat", k); } catch { /* ignore */ } };
  const cv = ring?.family.find(v => v.handle === rh) ?? null; // the ring design in the shape and metal chosen on this page
  const real = p.options.filter(o => !(o.values.length === 1 && o.values[0] === "Default Title") && o.name !== "Title");
  const [sel, setSel] = useState<Record<string, string>>(() => Object.fromEntries((p.variants[0]?.selected || []).map(s => [s.name, s.value])));
  const variant = useMemo(() => p.variants.find(v => v.selected.every(s => sel[s.name] === s.value)) || p.variants[0], [p, sel]);
  const [heroOn, setHeroOn] = useState(true);
  const metal = metalOf(p.tags) || ringMetalOf(p.title);
  const save = variant.compareAt ? variant.compareAt - variant.price : 0;
  const details = p.tags.filter(t => !/gold|silver|platinum|rose|yellow|white|^NS-|^CBR$|express|normal_side|^RJ-/i.test(t)).slice(0, 4);
  const base = cv ? cv.images.map(u => ({ url: u, alt: cv.title, width: 1000, height: 1000 })) : p.images;
  // the on-model photo sits second in the gallery, after the product shot
  // the worn photo belongs to the shape and metal chosen here (a ring in another shape shows its own, never the old shape's)
  const worn = cv ? cv.modelImage : p.modelImage;
  const imgs = worn && base.length ? [base[0], { url: worn, alt: `${cv ? cv.title : p.title} worn`, width: 1000, height: 1250 }, ...base.slice(1)] : base;
  const metalNow = nm(cv ? cv.metal : metal || "");
  const karat = karatsFor(ns).includes(karatPick as "10K") ? karatPick : "10K"; // a design only offers the karats of its price list
  const step = karatOn && isGoldMetal(metalNow) ? karatStep(ns, karat) : 0;
  const kLabel = karatOn && isGoldMetal(metalNow) ? karat : "";
  const baseP = cv ? cv.price : variant.price, baseC = cv ? cv.compareAt : variant.compareAt;
  const title = cv ? cv.title : p.title, price = baseP + step + addon, compareAt = baseC > 0 ? baseC + 2 * step + 2 * addon : 0;
  // Meta Pixel: one ViewContent per product page, with the price the visitor first sees
  useEffect(() => { track("ViewContent", { content_type: "product", content_ids: [numId(cv ? cv.variantId : variant.id)], content_name: title, value: price, currency: "USD" }); }, [p.handle]); // eslint-disable-line react-hooks/exhaustive-deps
  // jewelry (earrings, bracelets, necklaces, bands…): the stone slide shows the piece's own diamond shape, from its tags or its name
  const pieceShape = (() => { const S = ["Elongated Cushion", "Cushion", "Oval", "Emerald", "Pear", "Princess", "Radiant", "Marquise", "Asscher", "Heart", "Baguette", "Round"];
    return S.find(x => p.tags.some(t => t.toLowerCase() === x.toLowerCase())) || S.find(x => new RegExp(`\\b${x}\\b`, "i").test(p.title)) || undefined; })();
  const wishItem = { handle: cv ? cv.handle : p.handle, title: cv ? cv.title : p.title, image: (cv ? cv.images[0] : base[0]?.url) || "", price: Number(price) || 0 };
  const shapesHere = ring ? ring.shapes.filter(s => ring.family.some(v => v.shape === s.label)) : [];
  const metalsHere = cv && ring ? RING_METALS.filter(m => ring.family.some(v => v.shape === cv.shape && v.metal === m)) : [];
  const pickRing = (shape: string, metal: string) => {
    const next = ring?.family.find(v => v.shape === shape && v.metal === metal) || ring?.family.find(v => v.shape === shape);
    if (!next) return; setRh(next.handle);
    window.history.replaceState(null, "", `/products/${next.handle}`);
  };
  const chooseSetting = () => {
    if (!cv || !ring) return;
    const stone = loadStone();
    // a diamond is already chosen: the setting follows the diamond's shape
    let pick = cv, keepStone = !!stone;
    if (stone && !sameShape(stone.shape, cv.shape)) {
      const want = baseShape(stone.shape);
      const alt = ring.family.find(v => v.shape === want && v.metal === cv.metal) || ring.family.find(v => v.shape === want);
      if (alt) pick = alt; // the same design in the shape of the diamond already chosen
      else { keepStone = false; clearStone(); toast(`Now choose a ${cv.shape.toLowerCase()} diamond for this setting.`); } // this design isn't made for that diamond: this setting wins
    }
    const pk = karatOn && isGoldMetal(pick.metal) ? karat : "";
    const fc = fancyColorOf(pick.title) || undefined;
    const setting = { ns: ring.ns, handle: pick.handle, variantId: pick.variantId, title: pick.title, shape: pick.shape, metal: pick.metal, price: pick.price + (pk ? karatStep(ring.ns, pk) : 0), image: pick.images[0] || "", karat: pk || undefined, color: fc };
    saveSetting(setting);
    if (!stone || !keepStone) { router.push(diamondsUrl(pick.shape, fc)); return; }
    // a diamond is already chosen: review the pair first (diamond + setting), not straight into the bag
    router.push(`/diamonds/${stone.vendor}-${encodeURIComponent(stone.stock)}`);
  };

  const heroTitle = (t: string) => t.replace(/^(yellow gold|white gold|rose gold|silver|platinum)\s+/i, "").replace(/^\d+K\s+/i, "");
  const hasMetal = Boolean((ring && cv) || (!ring && ((karatOn && siblings.length > 0) || (hasOpts && siblings.length > 0) || (!karatOn && !hasOpts && siblings.length > 1))));
  const metalWord = nm(metalNow || "").replace(/\s*gold$/i, "");
  const purity = hasOpts && !gem ? (osel["Gold Purity"] || "") : kLabel;
  const summary = [[purity, metalWord].filter(Boolean).join(" "), ...(ring && cv ? [cv.shape, ...(ring.color ? [`${ring.color} diamond`] : [])] : []) /* an engagement ring is the setting only: the diamond is chosen in step 2, so a colour is named only on the fancy-colour designs */, ...(hasOpts ? rows.filter(r => r.name !== "Gold Purity" && !(fancyRing && r.name === "Diamond Color")).map(r => String(osel[r.name] || "").replace(/ Carat$/i, " ct")) : []), ...real.map(o => sel[o.name] || "")].filter(Boolean);
  const priceNode = <><DailyBlock price={price} /><div className="pp-price"><b>{usd(price)}</b>{compareAt > 0 && <><s>{usd(compareAt)}</s><i>{ring && !gem ? "Setting only" : `Save ${usd(compareAt - price)}`}</i></>}</div></>;
  // the metal (and its colour) sit apart from the other choices: on a phone they are the slim bar at the top
  const metalNode = (
    <>
      {ring && cv && (
        <>
                {karatOn ? (
                  <Material ns={ns} metals={metalsHere} metal={cv.metal} karat={karat} onMetal={m => pickRing(cv.shape, m)}
                    onKarat={k => { pickKarat(k); if (!isGoldMetal(cv.metal)) pickRing(cv.shape, GOLD_COLORS.find(g => metalsHere.includes(g)) || cv.metal); }} />
                ) : (<>
                  <span className="pp-lbl">Metal · {cv.metal}</span>
                  <div className="rp-metals">{metalsHere.map(m => (
                    <button key={m} type="button" className={`rp-mt${cv.metal === m ? " on" : ""}`} aria-pressed={cv.metal === m} onClick={() => pickRing(cv.shape, m)}>
                      <span className="rp-sw"><i style={{ background: SW[m] || "#ddd" }} /></span>{m.replace(" gold", "")}</button>))}</div>
                </>)}
        </>
      )}
            {!ring && karatOn && siblings.length > 0 && (
              <Material ns={ns} metals={siblings.map(s => nm(s.metal))} metal={metalNow} karat={karat}
                onMetal={m => { const t = siblings.find(s => nm(s.metal) === m); if (t && t.handle !== p.handle) router.replace(`/products/${t.handle}`, { scroll: false }); }}
                onKarat={k => { pickKarat(k); if (!isGoldMetal(metalNow)) { const t = siblings.find(s => isGoldMetal(nm(s.metal))); if (t) router.replace(`/products/${t.handle}`, { scroll: false }); } }} />
            )}
            {!ring && hasOpts && siblings.length > 0 && (() => {
              const gp = rows.find(r => r.name === "Gold Purity");
              const steps = Object.fromEntries((gp?.values || []).map(v => [v.label, v.price]));
              const metalsHere = [...new Set(siblings.map(s => ringMetalOf(s.title) || nm(s.metal)).filter(Boolean))];
              const mine = ringMetalOf(p.title) || nm(metal);
              const goTo = (m: string, k?: string) => { const t = siblings.find(s => (ringMetalOf(s.title) || nm(s.metal)) === m); if (t && t.handle !== p.handle) router.replace(`/products/${t.handle}${k ? `?k=${encodeURIComponent(k)}` : ""}`, { scroll: false }); };
              // on a silver or platinum page the gold karats are still offered (prices come once a gold colour is chosen)
              const karats = gp ? gp.values.map(v => v.label) : (GOLD_COLORS.some(c => metalsHere.includes(c)) ? ["10K", "14K", "18K"] : []);
              return <Material ns={ns} metals={metalsHere} metal={mine} karat={osel["Gold Purity"] || gp?.values[0]?.label || ""} karats={karats} steps={steps}
                onMetal={goTo} onKarat={k => { setRawSel(x => ({ ...x, "Gold Purity": k })); if (!isGoldMetal(mine)) { const g = GOLD_COLORS.find(c => metalsHere.includes(c)); if (g) goTo(g, k); } }} />;
            })()}
            {!ring && !karatOn && !hasOpts && siblings.length > 1 && (
              <>
                <span className="pp-lbl">Metal · <em>{nm(metal || p.title)}</em></span>
                <div className="rp-metals">
                  {siblings.map(s => { const m = nm(s.metal); const on = s.handle === p.handle; return (
                    <Link key={s.handle} href={`/products/${s.handle}`} aria-label={m} className={`rp-mt${on ? " on" : ""}`} aria-pressed={on} replace scroll={false}>
                      <span className="rp-sw"><i style={{ background: SW[m] || "#ddd" }} /></span>{m.replace(" gold", "")}</Link>); })}
                </div>
              </>
            )}
    </>
  );
  const rowsNode = (
    <>
      {ring && cv && (
        <>
                {/* no stone-colour row on ring pages (decided): fancy-colour rings live on the Fancy Colors page */}
                <span className="pp-lbl">Shape · {cv.shape}</span>
                <div className="rp-shapes">{shapesHere.map(sh => (
                  <button key={sh.label} type="button" className={`rp-sh${cv.shape === sh.label ? " on" : ""}`} aria-pressed={cv.shape === sh.label} onClick={() => pickRing(sh.label, cv.metal)}>
                    <i><StoneImg img={sh.img} alt="" base={64} quality={70} /></i><b>{sh.label}</b></button>))}</div>
                {(() => { const pk = karatOn && isGoldMetal(cv.metal) ? karat : ""; const fc = fancyColorOf(cv.title) || ring.color || undefined;
                  return <TopPicks color={fc} setting={{ ns: ring.ns, handle: cv.handle, variantId: cv.variantId, title: cv.title, shape: cv.shape, metal: cv.metal, price: cv.price + (pk ? karatStep(ring.ns, pk) : 0), image: cv.images[0] || "", karat: pk || undefined, color: fc }} />; })()}
        </>
      )}
            {hasOpts && rows.filter(r => r.name !== "Gold Purity").map(r => (
              <div key={r.name} className="po-row">
                <span className="pp-lbl">{r.name} · <em>{osel[r.name]}</em></span>
                <div className={`po-vals${/weight/i.test(r.name) && r.values.length > 5 ? " wt" : r.values.length <= 4 ? " seg" : ""}`}>{r.values.map(v => {
                  const on = osel[r.name] === v.label;
                  const diff = v.price - (r.values.find(x => x.label === osel[r.name])?.price || 0);
                  return <button key={v.label} type="button" className={`po-v${on ? " on" : ""}`} aria-pressed={on} onClick={() => setRawSel(x => ({ ...x, [r.name]: v.label }))}>{v.label.replace(/ Carat$/i, " ct")}{!on && diff !== 0 && <small>{diff > 0 ? "+" : "−"}{usd(Math.abs(diff))}</small>}</button>;
                })}</div>
                {/weight/i.test(r.name) && r.values.length > 5 && (() => {
                  const idx = Math.max(0, r.values.findIndex(x => x.label === osel[r.name])), L = (x: string) => x.replace(/ Carat$/i, " ct");
                  return (
                    <div className="po-rng">
                      <div className="po-big">{L(r.values[idx].label)}</div>
                      <input type="range" min={0} max={r.values.length - 1} step={1} value={idx} aria-label={r.name} aria-valuetext={L(r.values[idx].label)} onChange={e => { const v = r.values[+e.target.value]; setRawSel(x => ({ ...x, [r.name]: v.label })); }} />
                      <div className="tk">{[0, .25, .5, .75, 1].map(f => { const k = Math.round(f * (r.values.length - 1)); return <span key={k}>{L(r.values[k].label)}</span>; })}</div>
                    </div>
                  );
                })()}
              </div>
            ))}
            {real.map(o => (
              <div key={o.name}>
                <span className="pp-lbl">{o.name} · {sel[o.name]}</span>
                <div className="pp-pills">{o.values.map(val => <button key={val} type="button" className={sel[o.name] === val ? "on" : ""} onClick={() => setSel({ ...sel, [o.name]: val })}>{val}</button>)}</div>
              </div>
            ))}
            {!(ring && cv) && p.productType !== "Care Package" && (
              <div className="pp-care">
                <span className="pp-lbl">Care package<a href="/warranty" target="_blank" rel="noopener">What’s covered?</a></span>
                {(daily ? [["life425", "Lifetime Warranty", "Everything, for life: resizing, cleanings, re-plating, lost side stones, accidental damage", "+$425"]] as const : [["", "Manufacturer Warranty", "Included · lifetime, defects + 1 free resize", "Free"], ["3y", "3-Year Care", "Resizing, cleanings, re-plating, stone re-setting", "+$250"], ["life", "Lifetime Care", "Everything, for life + lost side stones", "+$390"]] as const).map(([k, t, d, pr]) => (
                  <button key={k} type="button" className={`pp-copt${care === k ? " on" : ""}`} onClick={() => setCare(daily && care === k ? "" : k)} aria-pressed={care === k}>
                    <i /><span><b>{t}{(k === "life" || k === "life425") && <em>Best value</em>}</b><small>{d}</small></span><strong>{pr}</strong>
                  </button>
                ))}
              </div>
            )}
    </>
  );
  const gemLabel = gem ? [String(osel["Diamond Weight"] || "").replace(/ Carat$/i, " ct"), fancyRing ? `Fancy ${ring?.color}` : osel["Diamond Color"], osel["Diamond Clarity"]].filter(Boolean).join(" · ") : "";
  // 2026-12-20 night: with no ring size chosen, Add to bag opens the ring sizes; choosing one puts the ring in the bag and opens the bag.
  // Before: toast("Choose your ring size first.") and a scroll to the top of the page.
  const [askSize, setAskSize] = useState(false);
  const addGemRing = async (picked?: string) => {
    if (!cv) return;
    const size = typeof picked === "string" ? picked : ringSize;
    if (!size) { setAskSize(true); return; }
    const r = await addStoneRing(cv.variantId, karatOn && isGoldMetal(cv.metal) ? karat : "", osel, size, fancyRing ? ring?.color : undefined);
    if (!r.ok) toast(r.error === "not_configured" ? "This option is being connected for checkout. Please book an appointment and we will complete it with you." : "That did not go through. Please try again.");
  };
  const ctaNode = ring && cv && gem ? (
    <button type="button" className="pp-add" disabled={busy} onClick={() => addGemRing()}>
      {busy ? "Adding…" : `Add to bag · ${usd(price)}`}<small>{`${cv.shape} · ${gemLabel}${ringSize ? ` · size ${fmtSize(ringSize)}` : ""}`}</small></button>
  ) : ring && cv ? (
    <button type="button" className="pp-add" onClick={chooseSetting}>Choose this setting<small>{daily ? `From $${dailyPlan(price).perDay} a day · next: your ${cv.shape.toLowerCase()} diamond` : `Next: pick your ${cv.shape.toLowerCase()} diamond`}</small></button>
  ) : (
    <button type="button" className="pp-add" disabled={busy || !variant.available} onClick={async () => { const r = hasOpts ? await addConfigured(variant.id, p.handle, osel) : await add(variant.id, 1, step ? karat : ""); if (r.ok && care) await addCare(care, [title, variant.title !== "Default Title" ? variant.title : "", step ? karat : ""].filter(Boolean).join(" · ")); if (!r.ok) toast(r.error === "not_configured" ? "This option is being connected for checkout. Please book an appointment and we will complete it with you." : "We could not add this to your bag. Please try again."); }}>{!variant.available ? "Sold out" : busy ? "Adding…" : (daily ? `Add to bag · $${dailyPlan(price + (care === "life425" ? 425 : 0)).perDay} a day` : `Add to bag · ${usd(price + (care === "3y" ? 250 : care === "life" ? 390 : care === "life425" ? 425 : 0))}`)}</button>
  );
  const apptNode = <Link href="/#contact" className="pp-appt">Book a private appointment</Link>;

  // ---- the new layout: the same choices, one row each ----
  const off = compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0;
  const wrow = hasOpts ? rows.find(r => /weight/i.test(r.name)) : undefined;
  const careOpts = daily ? [["life425", "Lifetime Warranty", "Everything, for life: resizing, cleanings, re-plating, lost side stones, accidental damage", "+$425"]] as const : [["", "Manufacturer Warranty", "Included · lifetime, defects + 1 free resize", "Free"], ["3y", "3-Year Care", "Resizing, cleanings, re-plating, stone re-setting", "+$250"], ["life", "Lifetime Care", "Everything, for life + lost side stones", "+$390"]] as const;
  const stageRows: StageRow[] = !NEW_LAYOUT ? [] : [
    ...(hasMetal ? [{ id: "metal", label: "Metal", value: [nm(metalNow || ""), purity].filter(Boolean).join(" · ") || "Choose", body: metalNode, sw: SW[nm(metalNow || "")] || "#ddd" }] : []),
    ...(ring && cv ? [{ id: "shape", label: "Diamond shape", value: cv.shape, ico: "◇", body: (
      <div className="rp-shapes">{shapesHere.map(sh => (
        <button key={sh.label} type="button" className={`rp-sh${cv.shape === sh.label ? " on" : ""}`} aria-pressed={cv.shape === sh.label} onClick={() => pickRing(sh.label, cv.metal)}>
          <i><StoneImg img={sh.img} alt="" base={64} quality={70} /></i><b>{sh.label}</b></button>))}</div>) }] : []),
    ...(gem && qColors.length ? [{ id: "quality", label: "Quality", value: `${tier === "custom" ? "Custom" : TIERS.find(x => x[0] === tier)?.[1]} · ${fancyRing ? "" : `${qC}, `}${qK}`, ico: (tier === "custom" ? "C" : (TIERS.find(x => x[0] === tier)?.[1] || "G").charAt(0)), body: (
      <div className="pq">
        <div className="po-vals">
          {TIERS.map(([k, name, c, cl]) => <button key={k} type="button" className={`po-v${tier === k ? " on" : ""}`} aria-pressed={tier === k} onClick={() => setTier(k)}>{name}<small>{fancyRing ? cl : `${c}, ${cl}`}</small></button>)}
          {!fancyRing && <button type="button" className={`po-v${tier === "custom" ? " on" : ""}`} aria-pressed={tier === "custom"} onClick={() => setTier("custom")}>Custom</button>}
        </div>
        {tier === "custom" && rows.filter(r => r.name === "Diamond Color" || r.name === "Diamond Clarity").map(r => (
          <div className="pq-c" key={r.name}><span className="pq-l">{r.name.replace(/^Diamond\s+/i, "")}</span>
            <div className="po-vals">{r.values.map(v => { const on = osel[r.name] === v.label; return <button key={v.label} type="button" className={`po-v${on ? " on" : ""}`} aria-pressed={on} onClick={() => setRawSel(x => ({ ...x, [r.name]: v.label }))}>{v.label}</button>; })}</div>
          </div>))}
      </div>) }] : []),
    ...(hasOpts ? rows.filter(r => r.name !== "Gold Purity" && r !== wrow && !(gem && (r.name === "Diamond Color" || r.name === "Diamond Clarity"))).map(r => ({ id: `o-${r.name}`, label: r.name, value: String(osel[r.name] || ""), ico: r.name.replace(/^Diamond\s+/i, "").charAt(0), body: (
      <div className="po-vals">{r.values.map(v => { const on = osel[r.name] === v.label; const diff = v.price - (r.values.find(x => x.label === osel[r.name])?.price || 0);
        return <button key={v.label} type="button" className={`po-v${on ? " on" : ""}`} aria-pressed={on} onClick={() => setRawSel(x => ({ ...x, [r.name]: v.label }))}>{v.label}{!on && diff !== 0 && <small>{diff > 0 ? "+" : "−"}{usd(Math.abs(diff))}</small>}</button>; })}</div>) })) : []),
    ...(gem && ring && cv ? [{ id: "size", label: "Ring size", value: fmtSize(ringSize) || "Choose", ico: "○", body: (
      <div className="pp-pills">{RING_SIZES.map(z => <button key={z} type="button" className={ringSize === z ? "on" : ""} aria-pressed={ringSize === z} onClick={() => setRingSize(z)}>{fmtSize(z)}</button>)}</div>) }] : []),
    ...real.map(o => ({ id: `v-${o.name}`, label: o.name, value: sel[o.name] || "", ico: o.name.charAt(0), body: (
      <div className="pp-pills">{o.values.map(val => <button key={val} type="button" className={sel[o.name] === val ? "on" : ""} onClick={() => setSel({ ...sel, [o.name]: val })}>{val}</button>)}</div>) })),
    ...(!(ring && cv) && p.productType !== "Care Package" ? [{ id: "care", label: "Care package", value: (careOpts.find(c => c[0] === care) || (daily ? ["", "Not added"] : careOpts[0]))[1] as string, ico: "✓", body: (
      <div className="pp-care"><a className="pv2-what" href="/warranty" target="_blank" rel="noopener">What’s covered?</a>
        {careOpts.map(([k, t, d, pr]) => (
          <button key={k} type="button" className={`pp-copt${care === k ? " on" : ""}`} onClick={() => setCare(daily && care === k ? "" : k)} aria-pressed={care === k}>
            <i /><span><b>{t}{(k === "life" || k === "life425") && <em>Best value</em>}</b><small>{d}</small></span><strong>{pr}</strong>
          </button>))}</div>) }] : []),
  ];
  const weightNode = wrow ? (
    <div className="pv2-w">
      <div className="pv2-lbl"><span>{wrow.name}</span><u>{String(osel[wrow.name] || "").replace(/ Carat$/i, " ct")}</u></div>
      <div className="pv2-chips">{wrow.values.map(v => { const on = osel[wrow.name] === v.label;
        return <button key={v.label} type="button" className={on ? "on" : ""} aria-pressed={on} onClick={() => setRawSel(x => ({ ...x, [wrow.name]: v.label }))}>{v.label.replace(/ Carat$/i, "")}</button>; })}</div>
    </div>) : undefined;
  // 2026-12-23: earrings, necklaces, bracelets and bands made in other stone shapes offer the shape on the page, always in view above the
  // other choices (his request: he did not see it as a closed row). Stones when every shape has its picture, otherwise the shapes by name.
  const shapeNode = !ring && pieceShapes && pieceShapes.items.length > 1 ? (
    <div className="pv2-w pv2-shp">
      <div className="pv2-lbl"><span>Diamond shape</span><u>{pieceShapes.now}</u></div>
      {pieceShapes.items.every(x => x.img) ? (
        <div className="rp-shapes">{pieceShapes.items.map(sh => (
          <button key={sh.shape} type="button" className={`rp-sh${pieceShapes.now === sh.shape ? " on" : ""}`} aria-pressed={pieceShapes.now === sh.shape} onClick={() => { if (sh.shape !== pieceShapes.now) router.push(`/products/${sh.handle}`, { scroll: false }); }}>
            <i><StoneImg img={sh.img} alt="" base={64} quality={70} /></i><b>{sh.shape}</b></button>))}</div>
      ) : (
        <div className="pv2-chips pv2-chips-t">{pieceShapes.items.map(sh => (
          <button key={sh.shape} type="button" className={pieceShapes.now === sh.shape ? "on" : ""} aria-pressed={pieceShapes.now === sh.shape} onClick={() => { if (sh.shape !== pieceShapes.now) router.push(`/products/${sh.handle}`, { scroll: false }); }}>{sh.shape}</button>))}</div>
      )}
    </div>) : undefined;
  const picksNode = ring && cv && !gem ? (() => { const pk = karatOn && isGoldMetal(cv.metal) ? karat : ""; const fc = fancyColorOf(cv.title) || ring.color || undefined;
    return <TopPicks color={fc} setting={{ ns: ring.ns, handle: cv.handle, variantId: cv.variantId, title: cv.title, shape: cv.shape, metal: cv.metal, price: cv.price + (pk ? karatStep(ring.ns, pk) : 0), image: cv.images[0] || "", karat: pk || undefined, color: fc }} />; })() : undefined;
  // mobile fixes: a product page always opens at its top, not part-way down (it could keep the scroll of the page one came from)
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [p.handle]);
  const special = p.tags.includes("One of One") || p.tags.includes("Ready to Ship");


  return (
    <main className={NEW_LAYOUT ? "pp pp-v2" : "pp ih-on"}>
      {hint && <div className="hint-note" role="note"><button aria-label="Close" onClick={() => setHint(null)}>×</button><small>A note for you</small><p>“{hint.text}”</p>{hint.size && <span>Her ring size: {hint.size}</span>}</div>}
      {NEW_LAYOUT ? (
        <ProductStage
          crumb={[{ label: "Home", href: "/" }, ...(p.productType ? [{ label: p.productType }] : []), { label: heroTitle(title) }]}
          title={heroTitle(title)} sub={special ? [] : summary}
          pics={imgs.map(i => ({ url: i.url, alt: i.alt }))} worn={worn || undefined} dark={p.tags.includes("Ready to Ship")}
          video={p.videoUrl || PRODUCT_VIDEOS[p.handle]?.src || undefined}
          /* the box photo still shows the old Meekitaz name on the lid, so it is left out of the new layout until there is a Carat Reign box picture: boxPic={{ src: BOX_IMG, alt: "…" }} */
          steps={ring && !gem ? <RingSteps step={1} onDiamond={cv ? chooseSetting : undefined} /> : null}
          amount={price} whole={!(ring && !gem)} one={p.tags.includes("One of One")}
          price={priceNode} off={off} note={ring && !gem ? "The setting only. Your diamond is chosen in the next step." : gem ? "The ring with its diamond. Graded by IGI or GIA." : "By Carat Reign. Graded by IGI or GIA."}
          weight={<>{shapeNode}{weightNode}</>} rows={stageRows} extra={picksNode} cta={ctaNode} appt={apptNode}
          actions={<><WishHeart item={wishItem} className="big" /><ShareArrow item={wishItem} className="big" /></>}
          trust={TRUST.map(([d, t]) => <div key={t}><Ic d={d} />{t}</div>)}
          acc={[
            { title: "Description", body: <div className="pp-desc" dangerouslySetInnerHTML={{ __html: p.descriptionHtml }} /> },
            { title: "Details", body: <ul><li>Lab-grown diamonds, independently certified</li>{metal && <li>Metal: {metal}</li>}{details.map(t => <li key={t}>{t}</li>)}</ul> },
            { title: "Shipping & returns", body: <p>Free insured shipping. Returns within 30 days. Every piece arrives in a Carat Reign box with its certificate.</p> },
            { title: "Care", body: <p>Store separately, avoid harsh chemicals, and clean with warm water and a soft brush. Complimentary cleaning for life at our showroom.</p> },
          ]}
          onCta={setHeroOn} />
      ) : (<>
      <ImmersiveHero stoneSlide={!p.tags.includes("One of One")} filmSlide={!p.tags.includes("One of One") && !p.tags.includes("Ready to Ship")} actions={<><WishHeart item={wishItem} className="big" /><ShareArrow item={wishItem} className="big" /></>} boxPic={p.tags.includes("One of One") || p.tags.includes("Ready to Ship") ? undefined : { src: BOX_IMG, alt: "Carat Reign presentation box with velvet ring box and certificate drawer" }} title={title} bigTitle={heroTitle(title)} images={imgs} model={worn || undefined} stone={ring?.color || ""} stoneShape={ring && cv ? cv.shape : pieceShape} film={/\bfancy\b/i.test(p.title) ? { src: "/media/fancy-film.mp4", poster: "/media/fancy-film-poster.jpg", srcD: "/media/fancy-film-desktop.mp4", posterD: "/media/fancy-film-desktop-poster.jpg" } : p.tags.includes("Gemstone") ? { src: "/media/gems-film.mp4", poster: "/media/gems-film-poster.jpg", srcD: "/media/gems-film-desktop.mp4", posterD: "/media/gems-film-desktop-poster.jpg" } : ring ? { src: "/media/rings-film.mp4", poster: "/media/rings-film-poster.jpg", srcD: "/media/rings-film-desktop.mp4", posterD: "/media/rings-film-desktop-poster.jpg" } : p.productType === "Earrings" ? { src: "/media/earrings-film.mp4", poster: "/media/earrings-film-poster.jpg", srcD: "/media/earrings-film-desktop.mp4", posterD: "/media/earrings-film-desktop-poster.jpg" } : /\bbands?\b/i.test(p.productType || "") ? { src: "/media/bands-film.mp4", poster: "/media/bands-film-poster.jpg", srcD: "/media/bands-film-desktop.mp4", posterD: "/media/bands-film-desktop-poster.jpg" } : /^necklaces?$/i.test(p.productType || "") ? { src: "/media/necklaces-film.mp4", poster: "/media/necklaces-film-poster.jpg", srcD: "/media/necklaces-film-desktop.mp4", posterD: "/media/necklaces-film-desktop-poster.jpg" } : /^bracelets?$/i.test(p.productType || "") ? { src: "/media/bracelets-film.mp4", poster: "/media/bracelets-film-poster.jpg", srcD: "/media/bracelets-film-desktop.mp4", posterD: "/media/bracelets-film-desktop-poster.jpg" } : undefined} clip={PRODUCT_VIDEOS[ns] ?? (p.videoUrl ? { src: p.videoUrl, poster: worn || base[0]?.url || "" } : undefined)}
        steps={ring ? <RingSteps step={1} onDiamond={cv ? chooseSetting : undefined} /> : null}
        summary={p.tags.includes("One of One") || p.tags.includes("Ready to Ship") ? [] : summary}
        price={priceNode} metal={hasMetal ? metalNode : null} rows={rowsNode} cta={ctaNode} appt={apptNode} onVisible={setHeroOn} />
      </>)}
      <div className="wrap">
        {!NEW_LAYOUT && (
        <section className="pp-below">
          <div>
            {!ring && <p className="pp-crumb"><Link href="/">Home</Link> / {p.productType || "Shop"}{metal ? ` / ${metal}` : ""}</p>}
            <h2>Serious diamonds, worn lightly.</h2>
            <div className="pp-acc">
              <details open><summary>Description</summary><div className="pp-desc" dangerouslySetInnerHTML={{ __html: p.descriptionHtml }} /></details>
              <details><summary>Details</summary><ul><li>Lab-grown diamonds, independently certified</li>{metal && <li>Metal: {metal}</li>}{details.map(t => <li key={t}>{t}</li>)}</ul></details>
              <details><summary>Shipping &amp; returns</summary><p>Free insured shipping. Returns within 30 days. Every piece arrives in a Carat Reign box with its certificate.</p></details>
              <details><summary>Care</summary><p>Store separately, avoid harsh chemicals, and clean with warm water and a soft brush. Complimentary cleaning for life at our showroom.</p></details>
            </div>
          </div>
          <div className="pp-trust">{TRUST.map(([d, t]) => <div key={t}><Ic d={d} />{t}</div>)}</div>
        </section>
        )}

        {/* 2026-12-20: the "Small box. Big feelings." film section is off (the box in it still carries the old Meekitaz name). To bring it back, change false to true. */}
        {false && (
        <section className="pp-film" aria-label="How your piece arrives">
          <div className="pf-in">
            <div className="pf-st" aria-hidden="true">
              <svg viewBox="0 0 100 100"><defs><path id="pfring" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" /></defs><text><textPath href="#pfring" textLength="250" lengthAdjust="spacing">OPEN ME · OPEN ME · OPEN ME · OPEN ME ·</textPath></text></svg>
              <i className="mkm" />
            </div>
            <div className="pf-vid"><LoopFilm src="/media/unboxing.mp4" poster="/media/unboxing-poster.jpg" label="Our pink box opening, with a ring, a pouch and sunglasses laid out beside it" /></div>
            <div className="pf-tx">
              <div><small className="eyebrow">How it arrives</small><h2>Small box. Big feelings.</h2></div>
              <p>Every piece comes gift-ready in our signature pink box. Open it slowly.</p>
            </div>
          </div>
        </section>
        )}

        {/* 2026-12-20: "You may also like" is off on product pages; the hand films row stands in its place (below, after this wrap). To bring it back, change false to true. */}
        {false && related.length > 0 && (
          <section className="pp-look">
            <small className="eyebrow">Complete the look</small><h2>You may also like</h2>
            <div className="pp-lk">
              {related.map(r => (
                <Link key={r.handle} href={`/products/${r.handle}`}>
                  <div className="im">{r.image && <Image src={photoSrc(r.image, 500, r.title)} alt={r.title} fill sizes="(max-width:767px) 50vw, 280px" quality={70} unoptimized={isCleaned(photoSrc(r.image, 500, r.title))} />}</div>
                  <b>{r.title.length > 52 ? r.title.slice(0, 50) + "…" : r.title}</b>
                  <span>{usd(r.price)}{r.compareAt > 0 && <s>{usd(r.compareAt)}</s>}</span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
      <Doubts />
      <Reviews list={realReviews} />

      {/* 2026-12-20, phones: "4 · Floating button" (chosen on /lab/mobile-product.html after trying "1 · The bar that stays"): one ink button floats at the
          bottom from the first screen on, "Add to bag" on its left and the price on its right. Before, the bar appeared only after the button in the page had scrolled away: {!heroOn && (…)}. */}
      {askSize && (
        <div className="rsz" role="dialog" aria-modal="true" aria-label="Ring size" onClick={() => setAskSize(false)}>
          <div className="rsz-in" onClick={e => e.stopPropagation()}>
            <button type="button" className="rsz-x" aria-label="Close" onClick={() => setAskSize(false)}>×</button>
            <small className="rsz-eb">Ring size</small>
            <h3>Choose your ring size</h3>
            <div className="pp-pills">{RING_SIZES.map(z => <button key={z} type="button" disabled={busy} onClick={() => { setRingSize(z); setAskSize(false); addGemRing(z); }}>{fmtSize(z)}</button>)}</div>
            <p className="rsz-n">Your first resize is free.</p>
          </div>
        </div>
      )}
      {(!heroOn || NEW_LAYOUT) && (
        <div className={`pp-sbar${NEW_LAYOUT ? " stay" : ""}`}>
        <div><b className="pp-sb-full">{usd(price)}</b>{compareAt > 0 && <s className="pp-sb-full">{usd(compareAt)}</s>}{gem && <small className="pp-sb-sel">{`${gemLabel} · size ${fmtSize(ringSize) || "—"}`}</small>}<DailyLine price={price} className="sb" /></div>
        {ring && cv && gem ? <button type="button" className="pp-add" disabled={busy} onClick={() => addGemRing()}>Add to bag</button> : ring && cv ? <button type="button" className="pp-add" onClick={chooseSetting}>Choose this setting</button> : <button type="button" className="pp-add" disabled={busy || !variant.available} onClick={async () => { const r = await (hasOpts ? addConfigured(variant.id, p.handle, osel) : add(variant.id)); if (r.ok && care) await addCare(care, [title, variant.title !== "Default Title" ? variant.title : ""].filter(Boolean).join(" · ")); }}>{variant.available ? `Add to bag` : "Sold out"}</button>}
      </div>
      )}
    </main>
  );
}
