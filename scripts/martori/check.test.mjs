import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const catalog = JSON.parse(read('src/data/martori/symbols.json'));
const files = readdirSync(new URL('src/data/martori/', root)).filter(name => name !== 'symbols.json' && name.endsWith('.json'));
const vehicles = files.map(file => JSON.parse(read(`src/data/martori/${file}`)));
const validId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

test('vehicle records have distinct identities, documented scope and a dated primary source', () => {
  assert.equal(new Set(vehicles.map(vehicle => vehicle.id)).size, vehicles.length);
  for (const vehicle of vehicles) {
    assert.match(vehicle.id, validId);
    for (const key of ['brand', 'model', 'generation', 'scope', 'notCovered']) assert.ok(vehicle[key]?.trim(), `${vehicle.id}: missing ${key}`);
    assert.equal(typeof vehicle.verified, 'boolean');
    assert.ok(vehicle.source.documentId);
    if (vehicle.source.format === 'web') assert.deepEqual(vehicle.source.overviewPages, []);
    else assert.ok(vehicle.source.overviewPages.length && vehicle.source.overviewPages.every(page => Number.isInteger(page) && page > 0));
    assert.match(vehicle.source.url, /^https:\/\//);
    assert.match(vehicle.source.verifiedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Number.isInteger(vehicle.source.pdfPageOffset));
    assert.ok(vehicle.lights.length);
  }
});

test('all vehicle variations resolve to real assets and include actions, conditions and page citations', () => {
  for (const vehicle of vehicles) {
    assert.equal(new Set(vehicle.lights.map(light => light.id)).size, vehicle.lights.length);
    for (const light of vehicle.lights) {
      assert.match(light.id, validId);
      const symbol = catalog[light.symbol];
      assert.ok(symbol, `${vehicle.id}/${light.id}: missing shared symbol`);
      assert.ok(symbol.name && symbol.shape);
      assert.ok(existsSync(new URL(`src/content/articole/martori-bord-skoda/${symbol.asset}`, root)));
      assert.ok(['rosu', 'galben', 'verde', 'albastru', 'alb'].includes(light.color));
      assert.ok(light.meaning && light.action && light.detail);
      assert.ok(light.states.length && light.states.every(state => state.label && state.text));
      if (vehicle.source.format === 'web') assert.deepEqual(light.pages, []);
      else assert.ok(light.pages.length && light.pages.every(page => Number.isInteger(page) && page > 0));
    }
  }
});

test('the shared catalog contains no driving advice or implied cross-vehicle compatibility', () => {
  for (const symbol of Object.values(catalog)) assert.deepEqual(Object.keys(symbol).sort(), ['asset', 'name', 'shape']);
});

test('the Superb advice preserves stopping exceptions and explicitly unverified flashing-engine coverage', () => {
  const superb = vehicles.find(vehicle => vehicle.id === 'skoda-superb-3v-2018-11');
  const light = id => superb.lights.find(item => item.id === id);
  assert.match(light('anvelope').action, /Oprește/);
  assert.match(light('nivel-ulei').action, /oprește/);
  assert.match(light('nivel-ulei').states.map(state => state.text).join(' '), /nu continua/);
  assert.match(light('presiune-ulei').action, /nu continua.*ralanti/);
  assert.match(light('abs').action, /roșu.*nu continua/);
  assert.match(light('racire').action, /Nu deschide.*cald/);
  assert.match(light('motor').states[0].label, /neverificată/);
  assert.match(light('motor').states[0].text, /Nu extrapola/);
});

test('each car has its own page with its templates, anchors, sources and coverage', () => {
  for (const vehicle of vehicles.filter(vehicle => vehicle.verified)) {
    const html = read(`dist/martori-bord/${vehicle.id}/index.html`);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size, `${vehicle.id}: duplicate HTML IDs`);
    assert.ok(html.includes(`data-current="${vehicle.id}"`));
    for (const other of vehicles.filter(other => other.id !== vehicle.id)) {
      assert.ok(!html.includes(`data-vehicle="${other.id}"`), `${vehicle.id}: also renders ${other.id}`);
    }
    for (const light of vehicle.lights) {
      const anchor = `martor-${vehicle.id}-${light.id}`;
      assert.ok(ids.includes(anchor), `missing ${anchor}`);
      assert.ok(html.includes(`href="#${anchor}"`));
      assert.ok(html.includes(light.meaning));
      assert.ok(html.includes(light.action));
      const sourceLink = light.sourceUrl ?? (vehicle.source.format === "web" ? vehicle.source.url : `${vehicle.source.url}#page=${light.pages[0] + vehicle.source.pdfPageOffset}`);
      assert.ok(html.includes(sourceLink), `missing source ${vehicle.id}/${light.id}`);
    }
    for (const [, asset] of html.matchAll(/\b(?:src|href)="([^"#?]+\.(?:svg|js|css))(?:[?#][^"]*)?"/g)) {
      if (/^https?:/.test(asset)) continue;
      // Also works when built with BASE_PATH=/some-prefix.
      const relative = asset.slice(asset.indexOf('/_astro/') + 1);
      if (!relative.startsWith('_astro/')) continue;
      assert.ok(existsSync(new URL(`dist/${relative}`, root)), `broken built asset: ${asset}`);
    }
    assert.ok(html.includes('<noscript>'));
    assert.match(html, /Panou ilustrativ/);
    assert.match(html, /Mai întâi, oprește în siguranță/);
    assert.match(html, /<h1[^>]*>Martori de bord/);
    assert.ok(!html.includes('class="warning-list"'));
    assert.ok(!html.includes('data-entry='));
    assert.ok(!html.includes('data-more'));
    const footer = html.match(/<footer[^>]*class="finder-sources"[^>]*>[\s\S]*?<\/footer>/)?.[0];
    assert.ok(footer && footer.includes(`id="sources-${vehicle.id}"`) && footer.includes(vehicle.scope), `${vehicle.id}: coverage must be in the page footer`);
    assert.ok(footer.includes(vehicle.source.url));
  }
});

test('the hub links to every car, stays light, and forwards the old ?vehicul= links', () => {
  const html = read('dist/martori-bord/index.html');
  assert.ok(html.length < 100_000, `the hub is ${html.length} bytes`);
  assert.ok(!html.includes('data-vehicle='));
  for (const vehicle of vehicles.filter(vehicle => vehicle.verified)) {
    assert.ok(html.includes(`data-vehicle-link="${vehicle.id}"`), `hub: no link to ${vehicle.id}`);
  }
  assert.match(html, /<h1[^>]*>Martori de bord/);
  assert.match(html, /vehicul/);
});

test('new models retain their independently verified differences', () => {
  const octavia = vehicles.find(vehicle => vehicle.id === 'skoda-octavia-5e-2018-11');
  const fabia = vehicles.find(vehicle => vehicle.id === 'skoda-fabia-nj-2018-11');
  assert.equal(octavia.source.documentId, '5E0012714AQ');
  assert.equal(fabia.source.documentId, '6V0012714AK');
  assert.match(fabia.lights.find(light => light.id === 'rezerva').meaning, /7 litri/);
  assert.match(octavia.lights.find(light => light.id === 'rezerva').meaning, /6 litri/);
  assert.match(fabia.lights.find(light => light.id === 'frana').action, /nu continua/);
  assert.match(fabia.lights.find(light => light.id === 'nivel-ulei').states.map(state => state.text).join(' '), /216.*interzice continuarea/);
  assert.ok(!octavia.lights.some(light => light.id === 'auto-hold'));
  assert.ok(!fabia.lights.some(light => ['auto-hold', 'lane-assist', 'preincalzire', 'apa-motorina'].includes(light.id)));
  for (const car of [octavia, fabia]) {
    const parking = car.lights.find(light => light.id === 'parcare');
    assert.match(parking.meaning, /Frâna de mână/);
    assert.match(parking.states[0].label, /5 km\/h/);
  }
});

test('discovery and draft links respect production visibility', () => {
  const html = read('dist/martori-bord/index.html');
  const guide = read('src/content/articole/martori-bord-skoda/index.md');
  if (/^draft: true$/m.test(guide)) assert.ok(!html.includes('/ghiduri/martori-bord-skoda/'));
  assert.ok(read('dist/ghiduri/index.html').includes('/martori-bord/'));
  const sitemap = read('dist/sitemap-0.xml');
  assert.ok(sitemap.includes('/martori-bord/'));
  for (const vehicle of vehicles.filter(vehicle => vehicle.verified)) assert.ok(sitemap.includes(`/martori-bord/${vehicle.id}/`), `sitemap: no ${vehicle.id}`);
});


test('the multi-brand catalogue preserves model-specific instructions and source formats', () => {
  const brands = new Set(vehicles.map(vehicle => vehicle.brand));
  for (const brand of ['Audi', 'BMW', 'Mercedes-Benz', 'Dacia', 'Renault', 'Volkswagen', 'Ford', 'Opel', 'SEAT', 'Peugeot', 'Citroën', 'Toyota', 'Nissan', 'Honda', 'Hyundai', 'Kia', 'Mazda', 'Suzuki', 'Fiat', 'Volvo', 'Tesla', 'Škoda']) assert.ok(brands.has(brand), `missing brand ${brand}`);
  const find = (brand, id) => vehicles.find(vehicle => vehicle.brand === brand).lights.find(light => light.id === id);
  assert.match(find('Honda', 'incarcare').states[0].text, /să nu oprești motorul/);
  assert.match(find('Opel', 'incarcare').action, /oprește motorul/);
  assert.match(find('Audi', 'racire').action, /mesaj.*ralanti/);
  assert.match(find('Nissan', 'motor').action, /tractare.*70 km/);
  assert.match(find('Suzuki', 'racire-rece').states[0].text, /Clipire albastră/);
  assert.match(find('Volvo', 'presiune-ulei').states[0].text, /Unele variante/);
  for (const vehicle of vehicles) {
    if (vehicle.source.format === 'web') {
      for (const light of vehicle.lights) assert.match(light.sourceUrl ?? vehicle.source.url, /^https:\/\//);
    } else {
      assert.ok(!vehicle.source.pageNumbering || vehicle.source.pageNumbering === 'pdf');
    }
  }
});

test('the Dacia catalogues keep what their own manual says', () => {
  const car = id => vehicles.find(vehicle => vehicle.id === id);
  const light = (id, lightId) => car(id).lights.find(item => item.id === lightId);
  const dacia = ['dacia-logan-2-ro', 'dacia-logan-3-ro', 'dacia-sandero-3-ro', 'dacia-duster-2-ro', 'dacia-duster-3-ro'];
  for (const id of dacia) assert.ok(car(id)?.verified, `missing ${id}`);
  // Logan II has one multifunction light instead of STOP and the wrench, and one light for the handbrake and the brakes.
  assert.equal(light('dacia-logan-2-ro', 'stop').symbol, 'multifunctional-rosu');
  assert.equal(light('dacia-logan-2-ro', 'alerta').symbol, 'multifunctional-galben');
  assert.match(light('dacia-logan-2-ro', 'frana').meaning, /Frâna de mână/);
  for (const id of ['dacia-logan-3-ro', 'dacia-duster-2-ro', 'dacia-duster-3-ro']) {
    assert.equal(light(id, 'alerta').symbol, 'cheie-alerta');
    assert.match(light(id, 'stop').action, /nu îl mai porni/);
    assert.match(light(id, 'racire').action, /ralanti 1–2 minute/);
    assert.match(light(id, 'motor').action, /clipește, redu turația/);
  }
  assert.match(light('dacia-duster-3-ro', 'rezerva').action, /8 litri/);
  assert.match(light('dacia-duster-2-ro', 'esc').states.map(state => state.text).join(' '), /60 km\/h în 4WD Lock/);
  assert.match(light('dacia-logan-3-ro', 'anvelope').states[0].text, /„Pană”/);
  assert.match(light('dacia-logan-2-ro', 'incarcare').action, /^Dacă se aprinde în mers, oprește/);
  // Every Dacia catalogue cites its own document and nothing is shared by accident.
  assert.equal(new Set(dacia.map(id => car(id).source.url)).size, dacia.length);
  const page = read('dist/martori-bord/dacia-logan-3-ro/index.html');
  if (!/^draft: true$/m.test(read('src/content/articole/martori-bord-dacia/index.md'))) assert.ok(page.includes('/ghiduri/martori-bord-dacia/'));
  assert.ok(!page.includes('/ghiduri/martori-bord-skoda/'));
});
