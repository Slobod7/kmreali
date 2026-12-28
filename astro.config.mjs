// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { site } from './src/site.ts';
import { faqPlugin } from './src/faq-plugin.ts';
import { peScurtPlugin } from './src/pe-scurt-plugin.ts';
import { widgetsPlugin } from './src/widgets-plugin.ts';
import { externalLinksPlugin } from './src/external-links.ts';
import { sitemapLastmods } from './src/sitemap-lastmod.ts';
import { paginaTaraNeindexata } from './src/carburanti/indexare.ts';

const lastmodFor = sitemapLastmods(process.env.BASE_PATH);

// SITE_URL and BASE_PATH are set by the GitHub Pages workflow. While the site is
// tested at <user>.github.io/<repo>, BASE_PATH is "/<repo>"; on kmreali.ro it is empty.
export default defineConfig({
  // GitHub reports http:// until HTTPS is enforced; the site is always served over https.
  site: (process.env.SITE_URL || 'https://kmreali.ro').replace(/^http:/, 'https:'),
  base: process.env.BASE_PATH || '/',
  integrations: [
    sitemap({
      // The contact page stays out of Google until it has an address.
      // The fuel chart for other sites' iframes is not a page of its own.
      // The Superb review's old address only redirects (src/pages/skoda-superb-2020-pareri-proprietar.astro).
      // Fuel pages for countries nobody searches for stay out of Google (src/carburanti/indexare.ts).
      // The calendar reminders confirmation page only works after filling Page 1 and stays out of Google.
      filter: (page) => {
        const path = new URL(page).pathname.slice((process.env.BASE_PATH ?? '').length);
        return (
          (site.contactEmail !== '' || path !== '/contact/') &&
          path !== '/preturi-carburanti-europa/embed/' &&
          path !== '/skoda-superb-2020-pareri-proprietar/' &&
          path !== '/memento-rca-itp-rovinieta/gata/' &&
          !paginaTaraNeindexata(path)
        );
      },
      // Dates come from the articles' frontmatter and the fuel edition (see src/sitemap-lastmod.ts), never the build date.
      serialize: (item) => {
        const lastmod = lastmodFor(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },
  markdown: {
    processor: satteri({
      hastPlugins: [faqPlugin, peScurtPlugin, widgetsPlugin, externalLinksPlugin],
      // Romanian uses „…” quotes; keep whatever the author typed.
      features: { smartPunctuation: false },
    }),
  },
});
