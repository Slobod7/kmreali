# KM Reali: project history

How kmreali.ro went from a WordPress blog with one review to a static site with 11 guides, reviews and lists, four interactive tools and a weekly data feed. It covers 29 October to 3 December 2026 and is put together from the git history, the 17 pull requests on Slobod7/kmreali and the research notes in `docs/`.

## At a glance

| Date | Milestone |
| --- | --- |
| before 29 Oct 2026 | WordPress site at Hostico; Search Console records its first impression on 27 October |
| 29 Oct | Static Astro site replaces WordPress; Skoda Superb 2020 review moves over; DNS records for serving kmreali.ro from GitHub Pages through Cloudflare |
| 30 Oct | Articles move under their section (`/recenzii/<slug>/`); Superb trim guide published |
| 2 Nov | Cloudflare Web Analytics on; author named on Despre; article layout fixed for phones |
| 10 Nov | „Mașini fiabile 2026” published; Search Console script; new look (yellow highlighter, illustrated covers, homepage FAQ) |
| 13 Nov | „Skoda Superb 4x4” review |
| 14 Nov | „100 de lei prin Europa” fuel-price pages with a weekly GitHub Actions refresh; „Martori de bord” finder; first pull request |
| 15 Nov | Second-hand buying checklist and road-trip checklist |
| 18 Nov | „Mașini de familie” published |
| 23 Nov | „Anvelope de iarnă 2026” |
| 26 Nov | „Martori bord Skoda” |
| 27–28 Nov | Keyword research with Ahrefs; Hungary and Austria vignette guides; warning-light colour guide; IndexNow; Search Console fixes |
| 29 Nov | Dacia warning-light guide and four Dacia cars in the finder |
| 3 Dec | Family-cars list fixes merged (PR 17); Bulgaria vignette guide written, not yet committed |

## Before the repository

kmreali.ro ran on WordPress, hosted at Hostico. The Skoda Superb 2020 owner review, the article that came over to the new site, was published there. The Google Search Console verification record in [`dns/kmreali.ro.zone`](../dns/kmreali.ro.zone) is the one kept from Hostico. Search Console's first impression for the site dates from 27 October 2026.

## 29–30 October: off WordPress

