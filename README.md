# KM Reali

The kmreali.ro website: a static site built with [Astro](https://astro.build) and published on GitHub Pages.

## Where things are

| What | Where |
| --- | --- |
| Articles (text + photos) | `src/content/articole/<slug>/index.md` |
| Site name, tagline, author and photo, contact email, analytics token, Google tag | `src/site.ts` |
| Colors and fonts | `src/styles/global.css` |
| Header, footer, cards, car spec box | `src/components/` |
| Pages (home, sections, Despre, Contact) | `src/pages/` |

## Adding an article

1. Make a folder in `src/content/articole/` named like the address you want, e.g. `dacia-duster-2022-pareri-proprietar`. The article goes under its section, e.g. `kmreali.ro/recenzii/dacia-duster-2022-pareri-proprietar/`.
2. Put the photos in that folder, plus an `index.md` (copy the Skoda one as a starting point).
3. Fill in the block at the top (title, description, category, cover photo, car details).
4. Keep `draft: true` while writing. Drafts show in the local preview but not on the live site.
5. Set `draft: false` to publish.

Photos go in the text as `![alt text](./photo-name.webp)`.

For the FAQ, add a `## Întrebări frecvente` section and write each question as its own paragraph: the question in bold, then the answer on the same line, e.g. `**Cât consumă?** 9–10 l/100 km pe drum lung.` On the page each question opens its answer when clicked, and the site turns them into FAQ data for search engines automatically.

In reviews, the **Pe scurt** list near the top feeds the review data for search engines (the score, likes and dislikes) together with the car details at the top. Keep its `**Îmi place:**`, `**Nu îmi place:**` and `**Nota mea:** 7,8/10` lines, and separate the likes and dislikes with commas or semicolons.

## Widgets in an article

An article can have a search by budget and a table of what each reliability source says about each car (see `masini-fiabile`). Their data lives in a `date.json` next to the article's `index.md`, and a line in the text marks where each one goes:

```html
<div data-widget="cautator"></div>
```

```html
<div data-widget="matrice"></div>
```

When the site is built, `src/widgets-plugin.ts` turns each line into plain HTML from `date.json`; `src/components/Widgeturi.astro` styles them and makes the search work. Without JavaScript the search stays hidden and the table still shows. The small photos on the search cards are in `public/foto/<article folder>/` (400×225 WebP), because the widget's HTML doesn't go through Astro's image processing; their author and licence are listed under `fotografii` in `date.json` and shown on each card. To change a price or a source, edit `date.json`. In the local preview, save `index.md` once afterwards so the page picks up the change. After a change to `src/widgets-plugin.ts` itself, restart `npm run dev`.

## Running it on your Mac

Node.js is installed in `~/.local/node`. In a terminal, from this folder:

```bash
export PATH="$HOME/.local/node/bin:$PATH"
```

```bash
npm run dev
```

Then open http://localhost:4321. `npm run build` makes the final site in `dist/`.

## Publishing

Every push to the `main` branch on GitHub rebuilds the site and publishes it (see `.github/workflows/deploy.yml`).

After each deploy, the workflow tells Bing and the other [IndexNow](https://www.indexnow.org) search engines (Yandex, Seznam, Naver, Yep) which pages are new, changed or gone, so they fetch them again within hours. Bing's index also feeds DuckDuckGo, Yahoo, Ecosia and Copilot. Google doesn't use IndexNow. Before the deploy, `scripts/indexnow.mjs` compares each page in the new build with the live one. After the deploy, it sends only the pages that differ. The "indexnow" job's log lists what went out. If that job fails, GitHub sends an email, but the site has already been published.

The key is `public/468bcaa1de189cb32700397c7a9c0d7a.txt`, which the search engines read at kmreali.ro to check the list comes from the site. It isn't a secret. To change it, replace that file with a new `<key>.txt` that contains only the key. The next deploy then sends every page once, as the first deploy did. So does the first deploy of each year, because the year in the footer changes.

## Search Console data

`scripts/gsc.mjs` reads the site's Google Search Console data with a read-only service account (`kmreali-reader@km-reali.iam.gserviceaccount.com`, a Restricted user on the `kmreali.ro` Domain property). Its key lives outside this folder, in `~/.config/google/kmreali-key.json`, and must never be committed. With Node on the PATH (see above), from this folder:

```bash
node scripts/gsc.mjs query                         # top searches, last 28 days
node scripts/gsc.mjs query --dims page             # top pages
node scripts/gsc.mjs query --dims date             # clicks and impressions per day
node scripts/gsc.mjs sitemaps                      # submitted sitemaps
node scripts/gsc.mjs inspect https://kmreali.ro/   # is a page indexed, and why not
```

The comment at the top of `scripts/gsc.mjs` lists every option. The account can only read: submitting sitemaps and asking Google to index a page are done in Search Console itself.

## „100 de lei prin Europa”

The fuel comparison lives at `/preturi-carburanti-europa/`: a hub with a calculator, a map and a ranking, one page per EU country, a methodology page and a chart other sites can embed. The pages are Astro templates (`src/pages/preturi-carburanti-europa/`), the shared sums are in `src/carburanti/calcule.ts` and the browser script is `src/scripts/carburanti.ts`. Each page carries only the prices it needs; the full editions are published at `/carburanti/data/` for dated links and the embed.

The data is in `data/carburanti/`: `current.json` is the edition the site shows and `editions/` keeps every published one, so a dated link (`?rev=…&week=…`) keeps showing the numbers it was shared with.

`scripts/carburanti/refresh.py --download` downloads the European Commission's Weekly Oil Bulletin workbooks and the ECB exchange rates, checks dates, units, the 27 countries and unusual jumps, and keeps the previous edition if anything fails. When the week and the prices are the same as in `current.json`, it changes nothing.

The data refreshes itself every week (`.github/workflows/carburanti.yml`). The bulletin comes out on Thursdays, so the workflow runs on Thursday at 15:17 UTC and again on Friday at 07:17 UTC in case the bulletin is late. Each run builds the site as a check, commits the new `current.json` and edition to `main` and starts the deploy. It commits nothing when there is no new week. When a check fails, or the next bulletin is more than 10 days late, the run fails and GitHub sends an email; the site keeps the last good edition. The downloaded files stay with each run for 30 days (the `surse-carburanti` artifact). To refresh outside the schedule, open the workflow under Actions on GitHub and choose **Run workflow**.

To refresh on your computer instead, install Python 3 and `openpyxl`, then run:

```bash
python3 scripts/carburanti/refresh.py --download
```

Then run `npm run build`, look at the pages and commit `data/carburanti/current.json` and the new file in `data/carburanti/editions/`. The downloaded workbooks stay in `data/carburanti/raw/` and `data/carburanti/sources/`, which git ignores.

## „Checklist de cumpărare SH”

The second-hand buying checklist lives at `/verificare-masina-sh/` and is linked from Ghiduri. The models, checks and sources are in `src/data/cumparare/catalog.mjs`; the sums (service due dates, the budget, the share link) are in `src/scripts/cumparare-core.mjs`, and the browser script is `src/scripts/cumparare-ui.ts`. Each reader's answers stay in their own browser; the share link carries the car, the answers and the amounts, never the notes. `docs/verificare-masina-sh.md` explains the rules and how the sources were checked.

To check the sums after a change:

```bash
node --test scripts/cumparare/check.test.mjs
```

## „Pregătire de drum lung”

The road-trip checklist lives at `/pregatire-drum-lung/` and is linked from the homepage and Ghiduri. Every check and country sheet is written into the page, so it reads as a guide without JavaScript; the browser script adds the car and route choices, the ticks, the summary and printing. Each reader's progress stays in their own browser.

The checks, the 9 country sheets and their sources are in `src/drum-lung/date.ts`, with the date they were last checked against the official pages in `reviewed`. Change that date when you re-check them. The saved state and the sums are in `src/drum-lung/stare.ts`, and the browser script is `src/scripts/drum-lung.ts`. To check them after a change:

```bash
node --test scripts/drum-lung/check.test.mjs
```
