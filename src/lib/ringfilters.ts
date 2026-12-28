// Engagement-ring filters. Shape and style come from the tags in Shopify; metal is read from the title (the tags are not reliable for it).
export const RING_SHAPES = ["Round", "Oval", "Cushion", "Emerald", "Pear", "Princess", "Radiant", "Marquise", "Asscher", "Heart"];
export const RING_METALS: { label: string; phrase: string; color: string }[] = [
  { label: "Rose gold", phrase: "'Rose gold'", color: "#E3AE98" },
  { label: "Yellow gold", phrase: "'Yellow gold'", color: "#E6C56B" },
  { label: "White gold", phrase: "'White gold'", color: "#E8E8EA" },
  { label: "Platinum", phrase: "Platinum", color: "#DADCE2" },
  { label: "Silver", phrase: "Silver", color: "#D3D5DB" },
];
// 2026-12-28 (filter audit): a setting matches by its tag OR by its name in the ring's title. By the tag alone, 189 rings named "… Solitaire …" never
// came up under Solitaire, and the same in a smaller way for Three-stone, Side stones, Cluster and Floral. To go back, take the "words" out.
export const RING_STYLES: { label: string; tag: string; words?: string[] }[] = [
  { label: "Solitaire", tag: "Solitaires", words: ["Solitaire"] }, { label: "Halo", tag: "Halo", words: ["Halo"] }, { label: "Pavé", tag: "Pave", words: ["Pavé", "Pave"] }, { label: "Side stones", tag: "'Side Stone'", words: ["Side Stone", "Side Stones"] },
  { label: "Three-stone", tag: "'3 stone'", words: ["Three-Stone", "Three Stone"] }, { label: "Cluster", tag: "'Cluster Sides'", words: ["Cluster"] }, { label: "Multi-row", tag: "MultiRow", words: ["Multi-Row", "Double Row", "Three-Row"] }, { label: "Minimalist", tag: "Minimalist" }, { label: "Floral", tag: "Floral", words: ["Floral"] },
];
export const RING_PRICE = { min: 100, max: 5000, step: 50 }; // the top of the slider is open-ended ("$5,000+")

export type RingSel = { shapes: string[]; metals: string[]; styles: string[]; min?: number; max?: number; fancy?: string; type?: string };
/** Jewelry types on the Fancy Colors page: every product carries its category tag. */
export const FANCY_TYPES = [
  { label: "Rings", tag: "Engagement Ring" }, { label: "Earrings", tag: "Earrings" }, { label: "Necklaces", tag: "Necklace" }, { label: "Bracelets", tag: "Bracelets" }, { label: "Bands", tag: "Wedding Bands" },
];
const or = (xs: string[]) => (xs.length === 1 ? xs[0] : `(${xs.join(" OR ")})`);

