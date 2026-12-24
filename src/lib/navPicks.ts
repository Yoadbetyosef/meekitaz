/* 2026-12-23: Yoad's own choices for the sheet under the top bar (made on /lab/nav-picks.html): for each category the photo that stands
   for each shortcut circle (where the category had no pictures) and the three pieces shown on the right, in his order.
   A value is a product handle; the photo, name and price are read from the catalogue (src/app/api/nav-picks). */
export type NavPick = { slots?: Record<string, string>; pieces: string[]; rings?: boolean | string[] };
export const NAV_PICKS: Record<string, NavPick> = {
  "/engagement-rings": { rings: true, pieces: ["yellow-gold-round-diamond-engagement-ring-with-halo", "yellow-gold-oval-diamond-hidden-halo-solitaire-engagement-ring", "yellow-gold-three-stone-round-diamond-ring-with-tapered-baguette-side-stones"] },
  "/earrings": { pieces: ["yellow-gold-round-diamond-flower-petal-solitaire-stud-earrings", "yellow-gold-round-diamond-bezel-hoop-earrings", "silver-oval-round-and-pear-diamond-huggie-drop-earrings"] },
  "/necklaces": { pieces: ["silver-round-diamond-tennis-necklace-with-graduated-prong-setting", "yellow-gold-multi-shape-diamond-tennis-necklace", "yellow-gold-round-diamond-bezel-solitaire-pendant-necklace"] },
  "/bracelets": {
    slots: { Tennis: "four-prong-round-tennis-bracelet-3", "Bezel tennis": "yellow-gold-radiant-cut-diamond-bezel-tennis-bracelet", Bolo: "silver-round-cut-diamond-tennis-bracelet-with-box-chain-and-four-prong-setting", Bangle: "yellow-gold-diamond-pave-open-cuff-bangle", Statement: "yellow-gold-multi-shape-bezel-set-diamond-tennis-bracelet" },
    pieces: ["yellow-gold-bezel-cushion-diamond-tennis-bracelet", "yellow-gold-bezel-set-round-diamond-bamboo-link-bracelet", "silver-baguette-diamond-bangle"],
  },
  "/bands": { pieces: ["yellow-gold-round-diamond-eternity-band", "silver-round-cut-diamond-channel-set-eternity-band", "yellow-gold-bezel-set-marquise-and-round-diamond-stackable-band"] },
  "/fancy-colors": {
    slots: { Yellow: "yellow-lab-grown-diamond-earrings-in-14k-yellow-white-gold-10-36-ctw", Pink: "pink-emerald-lab-grown-diamond-earrings-in-14k-rose-gold-7-49-ctw", Blue: "blue-radiant-halo-lab-grown-diamond-ring-in-14k-white-gold-6-69-ctw", Green: "green-emerald-lab-grown-diamond-ring-in-14k-white-gold-6-31-ctw" },
    rings: ["yellow-gold-fancy-green-cushion-cut-diamond-hidden-halo-solitaire-engagement-ring-with-prong-setting"],
    pieces: ["yellow-gold-fancy-green-cushion-cut-diamond-hidden-halo-solitaire-engagement-ring-with-prong-setting", "yellow-pear-lab-grown-diamond-bracelet-in-14k-yellow-white-gold-12-25-ctw", "pink-emerald-lab-grown-diamond-pendant-necklace-in-14k-rose-white-gold-3-09-ctw"],
  },
  "/one-of-one": {
    slots: { Rings: "pear-lab-grown-diamond-ring-in-14k-yellow-gold-2-ctw", Earrings: "lab-grown-diamond-earrings-in-14k-yellow-gold-3-25-ctw", Necklaces: "yellow-radiant-lab-grown-diamond-pendant-necklace-in-14k-yellow-gold-2-06-ctw", Bracelets: "lab-grown-diamond-bracelet-in-14k-yellow-gold-5-2-ctw" },
    pieces: ["oval-lab-grown-diamond-ring-in-14k-yellow-gold-2-9-ctw", "lab-grown-diamond-bracelet-in-14k-yellow-gold-2-7-ctw", "oval-lab-grown-diamond-earrings-in-14k-yellow-gold-5-68-ctw"],
  },
  "/ready-to-ship": {
    slots: { Rings: "lab-grown-diamond-three-stone-ring-in-14k-white-gold-1-05-ct", Earrings: "reel-er18844", Necklaces: "reel-nk1122", Bracelets: "reel-bc8017" },
    pieces: ["reel-er2029", "asscher-lab-grown-diamond-three-stone-ring-in-14k-yellow-gold-2-98-ct", "reel-bc8130"],
  },
};
