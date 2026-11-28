// IndexNow: tells Bing and the other search engines that take part (Yandex, Seznam, Naver, Yep) which pages a deploy
// changed, so they fetch them again soon instead of waiting for their next crawl. Google doesn't take part. Bing's
// index also feeds DuckDuckGo, Yahoo, Ecosia and Copilot.
//
// The deploy workflow (.github/workflows/deploy.yml) runs it in two steps:
//
//   node scripts/indexnow.mjs changed dist   Before the deploy, while the live site still has the previous version.
//                                            Prints, as a JSON list, the sitemap pages that are new or look different
//                                            from the live ones, plus the pages that left the sitemap (so the
//                                            engines drop them). The reason for each goes to stderr.
//   node scripts/indexnow.mjs submit         After the deploy. Sends the list in $INDEXNOW_URLS.
//
// The key is public/<key>.txt, published at kmreali.ro/<key>.txt so the engines can check that the list comes from
// the site. It isn't a secret. While the live site doesn't serve that file (the first deploy with IndexNow, or after a
// new key), `changed` lists every page in the sitemap, so each one is sent once.

import { readFileSync, readdirSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { site } from '../src/site.ts';

const endpoint = 'https://api.indexnow.org/indexnow';
const publicDir = new URL('../public/', import.meta.url);

// What IndexNow's error codes mean, from https://www.indexnow.org/documentation.
const errors = {
  400: 'the request is malformed',
  403: 'the key is not valid: the key file is missing from the site or holds something else',
  422: 'a URL is not on the host, or the key does not match the key file',
  429: 'too many requests, which IndexNow treats as possible spam',
};

function indexNowKey() {
  const files = readdirSync(publicDir).filter((name) => /^[0-9a-f]{32}\.txt$/.test(name));
  if (files.length !== 1) {
    throw new Error(`public/ should hold one IndexNow key file (32 hex characters + .txt), found ${files.length}`);
  }
  const key = files[0].slice(0, -'.txt'.length);
  if (readFileSync(new URL(files[0], publicDir), 'utf8').trim() !== key) {
    throw new Error(`public/${files[0]} must contain its own name, without .txt`);
  }
  return key;
}

function locs(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => match[1].replaceAll('&amp;', '&'));
}

/** A live page's text, or null when it isn't there. Skips GitHub Pages' cache, which keeps pages for 10 minutes. */
async function fetchLive(url) {
  const fresh = new URL(url);
  fresh.searchParams.set('indexnow', Date.now().toString(36));
  const response = await fetch(fresh);
  return response.ok ? response.text() : null;
}

/** Every page in the live sitemap, or none if it can't be read. */
async function liveSitemap(origin) {
  try {
    const sitemaps = locs((await fetchLive(`${origin}/sitemap-index.xml`)) ?? '');
    const pages = await Promise.all(sitemaps.map(async (sitemap) => locs((await fetchLive(sitemap)) ?? '')));
    return pages.flat();
  } catch (error) {
    console.error(`Couldn't read the live sitemap, so no page counts as removed (${error.message}).`);
    return [];
  }
}

/** Runs `task` on every item, a few at a time. */
async function eachLimited(items, limit, task) {
  const queue = [...items];
  await Promise.all(Array.from({ length: limit }, async () => {
    while (queue.length > 0) await task(queue.shift());
  }));
}

async function changed(distPath = 'dist') {
  const dist = pathToFileURL(resolve(distPath) + sep);
  // The sitemap's URLs are absolute; on kmreali.ro the base path is "/", so a URL's path is its place in dist/.
  const distFile = (url) => {
    const { pathname } = new URL(url);
    return new URL(`.${decodeURIComponent(pathname)}${pathname.endsWith('/') ? 'index.html' : ''}`, dist);
  };

  const sitemaps = locs(readFileSync(new URL('sitemap-index.xml', dist), 'utf8'));
  const { origin, hostname } = new URL(sitemaps[0]);
  if (hostname !== site.domain) {
    console.error(`This build is for ${origin}, not ${site.domain}: nothing to send.`);
    return [];
  }

  const pages = sitemaps.flatMap((sitemap) => locs(readFileSync(distFile(sitemap), 'utf8')));
  const key = indexNowKey();
  const [livePages, liveKey] = await Promise.all([
    liveSitemap(origin),
    fetchLive(`${origin}/${key}.txt`).catch(() => null),
  ]);

  const reasons = new Map();
  await eachLimited(pages, 8, async (page) => {
    try {
      const live = await fetchLive(page);
      if (live === null) reasons.set(page, 'new');
      else if (live !== readFileSync(distFile(page), 'utf8')) reasons.set(page, 'changed');
    } catch (error) {
      reasons.set(page, `couldn't fetch the live page (${error.message})`);
    }
  });
  const inSitemap = new Set(pages);
  for (const page of livePages) if (!inSitemap.has(page)) reasons.set(page, 'left the sitemap');

  for (const [page, reason] of reasons) console.error(`${reason}: ${page}`);
  console.error(`${reasons.size} of ${pages.length} sitemap pages are new, changed or removed.`);

  if (liveKey?.trim() !== key) {
    console.error(`${origin}/${key}.txt isn't live yet, so every page in the sitemap goes out once.`);
    return [...new Set([...pages, ...reasons.keys()])];
  }
  // In sitemap order, removed pages last.
  return [...pages.filter((page) => reasons.has(page)), ...[...reasons.keys()].filter((page) => !inSitemap.has(page))];
}

async function submit(list) {
  if (!list) throw new Error('No list of pages: the IndexNow step of the build job failed, see its log.');
  const urls = JSON.parse(list);
  if (urls.length === 0) {
    console.log('No page changed in this deploy: nothing to send.');
    return;
  }

  const key = indexNowKey();
  const { origin, hostname } = new URL(urls[0]);
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: hostname, key, keyLocation: `${origin}/${key}.txt`, urlList: urls }),
  });
  const body = (await response.text()).trim();
  if (!response.ok) {
    const meaning = errors[response.status] ? `: ${errors[response.status]}` : '';
    throw new Error(`IndexNow answered ${response.status}${meaning}.${body ? `\n${body}` : ''}`);
  }
  // 200: received. 202: received, the key is still being checked, which is normal the first time.
  console.log(`IndexNow answered ${response.status} for ${urls.length} page(s):\n${urls.join('\n')}`);
}

const [command, argument] = process.argv.slice(2);
if (command === 'changed') console.log(JSON.stringify(await changed(argument)));
else if (command === 'submit') await submit(process.env.INDEXNOW_URLS);
else {
  console.error('Usage: node scripts/indexnow.mjs changed [dist] | submit (with the list in $INDEXNOW_URLS)');
  process.exit(2);
}