/** The Shopify product search for a set of selected filters. */
export function ringQuery(sel: RingSel): string {
  // Fancy Colors: fancy pieces of one jewelry type, or of every type; helper products (configured copies, karat variants) never show.
  const ft = sel.fancy ? FANCY_TYPES.find(t => t.label === sel.type) : undefined;
  const parts = sel.fancy ? [ft ? `tag:'${ft.tag}'` : `(${FANCY_TYPES.map(t => `tag:'${t.tag}'`).join(" OR ")})`, "-tag:Configured", "-tag:'Karat variant'"] : ["tag:'Engagement Ring'", ...(RING_CLEAN_ONLY ? ["tag:photos-clean"] : [])];
  // Fancy-colour pieces are titled "… Fancy Blue Cushion Cut Diamond …"; the fancy page lists only those, in one colour or all four.
  if (sel.fancy === "all") parts.push("title:Fancy");
  else if (sel.fancy && ["Yellow", "Pink", "Blue", "Green"].includes(sel.fancy)) parts.push(`title:'Fancy ${sel.fancy}'`);
  const shapes = sel.shapes.filter(s => RING_SHAPES.includes(s)).map(s => `tag:${s}`);
  const metals = RING_METALS.filter(m => sel.metals.includes(m.label)).map(m => `title:${m.phrase}`);
  const styles = RING_STYLES.filter(s => sel.styles.includes(s.label)).map(s => (s.words ? `(tag:${s.tag} OR ${s.words.map(w => `title:'${w}'`).join(" OR ")})` : `tag:${s.tag}`));
  if (shapes.length) parts.push(or(shapes));
  if (metals.length) parts.push(or(metals));
  if (styles.length) parts.push(or(styles));
  if (sel.min && sel.min > RING_PRICE.min) parts.push(`variants.price:>=${Math.round(sel.min)}`);
  if (sel.max && sel.max < RING_PRICE.max) parts.push(`variants.price:<=${Math.round(sel.max)}`);
  if (!sel.fancy) return parts.join(" AND ");
  // Fancy Colors is one collection: the catalogue's fancy pieces AND the coloured one-of-ones, in the same grid, under the same filters
  // (stone colour, jewelry type, price; the ring-only filters — shape, metal, style — narrow the catalogue side only).
  const kind: Record<string, string> = { Rings: "(tag:'Rings' OR tag:'Engagement Rings')", Earrings: "tag:'Earrings'", Necklaces: "(tag:'Necklaces' OR tag:'Pendants')", Bracelets: "tag:'Bracelets'" };
  if (sel.type === "Bands") return parts.join(" AND ");
  const one = ["tag:'One of One'", "tag:'Fancy'"];
  if (sel.type && kind[sel.type]) one.push(kind[sel.type]);
  if (["Yellow", "Pink", "Blue", "Green"].includes(sel.fancy)) one.push(`tag:'${sel.fancy}'`);
  if (sel.min && sel.min > RING_PRICE.min) one.push(`variants.price:>=${Math.round(sel.min)}`);
  if (sel.max && sel.max < RING_PRICE.max) one.push(`variants.price:<=${Math.round(sel.max)}`);
  return `(${parts.join(" AND ")}) OR (${one.join(" AND ")})`;
}

/** Category pages without the ring filters (earrings, necklaces, bracelets, bands, gemstones). Every product carries its category
 *  tag (Earrings / Necklace / Bracelets / Wedding Bands), and most designs carry a style tag; the style match is "its tag OR the word
 *  in the title", so a tile never leaks into another category and never depends on one tag being present. */
const CAT_TAG: Record<string, string> = { earrings: "Earrings", necklaces: "Necklace", bracelets: "Bracelets", bands: "Wedding Bands" };
// style label → { tags that mean it, title words that mean it }
const STYLE: Record<string, { tags?: string[]; words?: string[]; all?: string[] }> = {
  "Diamond Studs": { words: ["Stud", "Studs"] }, Hoop: { words: ["Hoop", "Hoops", "Huggie", "Huggies"] }, Climber: { tags: ["Climbers"], words: ["Climber"] },
  Cluster: { words: ["Cluster"] }, "Three Stone": { words: ["Three Stone", "Three-Stone"] }, Drop: { words: ["Drop", "Dangle", "Teardrop"] },
  Pendants: { tags: ["pendant"], words: ["Pendant"] }, "Tennis Necklace": { tags: ["Tennis Necklace"], words: ["Tennis"] },
  "Lariat Necklace": { words: ["Lariat"] }, "Station Necklace": { words: ["Station"] },
  "Bar Set": { all: ["Bar"] } /* by the name alone: the supplier's "Bar Set" tag also sits on channel-set bands (was tags: ["Bar Set"], words: ["Bar Set"]) */, "Bezel Set": { tags: ["Bezel set"], words: ["Bezel"] }, "Channel Set": { words: ["Channel"] },
  Chevron: { tags: ["Chevron Bands"], words: ["Chevron"] }, Curved: { tags: ["Curved Bands"], words: ["Curved"] },
  "Nature Inspired": { words: ["Floral", "Leaf", "Vine", "Nature", "Flower", "Petal", "Bamboo"] } /* by the name alone: the "Floral Inspired" tag also sits on twist bands */,
  "Pav\u00e9": { tags: ["Pave"], words: ["Pav\u00e9", "Pave"] }, Stackable: { tags: ["Stacking", "Stackable"], words: ["Stackable", "Stacking"] },
  Twisted: { words: ["Twisted", "Twist"] }, Eternity: { tags: ["Eternity Band"], words: ["Eternity"] },
  // 2026-12-28: the top bar's shortcuts for earrings and bracelets (they opened a text search before). "all": every word must be in the title.
  "Solitaire Studs": { all: ["Solitaire", "Stud"] }, "Bezel Studs": { all: ["Bezel", "Stud"] }, "Halo Studs": { all: ["Halo", "Stud"] }, "Bezel Hoops": { all: ["Bezel", "Hoop"] },
  Tennis: { all: ["Tennis"] }, "Bezel Tennis": { all: ["Bezel", "Tennis"] }, "Four-Prong": { all: ["Tennis", "Prong"] }, Bolo: { words: ["Bolo", "Slider"] }, Bangle: { all: ["Bangle"] },
  Statement: { words: ["Multi-Shape", "Multi Shape", "Mixed Shape", "Three-Row", "Multi-Row"] },
};
const anyOf = (parts: string[]) => (parts.length === 1 ? parts[0] : `(${parts.join(" OR ")})`);
export function styleQuery(slug: string, style: string): string {
  const def = STYLE[style] || { words: [style.replace(/^Diamond /i, "")] };
  const or = [...(def.tags || []).map(t => `tag:'${t.replace(/'/g, "")}'`), ...(def.words || []).map(w => `title:'${w.replace(/'/g, "")}'`)];
  const parts = [anyOf(or)];
  const cat = CAT_TAG[slug]; if (cat) parts.push(`tag:'${cat}'`);
  parts.push("-tag:'Configured'", "-tag:'Karat variant'", "-tag:'Diamond'");
  return parts.join(" AND ");
}

