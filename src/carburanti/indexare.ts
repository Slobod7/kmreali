// Which country fuel pages Google should index. Every country keeps its page for readers of the calculator,
// but only countries with measured search demand go in the sitemap and stay indexable. The rest carry
// "noindex, follow" so Google spends its crawl on the guides and the warning-light pages instead.
//
// Demand comes from the Ahrefs research in docs/cercetare-cuvinte-cheie-2026-11.md: „pret motorina bulgaria”
// 2.600 a month, „pret benzina ungaria” 350, „pret benzina austria” 150. No other country showed up.
// Add a slug here only when Ahrefs shows searches for it. Read by astro.config.mjs and [country].astro.
export const tariIndexate: readonly string[] = ['bulgaria', 'ungaria', 'austria'];

/** True for a country page (/preturi-carburanti-europa/<slug>/) that Google should not index. */
export const paginaTaraNeindexata = (path: string): boolean => {
  const match = /^\/preturi-carburanti-europa\/([^/]+)\/$/.exec(path);
  return match !== null && match[1] !== 'metodologie' && match[1] !== 'embed' && !tariIndexate.includes(match[1]);
};
