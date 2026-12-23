/* 2026-12-23 (his decision): for now the site sells finished pieces only. There are no loose diamonds for sale and no "build a ring"
   (choose a setting, then choose a stone from stock). Every engagement ring, the fancy-colour ones too, is bought on its own page with
   carat and quality. While this is false: the diamonds pages and the build page send visitors to the engagement rings (next.config.ts
   has the same switch, written out there because that file cannot import this one), the chat shows finished rings only, and the saved-stone
   bar on the rings page is off. Set to true (here and in next.config.ts) to bring loose diamonds and ring building back; nothing was deleted. */
export const LOOSE_STONES_ON = false;