/* 2026-12-28: real filters for the category pages without the ring filters (earrings, necklaces, bracelets, bands). The top bar's shortcuts
   (shape, metal, budget, style) lead here; before, most of them opened a text search that returned eight loose results. A filtered list shows
   diamond pieces only: the gemstone versions of a design (moissanite, emerald, ruby…) live on the Gemstones page and stay out.
   To go back: point the links in NavMega.tsx at the search again (the old lines are in git, commit 6eced15). */
export type CatSel = { style?: string; shape?: string; metal?: string; min?: number; max?: number };
export const CAT_FILTERED = Object.keys(CAT_TAG);
export const catFiltered = (s: CatSel) => !!(s.style || s.shape || s.metal || s.min || s.max);
export function catQuery(slug: string, sel: CatSel): string {
  const parts: string[] = [];
  if (sel.style) {
    const def = STYLE[sel.style] || { words: [sel.style.replace(/^Diamond /i, "")] };
    const any = [...(def.tags || []).map(x => `tag:'${x.replace(/'/g, "")}'`), ...(def.words || []).map(w => `title:'${w.replace(/'/g, "")}'`)];
    // 2026-12-28 (his note): a style list also carries the One of One pieces of that style. Their names do not say the style ("Lab Grown Diamond
    // Earrings in 14K Yellow Gold, 2.44 ctw"), so they are matched by the style tag they got from the photo pass. To go back, empty OOO_STYLE.
    const cat0 = [any.length ? anyOf(any) : "", ...(def.all || []).map(w => `title:${w.replace(/[^A-Za-z-]/g, "")}*`)].filter(Boolean).join(" AND ");
    const one = (OOO_STYLE[slug] || {})[sel.style];
    const ooo = one ? `(tag:'One of One' AND ${one.map(x => (x.includes("|") ? `(${x.split("|").map(y => `tag:'${y}'`).join(" OR ")})` : `tag:'${x}'`)).join(" AND ")})` : "";
    if (cat0 && ooo) parts.push(`((${cat0}) OR ${ooo})`); else if (cat0 || ooo) parts.push(cat0 || ooo);
  }
  if (sel.shape && RING_SHAPES.includes(sel.shape)) parts.push(`(tag:'${sel.shape}' OR title:'${sel.shape}')`);
  const metal = RING_METALS.find(m => m.label === sel.metal);
  if (metal) parts.push(`title:${metal.phrase}`);
  if (sel.min && sel.min > 0) parts.push(`variants.price:>=${Math.round(sel.min)}`);
  if (sel.max && sel.max > 0) parts.push(`variants.price:<=${Math.round(sel.max)}`);
  // The category: its own tag, or a One of One piece of that kind (those carry "Bands" / "Necklaces" / "Pendants", not the category tag).
  const cat = CAT_TAG[slug], ooo = CAT_OOO[slug];
  if (cat) parts.push(ooo ? `(tag:'${cat}' OR (tag:'One of One' AND ${ooo}))` : `tag:'${cat}'`);
  // No "-tag:'Diamond'" here: Shopify matches a tag by its words, so it also threw out every piece tagged "White Diamond" (a third of the bands).
  // Ready to Ship pieces have their own page and are not in the category lists, so they stay out of the filtered lists too.
  parts.push("-tag:'Configured'", "-tag:'Karat variant'", "-tag:'Gemstone'", "-tag:'Ready to Ship'");
  return parts.join(" AND ");
}
/** A category's style → the tags a One of One piece of that style carries (every entry must be there; "a|b" = either). The "ooo…" tags come from the
 *  photo pass for non-ring pieces (src/app/api/one-of-one/kind-style); "Three-stone", "Cluster" and "Pendants" are older tags that mean the same. */