The first commit (`9318c63`) replaced the WordPress theme with a static [Astro](https://astro.build) site that kept the colours, the Barlow fonts and the logo: section pages (Recenzii, Ghiduri, Topuri), Despre and Contact, SEO tags, a sitemap, RSS and a GitHub Pages deploy workflow. The Superb review came over the same afternoon with its photos and the real fuel consumption in the car box.

The rest of that first day:

- **Domain:** the records to point kmreali.ro at GitHub Pages through Cloudflare, with every record "DNS only" so GitHub issues the certificate. No mail is sent from the domain, so SPF and DMARC reject anything claiming to be from it.
- **Homepage:** the hero stopped being one owner's car. It became the headline and the logo's km marker carrying the three promises: consum real, probleme reale, costuri reale.
- **Superb review:** the DSG oil change with the ZF kit, the angle drive oil, the Haldex booking and the new Textar and Brembo brakes went in, with costs in MDL and euro.
- **Structured data:** FAQPage built from each article's „Întrebări frecvente” section, Review plus Product and Car built from the car details and the „Pe scurt” list, and a BreadcrumbList on every article. The markdown stays the only place these are written.
- **Article page:** FAQ answers that open on click, a sticky Cuprins that marks the section being read, a back-to-top arrow.
- **House style:** bold lead-ins end with a colon, not a period.

On 30 October articles moved under their section, so the review became `/recenzii/skoda-superb-2020-pareri-proprietar/`, and the Superb Sportline vs L&K vs Style trim guide was drafted and published the same day.

## 2–3 November: trust and measurement

- **Who writes what:** the homepage and site description claimed every article came from people driving the cars. They now say the reviews are one owner's, while the guides and lists are built on public data and owner reports. Despre names the author and explains the method, and every byline links there.
- **Phones:** the article text comes before the sidebar, the contents fold into one line, wide tables scroll on their own and the nav links are 44 px tall.
- **Analytics:** Cloudflare Web Analytics went live on 2 November, in production builds on the live domain only.
- **Article metadata:** cover credits under the cover, a visible "updated" date, a separate `seoTitle`, and sitemap `lastmod` read from the frontmatter.
- **Widgets:** `src/widgets-plugin.ts` builds a budget search and a sources table from an article's `date.json`. This was groundwork for „Mașini fiabile”, then still a draft.

## 10 November: the first list and a new look

„Mașini fiabile 2026 – noi și second hand, sub 30.000 €” was published with new-car prices rechecked on the official sites that morning. The budget search shows six cars and a button for the rest.

The same day:

- **Search Console from the terminal:** [`scripts/gsc.mjs`](../scripts/gsc.mjs) reads queries, pages, sitemaps and index status with a read-only service account whose key lives outside the repository.
- **Outside links** open in a new tab, without `nofollow`, because they are the sources the articles cite.
- **Homepage:** a budget card was added and removed within hours, because it repeated the search in „Mașini fiabile”. Seven frequently asked questions took its place, written in [`src/content/acasa/intrebari-frecvente.md`](../src/content/acasa/intrebari-frecvente.md) and marked up as FAQPage.
- **Visual identity:** a signal-yellow highlighter became the second accent next to the brand red, marking what you can act on and the real figures. Photo covers were replaced by flat illustrations drawn by [`scripts/coperte.mjs`](../scripts/coperte.mjs), which has drawn every cover since.
- **Draft:** „Martori bord Skoda”, with symbols from Wikimedia Commons and a few drawn for it.

A performance branch from that day (`claude/stoic-bell-6a48ae`) inlined the CSS, cut the font files per page from 10–12 to 5–6 and sized the cover for phones. It was never merged into `main`.

## 13–15 November: tools

After the Superb 4x4 review on 13 November, the site grew four interactive tools in two days. All four began as ChatGPT drafts or prototypes in a second clone of the repository. Each was rebuilt in the site's own templates and checked against its sources before it was committed, and the commit messages list what was corrected.

- **„100 de lei prin Europa”** (`/preturi-carburanti-europa/`, 14 November): how far 100 lei of fuel takes you in each EU country, with a calculator, a map, a ranking, one page per country, a methodology page and an embeddable chart. Prices come from the European Commission's Weekly Oil Bulletin, converted at ECB rates. A GitHub Actions workflow refreshes them every Thursday, with a retry on Friday morning, and keeps every edition so dated links keep their numbers. The refresh workflow was the first pull request (PR 1). The bot's first refresh landed on 19 November.
- **„Martori de bord”** (`/martori-bord/`, 14 November): find a warning light by shape or colour, with instructions for 24 cars across 22 brands (290 entries), each tied to the manual page it cites. The fact check corrected the Fiat 500 and Dacia brake lights, Audi oil pressure, Toyota tyre pressure and the Škoda coolant states. Ford's 9 entries stayed unchecked because the manual couldn't be downloaded.
- **„Checklist de cumpărare SH”** (`/verificare-masina-sh/`, 15 November): prepares a used-car viewing for Autovit's 10 most viewed models plus the Superb 4x4 DSG. Answers stay in the reader's browser, and the share link never carries the notes. The research is in [`docs/verificare-masina-sh.md`](verificare-masina-sh.md).
- **„Pregătire de drum lung”** (`/pregatire-drum-lung/`, 15 November): a road-trip checklist with rule sheets for 9 countries, checked against Your Europe and oesterreich.gv.at. It reads as a plain guide without JavaScript and warns when Austria is on the route less than 18 days before departure.

## 16–20 November: pull requests and the family list

Until 15 November the work went straight to `main`. From 16 November (PR 2) every change went through a pull request from a `claude/…` branch. Only the bot's weekly fuel-price commits still go straight to `main`.

- **What Car? years (16 November):** „Mașini fiabile” had called every What Car? score 2026, but most class pages still held the 2025 edition. Every score now names its survey year, and where a 2026 figure existed it replaced the 2025 one.
- **„Mașini de familie 2026” (18 November):** estates, family SUVs and 7-seaters under 30.000 €, with boot sizes, the same reliability sources and Euro NCAP. Its rule is softer than in „Mașini fiabile”: a model stays unless a source ranks it at the bottom. The budget search learned body-type and 7-seat filters for it. The list went live without the author's notes on the Superb as a family car, which can be added later.
- **Cross-links (20 November):** „Mașini fiabile” and the Superb review now point to the family list.

## 23–26 November: seasonal guides

- **„Anvelope de iarnă 2026” (23 November):** Romania has no fixed date, only road conditions. The guide covers the fine since July 2026, M+S against the 3PMSF snowflake, tread depth, chains, and the rules in seven countries. The law text was checked against OUG 195/2002 as consolidated on 6 November.
- **„Martori bord Skoda” (26 November):** published from the 10 November draft after a check against the Romanian Superb III manual and the finder's own catalogue.

## 27–28 November: keyword research, and the busiest day

The research in [`docs/cercetare-cuvinte-cheie-2026-11.md`](cercetare-cuvinte-cheie-2026-11.md) started from a ChatGPT content-strategy report and checked it against Search Console and 178 keywords in Ahrefs. It kept the report's figures and dropped its priorities. What it found:

- Search Console showed 8 clicks and 526 impressions in November.
- „vinieta bulgaria” (12.000 a month), „vinieta ungaria” (7.100), „martori bord” (6.200) and „vinieta austria” (3.500) had real demand.
- Most owner topics, such as the Superb's boot and service costs, had almost none.
- The vignette searches peak in December and in summer.

It set the order for what came next. Six pull requests merged on 28 November:

- **„Vinietă Ungaria 2027”** (PR 9): prices, which vignette to buy, county vignettes for the Nădlac and Borș routes, and how to tell D1 from D2 on the registration certificate.
- **„Martorii de bord – ce înseamnă fiecare culoare”** (PR 10): the colour rules from UN Regulation No. 121, all 40 symbols on one picture drawn by the new [`scripts/plansa-martori.mjs`](../scripts/plansa-martori.mjs), and where the manuals disagree.
- **Keyword research** (PR 11).
- **„Vinietă Austria 2027”** (PR 12): the 18-day wait for annual and 2-month vignettes bought online, and the end of the sticker on 1 December 2026. It was written before the Dacia guide because Austria's searches peak in December.
- **IndexNow** (PR 13): Bing had none of the site's pages. Each deploy now compares the new build with the live site and tells Bing, Yandex, Seznam, Naver and Yep which pages changed. The first deploy sent all 47 sitemap pages.
- **Sitemap dates** (PR 14): the 29 fuel pages, the homepage and the section pages got a `lastmod`.

Late that night, PR 15 fixed what Search Console showed. On 28 November the site had 10 clicks and 553 impressions since 27 October, and only 9 of 47 sitemap pages were indexed.

- **Old Superb address:** Astro's redirect page carried `noindex`, so Google dropped the old address and its position-7 ranking. It is now a page of its own with a canonical and an instant refresh.
- **Warning-light finder:** all 24 cars sat on one 1.5 MB page ranking 60–97. Each car now has its own page (`/martori-bord/<car>/`) under a 17 KB hub, and old `?vehicul=` links are forwarded.
- **Links:** the Superb review now links to the fuel pages and the winter-tyre guide.

## 29 November – 3 December: Dacia and the family list

- **„Martori bord Dacia”** (PR 16, 29 November): Dacia warning-light searches add up to about 2.000 a month, and „martori logan” was landing on a finder with no Logan. The new guide cites the official Romanian manuals, and the finder gained Logan II, Logan III, Duster II and Duster III, for 28 manuals in all. A test checks each Dacia catalogue against its manual.
- **Family-list fixes** (PR 17, 3 December): a broken link to the list in the Dacia guide was fixed, and the site's best-ranking pages (the trim guide and the 4x4 review) now link to it. Kia's Sportage promo was extended to 15 December, and a new `seoTitle` targets the searches the page was missing.
- **„Vinietă Bulgaria 2027”** is written in the working tree of `claude/vinieta-bulgaria`, dated 29 November, with its research in [`docs/vinieta-bulgaria.md`](vinieta-bulgaria.md). It covers the 30% price rise of 1 August 2026, the Danube bridge tolls and the fines. It is not committed or live yet, although the keyword research already lists it as published.

## Published so far

| Live since | Page | Address |
| --- | --- | --- |
| 29 Oct | Skoda Superb 2020 – păreri de proprietar | `/recenzii/skoda-superb-2020-pareri-proprietar/` |
| 30 Oct | Superb Sportline vs L&K vs Style | `/ghiduri/skoda-superb-sportline-vs-laurin-klement-vs-style/` |
| 10 Nov | Mașini fiabile 2026 | `/topuri/masini-fiabile/` |
| 13 Nov | Skoda Superb 4x4 – merită tracțiunea integrală? | `/recenzii/skoda-superb-4x4/` |
| 14 Nov | 100 de lei prin Europa (fuel prices, tool) | `/preturi-carburanti-europa/` |
| 14 Nov | Martori de bord (warning-light finder, tool) | `/martori-bord/` |
| 15 Nov | Checklist de cumpărare SH (tool) | `/verificare-masina-sh/` |
| 15 Nov | Pregătire de drum lung (tool) | `/pregatire-drum-lung/` |
| 18 Nov | Mașini de familie 2026 | `/topuri/masini-de-familie/` |
| 23 Nov | Anvelope de iarnă 2026 | `/ghiduri/anvelope-de-iarna/` |
| 26 Nov | Martori bord Skoda | `/ghiduri/martori-bord-skoda/` |
| 28 Nov | Vinietă Ungaria 2027 | `/ghiduri/vinieta-ungaria/` |
| 28 Nov | Martorii de bord – ce înseamnă fiecare culoare | `/ghiduri/semnificatie-martori-bord/` |
| 28 Nov | Vinietă Austria 2027 | `/ghiduri/vinieta-austria/` |
| 29 Nov | Martori bord Dacia | `/ghiduri/martori-bord-dacia/` |

## How the work gets done

- **Authors:** Bogdan writes and owns the site. Claude Code makes the commits (all 57 so far carry a Claude co-author line) and opens the pull requests, which are merged on GitHub under the Slobod7 account. ChatGPT works in a second clone and on hosted prototypes. Its work comes into this clone one feature at a time, after a fact check.
- **Publishing:** a push to `main` builds the site and publishes it to GitHub Pages, then tells the IndexNow engines what changed. Articles stay hidden while their frontmatter says `draft: true`.
- **Research before writing:** each guide has a research file in `docs/` with its sources, the date each was read and what isn't verified. Each article's frontmatter says what to recheck and when.
- **Data that changes:** the fuel prices refresh themselves weekly. Car prices, promos and vignette prices are rechecked by hand on the dates their frontmatter gives.

## Open threads on 3 December

- **Bulgaria guide:** commit and publish it. Recheck its prices in January 2027, then again in April–May before the summer peak.
- **Kia Sportage promo:** in „Mașini de familie”, valid until 15 December 2026.
- **Search Console tasks** (read-only account, so these are Bogdan's): submit `sitemap-index.xml` and request indexing for the new guides, listed in section 8 of the keyword research.
- **Bing Webmaster Tools:** not connected yet. On 28 November Bing had 0 pages from the site.
- **Next articles** (keyword research, section 7): Slovenia and Czech vignettes, Rabla 2027 when it is announced in spring, more brands in the warning-light finder (BMW, Audi, VW Passat, Sandero II, Duster I), then owner material such as the Superb's boot measurements.
- **Finder:** Ford's 9 entries are still unchecked against a manual.
- **Performance:** the unmerged branch `claude/stoic-bell-6a48ae`, with inlined CSS, lighter fonts and right-sized covers.
- **Ahrefs:** run the keyword list again in February–March 2027.
