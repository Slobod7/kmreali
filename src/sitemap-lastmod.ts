// The <lastmod> dates for the sitemap, which search engines (Bing in particular) use to decide what to fetch again.
// A page gets one only when we know when its content last changed; the others get none, never the build date.
// astro:content isn't available in astro.config.mjs, so this reads the articles' frontmatter and the fuel data directly.
//
// - An article: `updated`, or `date` if it was never updated.
// - Recenzii and Topuri: the newest article's `date`. Their cards show the publication date, not `updated`.
// - The homepage and Ghiduri: the same, or the current fuel edition if that is newer, because both carry the
//   „100 de lei prin Europa” card, whose numbers change with each edition.
// - Every page under /preturi-carburanti-europa/: the current fuel edition.
//
// The fuel edition's date is `retrieved` in data/carburanti/current.json: when scripts/carburanti/refresh.py
// downloaded it, shortly before it was published. The script leaves the file alone when there is no new week.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { categories } from './site.ts';

const articlesDir = new URL('./content/articole/', import.meta.url);
const fuelEdition = new URL('../data/carburanti/current.json', import.meta.url);

/** Pages that show numbers from the current fuel edition, besides the fuel pages themselves. */
const pagesWithFuelCard = ['', 'ghiduri/'];

function field(frontmatter: string, name: string) {
  return frontmatter.match(new RegExp(`^${name}:\\s*["']?([^"'#\\s]+)`, 'm'))?.[1];
}

function isoDate(value: string | undefined, source: string) {
  const date = new Date(value ?? NaN);
  if (Number.isNaN(date.getTime())) throw new Error(`${source}: no valid date for the sitemap`);
  return date.toISOString();
}

/** The latest of some ISO dates, or undefined if there are none. */
function newest(...dates: (string | undefined)[]) {
  return dates.filter((date) => date !== undefined).sort().at(-1);
}

function publishedArticles() {
  const articles: { path: string; category: string; published: string; modified: string }[] = [];

  for (const entry of readdirSync(articlesDir, { withFileTypes: true })) {
    const file = new URL(`${entry.name}/index.md`, articlesDir);
    if (!entry.isDirectory() || !existsSync(file)) continue;

    const [, frontmatter = ''] = readFileSync(file, 'utf8').split(/^---\s*$/m);
    if (field(frontmatter, 'draft') === 'true') continue;

    const category = field(frontmatter, 'category') ?? '';
    const published = isoDate(field(frontmatter, 'date'), entry.name);
    const updated = field(frontmatter, 'updated');
    articles.push({
      path: `${category}/${entry.name}/`,
      category,
      published,
      modified: updated ? isoDate(updated, entry.name) : published,
    });
  }

  return articles;
}

/** Looks up a page's <lastmod> by its address, e.g. /recenzii/<slug>/. Undefined for pages that get none. */
export function sitemapLastmods(base = '/') {
  const prefix = base.replace(/\/$/, '');
  const articles = publishedArticles();
  const fuel = isoDate(JSON.parse(readFileSync(fuelEdition, 'utf8')).retrieved, 'data/carburanti/current.json');
  const newestIn = (category?: string) =>
    newest(...articles.filter((article) => !category || article.category === category).map((article) => article.published));

  const lastmods = new Map<string, string | undefined>([
    ['', newestIn()],
    ...Object.keys(categories).map((category) => [`${category}/`, newestIn(category)] as const),
    ...articles.map((article) => [article.path, article.modified] as const),
  ]);
  for (const path of pagesWithFuelCard) lastmods.set(path, newest(lastmods.get(path), fuel));

  return (pathname: string) => {
    const path = pathname.slice(prefix.length + 1);
    return lastmods.get(path) ?? (path.startsWith('preturi-carburanti-europa/') ? fuel : undefined);
  };
}