const OOO_STYLE: Record<string, Record<string, string[]>> = {
  earrings: { "Diamond Studs": ["oooStud"], Hoop: ["oooHoop"], Climber: ["oooClimber"], Drop: ["oooDrop"], Cluster: ["oooCluster|Cluster"], "Three Stone": ["oooThreeStone|Three-stone"],
    "Solitaire Studs": ["oooStud", "oooSolitaire"], "Bezel Studs": ["oooStud", "oooBezel"], "Halo Studs": ["oooStud", "oooHalo"], "Bezel Hoops": ["oooHoop", "oooBezel"] },
  necklaces: { Pendants: ["oooPendant|Pendants"], "Tennis Necklace": ["oooTennis"], "Lariat Necklace": ["oooLariat"], "Station Necklace": ["oooStation"] },
  bracelets: { Tennis: ["oooTennis"], "Bezel Tennis": ["oooTennis", "oooBezel"], "Four-Prong": ["oooTennis", "oooProng"], Bolo: ["oooBolo"], Bangle: ["oooBangle"], Statement: ["oooStatement"], Cluster: ["Cluster"], "Three Stone": ["Three-stone"] },
  bands: { Eternity: ["oooEternity"], "Bezel Set": ["oooBezel"], "Channel Set": ["oooChannel"], "Bar Set": ["oooBar"], Chevron: ["oooChevron"], Curved: ["oooCurved"], "Nature Inspired": ["oooNature"],
    "Pav\u00e9": ["oooPave"], Stackable: ["oooStackable"], Twisted: ["oooTwisted"] },
};
const CAT_OOO: Record<string, string> = { bands: "tag:'Bands'", necklaces: "(tag:'Necklaces' OR tag:'Pendants')" };
/** The words shown above a filtered list: "Round · White gold · Under $1,000". */
export function catLabel(sel: CatSel): string {
  const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  const price = sel.min && sel.max ? `${usd(sel.min)} to ${usd(sel.max)}` : sel.max ? `Under ${usd(sel.max)}` : sel.min ? `${usd(sel.min)} and up` : "";
  return [sel.style, sel.shape, sel.metal, price].filter(Boolean).join(" \u00b7 ");
}

/** Jewelry types on the Gemstones page. Every gemstone piece carries "Gemstone" plus its own type tag; necklaces and bracelets are listed
 *  so they appear by themselves as soon as the catalogue has them (today it has rings, earrings and bands). */
export const GEM_TYPES: { label: string; tags: string[] }[] = [
  { label: "Rings", tags: ["Gemstone Engagement Rings"] },
  { label: "Earrings", tags: ["Gemstone Earrings"] },
  { label: "Bands", tags: ["Gemstone Wedding Bands"] },
  { label: "Necklaces", tags: ["Gemstone Necklaces", "Gemstone Necklace", "Gemstone Pendants"] },
  { label: "Bracelets", tags: ["Gemstone Bracelets", "Gemstone Bracelet"] },
];
/** Gemstone pieces of one jewelry type, optionally in one stone / colour (the same stone match the colour tiles use). */
export function gemQuery(style: string, type: string): string {
  const t = GEM_TYPES.find(x => x.label === type);
  const parts = ["tag:Gemstone"];
  if (t) parts.push(anyOf(t.tags.map(x => `tag:'${x}'`)));
  if (style) {
    const def = STYLE[style] || { words: [style.replace(/^Diamond /i, "")] };
    parts.push(anyOf([...(def.tags || []).map(x => `tag:'${x.replace(/'/g, "")}'`), ...(def.words || []).map(w => `title:'${w.replace(/'/g, "")}'`)]));
  }
  parts.push("-tag:'Configured'", "-tag:'Karat variant'", "-tag:'Diamond'");
  return parts.join(" AND ");
}


/* One of One / Ready to Ship circles: every circle is a tag (shape, style, colour, size, metal) or a price band */
export function oneOfOneQuery(handle: string, style: string): string {
  const base = handle === "one-of-one" ? "tag:'One of One'" : "tag:'Ready to Ship'";
  if (style.startsWith("fancy|")) { // Fancy Colors page: coloured one-of-ones, by kind and colour
    const [, kind, colour] = style.split("|");
    const k = kind === "Rings" ? " AND (tag:'Rings' OR tag:'Engagement Rings')" : kind === "Necklaces" ? " AND (tag:'Necklaces' OR tag:'Pendants')" : kind ? ` AND tag:'${kind.replace(/'/g, "")}'` : "";
    return `${base} AND tag:'Fancy'${k}${colour ? ` AND tag:'${colour.replace(/'/g, "")}'` : ""}`;
  }
  if (style === "Under $4,000") return `${base} AND variants.price:<4000`;
  if (style === "$4–8K") return `${base} AND variants.price:>=4000 AND variants.price:<8000`;
  if (style === "$8K+") return `${base} AND variants.price:>=8000`;
  if (style === "Rings") return `${base} AND (tag:'Rings' OR tag:'Engagement Rings')`;
  if (style === "Necklaces") return `${base} AND (tag:'Necklaces' OR tag:'Pendants')`;
  if (style === "Fancy colour") return `${base} AND tag:'Fancy'`;
  if (style === "4 ct and up") return `${base} AND tag:'Big stone'`;
  return `${base} AND tag:'${style.replace(/'/g, "")}'`;
}

/** The Floating collection: every piece made with the house floating setting (named "Floating …"). */
export const FLOATING_QUERY = "tag:Floating"; // only the pieces picked into the collection (the catalogue's "Floating … Drop Earrings" are not part of it) // plus one-of-ones picked into the collection (tag "Floating")
export function floatingQuery(kind: string): string {
  const t: Record<string, string> = { Bracelets: "tag:'Bracelets'", Earrings: "tag:'Earrings'", Necklaces: "(tag:'Necklaces' OR tag:'Pendants')" };
  return t[kind] ? `(${FLOATING_QUERY}) AND ${t[kind]}` : FLOATING_QUERY;
}

/* 2026-12-23 (his request): the engagement rings list shows different designs side by side, not one design in every shape. With no shape
   chosen, the list asks for each design once, in this shape; the card still offers every shape of the design when it wakes, and choosing a
   shape in the filter works as before. Set to "" to get one card per design per shape back. */
export const RING_LIST_SHAPE = "Round";

/* 2026-12-23 (his request): some ring photos still carry the supplier's NATURE SPARKLE engraving. The background cleaner (/api/img/clean-once)
   works through the catalogue and tags each product "photos-clean" when its photos are done. Until a ring has that tag it is left out of the
   engagement rings lists and of the shapes and metals a card offers; it comes back by itself once cleaned. Set to false to show every ring. */
export const RING_CLEAN_ONLY = true;

/** Category pages that also show the One of One and Fancy colors pieces of their kind, woven through the whole list (see weave in designs.ts). */
export const MIX_KIND: Record<string, string> = { earrings: "Earrings", necklaces: "Necklaces", bracelets: "Bracelets" };
/* 2026-12-27 (his note): what comes in after every two pieces is the One of One pieces of that kind, in the order he gave them on One of One
   (src/lib/picks.ts, "one-of-one|Earrings" …), and after his list the rest of the One of Ones, newest first. The catalogue's fancy-colour pieces no longer
   come in as a second stream. To bring that back: set MIX_FANCY to true (the One of One stream then leaves the fancy ones to it, as before). */
export const MIX_FANCY = false;
export const mixQueries = (kind: string) => ({
  ooo: MIX_FANCY ? `${oneOfOneQuery("one-of-one", kind)} AND -tag:'Fancy'` : oneOfOneQuery("one-of-one", kind),
  fancy: ringQuery({ shapes: [], metals: [], styles: [], fancy: "all", type: kind }),
});
