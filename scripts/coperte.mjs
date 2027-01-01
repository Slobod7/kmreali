// Draws the article covers: flat illustrations in the site's colours and fonts, 1600×900.
// Each cover is an HTML page rendered by headless Chrome, then saved as WebP next to the article.
//   node scripts/coperte.mjs            all covers
//   node scripts/coperte.mjs masini-fiabile
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const articole = join(root, 'src/content/articole');
const fonts = pathToFileURL(join(root, 'src/assets/fonts')).href;
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const c = {
  hartie: '#f4f1ea',
  carbune: '#15171a',
  rosu: '#c8321e',
  nisip: '#e4dfd4',
  grafit: '#2e3137',
  gri: '#55595f',
  alb: '#ffffff',
  evidentiator: '#ffd60a',
};

// ---------- Pieces ----------

// Side views of a car in a 600×200 box, wheels on the ground at y = 186.
const caroserii = {
  liftback: {
    body: 'M24 168 L24 128 Q26 112 50 107 L150 98 Q208 56 262 44 Q300 38 368 40 Q418 44 462 90 L552 102 Q580 108 584 128 L584 162 Q584 170 576 170 L32 170 Q24 170 24 168 Z',
    geam: 'M176 98 Q220 64 266 55 Q300 50 346 51 L374 53 Q402 58 432 92 Z',
    stalp: 312,
    roti: [140, 474],
  },
  suv: {
    body: 'M34 168 L34 72 Q36 50 60 46 L104 40 Q138 6 186 4 L404 4 Q438 6 478 60 L550 72 Q578 78 582 100 L582 162 Q582 170 574 170 L42 170 Q34 170 34 168 Z',
    geam: 'M118 44 Q148 18 190 16 L398 16 Q424 18 454 62 Z',
    stalp: 300,
    roti: [138, 470],
  },
  hatch: {
    body: 'M52 168 L52 82 Q54 58 84 48 Q124 34 196 32 L326 32 Q366 36 410 80 L498 92 Q526 98 530 120 L530 162 Q530 170 522 170 L60 170 Q52 170 52 168 Z',
    geam: 'M86 74 Q108 48 192 43 L322 43 Q350 47 384 82 Z',
    stalp: 250,
    roti: [140, 432],
  },
  // Estate: the roof runs back to an almost upright tailgate. `cutie` is an optional roof box.
  break: {
    body: 'M22 166 L22 74 Q24 54 42 50 L80 44 Q160 36 268 34 L360 34 Q402 36 444 84 L548 98 Q578 104 582 124 L582 162 Q582 170 574 170 L30 170 Q22 170 22 166 Z',
    geam: 'M50 96 L54 66 Q56 58 70 57 L268 46 L354 46 Q384 50 418 90 Z',
    stalp: [124, 292],
    roti: [140, 474],
    cutie: 'M100 42 Q104 16 144 13 L304 11 Q336 13 344 35 Z',
  },
};

let nrMasina = 0;
/** One car standing on the ground line `sol`, its left end at `x`. Wheels touch the ground at y = 206 of 600. */
function masina({ tip, x, sol, w = 600, culoare = c.carbune, geam = c.grafit, jante = c.gri, cutie }) {
  const m = caroserii[tip];
  const id = `geam${nrMasina++}`;
  const k = w / 600;
  const roti = m.roti
    .map(
      (cx) => `
      <circle cx="${cx}" cy="168" r="38" fill="${c.carbune}"/>
      <circle cx="${cx}" cy="168" r="17" fill="${jante}"/>`,
    )
    .join('');
  return `<g transform="translate(${x} ${sol - 206 * k}) scale(${k})">
    <clipPath id="${id}"><path d="${m.geam}"/></clipPath>
    ${cutie && m.cutie ? `<path d="${m.cutie}" fill="${cutie}"/>` : ''}
    <path d="${m.body}" fill="${culoare}"/>
    <path d="${m.geam}" fill="${geam}"/>
    ${[m.stalp].flat().map((s) => `<rect x="${s - 7}" y="0" width="14" height="120" fill="${culoare}" clip-path="url(#${id})"/>`).join('')}
    ${roti}
  </g>`;
}

/** The km marker from the logo: red cap, white body, dark outline. */
function borna({ x, y, w, km, cap = 'KM' }) {
  const h = w * 1.25;
  const r = w / 2;
  return `<g transform="translate(${x} ${y})">
    <path d="M0 ${r} A${r} ${r} 0 0 1 ${w} ${r} L${w} ${h - 8} Q${w} ${h} ${w - 8} ${h} L8 ${h} Q0 ${h} 0 ${h - 8} Z" fill="${c.alb}"/>
    <path d="M0 ${r} A${r} ${r} 0 0 1 ${w} ${r} L${w} ${r * 1.05} L0 ${r * 1.05} Z" fill="${c.rosu}"/>
    <path d="M0 ${r} A${r} ${r} 0 0 1 ${w} ${r} L${w} ${h - 8} Q${w} ${h} ${w - 8} ${h} L8 ${h} Q0 ${h} 0 ${h - 8} Z" fill="none" stroke="${c.carbune}" stroke-width="${w * 0.045}"/>
    <text x="${w / 2}" y="${r * 0.86}" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="${w * 0.2}" letter-spacing="${w * 0.012}" fill="${c.alb}">${cap}</text>
    <text x="${w / 2}" y="${r * 1.05 + (h - r * 1.05) / 2 + w * 0.085}" text-anchor="middle" font-family="Barlow Condensed" font-weight="800" font-size="${w * 0.25}" fill="${c.carbune}">${km}</text>
  </g>`;
}

/** A pram standing on the ground line `sol`, its left end at `x`, `h` tall. */
function carucior({ x, sol, h }) {
  const k = h / 200;
  return `<g transform="translate(${x} ${sol - 200 * k}) scale(${k})">
    <path d="M60 176 L118 132 M150 176 L92 132" stroke="${c.carbune}" stroke-width="9" stroke-linecap="round"/>
    <path d="M168 72 L204 18 L222 30" fill="none" stroke="${c.carbune}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18 72 L174 72 Q174 132 122 136 L70 136 Q18 132 18 72 Z" fill="${c.grafit}"/>
    <path d="M18 72 A78 78 0 0 1 96 -6 L96 72 Z" fill="${c.carbune}"/>
    ${[60, 150].map((cx) => `<circle cx="${cx}" cy="176" r="24" fill="${c.carbune}"/><circle cx="${cx}" cy="176" r="9" fill="${c.gri}"/>`).join('')}
  </g>`;
}

function pagina(fond, svg) {
  const face = (family, weight, file) =>
    `@font-face{font-family:'${family}';font-weight:${weight};src:url('${fonts}/${file}') format('woff2');}`;
  return `<!doctype html><meta charset="utf-8"><style>
    ${face('Barlow Condensed', 700, 'barlow-condensed-latin-700-normal.woff2')}
    ${face('Barlow Condensed', 700, 'barlow-condensed-latin-ext-700-normal.woff2')}
    ${face('Barlow Condensed', 800, 'barlow-condensed-latin-800-normal.woff2')}
    ${face('Barlow Condensed', 800, 'barlow-condensed-latin-ext-800-normal.woff2')}
    html,body{margin:0;width:1600px;height:900px;overflow:hidden;background:${fond}}
    svg{display:block}
  </style><svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">${svg}</svg>`;
}

const text = (x, y, size, str, { culoare = c.carbune, weight = 800, anchor = 'start', spacing = 0 } = {}) =>
  `<text x="${x}" y="${y}" font-family="Barlow Condensed" font-weight="${weight}" font-size="${size}" fill="${culoare}" text-anchor="${anchor}" letter-spacing="${spacing}">${str}</text>`;

// ---------- Covers ----------

const coperte = {
  // Top: a row of ordinary cars, one picked out with the logo's check mark, and the budget on the highlighter.
  'masini-fiabile': {
    fisier: 'coperta-masini-fiabile.webp',
    html: () => {
      const fond = c.hartie;
      const sol = 660;
      return pagina(
        fond,
        `
        <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.nisip}"/>
        ${masina({ tip: 'hatch', x: -60, sol, w: 500, culoare: c.gri })}
        ${masina({ tip: 'liftback', x: 1150, sol, w: 520, culoare: c.gri })}
        ${masina({ tip: 'suv', x: 470, sol, w: 680, culoare: c.rosu })}
        <g transform="translate(810 160)">
          <circle r="92" fill="${c.alb}" stroke="${c.carbune}" stroke-width="10"/>
          <path d="M-40 2 L-12 30 L42 -28" fill="none" stroke="${c.carbune}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
        <rect x="440" y="708" width="720" height="140" fill="${c.evidentiator}"/>
        ${text(800, 818, 136, 'sub 30.000 €', { anchor: 'middle' })}
      `,
      );
    },
  },

  // Top: the same budget as „Mașini fiabile”, on a red estate packed for a family: roof box on top, pram by the boot.
  'masini-de-familie': {
    fisier: 'coperta-masini-de-familie.webp',
    html: () => {
      const sol = 690;
      return pagina(
        c.hartie,
        `
        <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.nisip}"/>
        ${carucior({ x: 236, sol, h: 236 })}
        ${masina({ tip: 'break', x: 520, sol, w: 860, culoare: c.rosu, cutie: c.carbune })}
        <rect x="440" y="110" width="720" height="140" fill="${c.evidentiator}"/>
        ${text(800, 220, 136, 'sub 30.000 €', { anchor: 'middle' })}
      `,
      );
    },
  },

  // Guide: the three trims side by side, the way you compare them.
  'skoda-superb-sportline-vs-laurin-klement-vs-style': {
    fisier: 'coperta-superb-echipari.webp',
    html: () => {
      const fond = c.carbune;
      const eticheta = (cx, nume, activ) => {
        const w = 390;
        return `<g transform="translate(${cx - w / 2} 300)">
          <rect width="${w}" height="300" rx="20" fill="${activ ? c.alb : 'none'}" stroke="${c.alb}" stroke-width="8"/>
          ${text(w / 2, 196, nume.length > 6 ? 96 : 150, nume, { anchor: 'middle', culoare: activ ? c.carbune : c.alb })}
        </g>`;
      };
      return pagina(
        fond,
        `
        ${eticheta(285, 'Style')}
        ${text(552, 476, 64, 'vs', { anchor: 'middle', culoare: c.rosu, weight: 700 })}
        ${eticheta(800, 'Sportline')}
        ${text(1048, 476, 64, 'vs', { anchor: 'middle', culoare: c.rosu, weight: 700 })}
        ${eticheta(1315, 'L&amp;K', true)}
        ${text(800, 200, 60, 'SKODA SUPERB 3 FACELIFT', { anchor: 'middle', culoare: c.gri, weight: 700, spacing: 6 })}
        <rect x="1120" y="640" width="390" height="18" fill="${c.evidentiator}"/>
      `,
      );
    },
  },

  // Review: the owner's own kilometres, from the marker at purchase to the one now.
  'skoda-superb-2020-pareri-proprietar': {
    fisier: 'coperta-superb-2020-proprietar.webp',
    html: () => {
      const fond = c.hartie;
      const sol = 700;
      return pagina(
        fond,
        `
        <rect x="0" y="${sol}" width="1600" height="200" fill="${c.carbune}"/>
        ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${40 + i * 200}" y="${sol + 92}" width="110" height="14" fill="${c.hartie}"/>`).join('')}
        ${borna({ x: 470, y: sol - 300, w: 240, km: '80.000' })}
        ${borna({ x: 1310, y: sol - 300, w: 240, km: '120.000' })}
        ${masina({ tip: 'liftback', x: 720, sol, w: 600, culoare: c.carbune })}
        <rect x="730" y="140" width="520" height="130" fill="${c.evidentiator}"/>
        ${text(990, 248, 124, '+40.000 km', { anchor: 'middle' })}
      `,
      );
    },
  },

  // Guide: the warning lights themselves, a few lit on a dark panel.
  'martori-bord-skoda': {
    fisier: 'coperta-martori-bord.webp',
    html: () => {
      const dir = join(articole, 'martori-bord-skoda');
      const aprinse = ['motor', 'presiune-ulei', 'abs', 'airbag', 'epc', 'lichid-racire', 'frana', 'presiune-anvelope'];
      const stinse = ['faza-lunga', 'esc', 'centura', 'service', 'filtru-particule', 'semnalizare', 'preincalzire', 'rezerva'];
      const ordine = [
        stinse[0], aprinse[0], stinse[1], aprinse[1], stinse[2], aprinse[2],
        aprinse[3], stinse[3], aprinse[4], stinse[4], aprinse[5], stinse[5],
      ];
      const cols = 6;
      const size = 210;
      const gap = 36;
      const x0 = (1600 - (cols * size + (cols - 1) * gap)) / 2;
      const y0 = (900 - (2 * size + gap)) / 2;
      const icoane = ordine
        .map((nume, i) => {
          const svg = readFileSync(join(dir, `martor-${nume}.svg`), 'utf8')
            .replace(/^<svg[^>]*>/, '')
            .replace(/<\/svg>\s*$/, '')
            .replace(/<rect width="200" height="200" rx="40" fill="#15171a"\/>/, '');
          const x = x0 + (i % cols) * (size + gap);
          const y = y0 + Math.floor(i / cols) * (size + gap);
          const lit = aprinse.includes(nume);
          return `<g transform="translate(${x} ${y})" opacity="${lit ? 1 : 0.16}">
            <rect width="${size}" height="${size}" rx="30" fill="${c.grafit}"/>
            <svg x="0" y="0" width="${size}" height="${size}" viewBox="0 0 200 200">${lit ? svg : svg.replace(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})/g, c.alb)}</svg>
          </g>`;
        })
        .join('');
      return pagina(c.carbune, icoane);
    },
  },

  // Review: the Superb on a snowy road at night, with the 4x4 badge on the highlighter.
  'skoda-superb-4x4': {
    fisier: 'coperta-superb-4x4.webp',
    html: () => {
      const sol = 690;
      // Fixed pseudo-random snowflakes, so the cover is the same on every run.
      let seed = 7;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      const fulgi = Array.from({ length: 90 }, () => {
        const x = Math.round(rnd() * 1600);
        const y = Math.round(rnd() * (sol - 20));
        const r = (2 + rnd() * 5).toFixed(1);
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.alb}" opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
      }).join('');
      return pagina(
        c.carbune,
        `
        ${fulgi}
        <path d="M0 ${sol} Q400 ${sol - 26} 800 ${sol - 10} T1600 ${sol - 18} L1600 900 L0 900 Z" fill="${c.hartie}"/>
        ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${20 + i * 240}" y="${sol + 96}" width="130" height="12" fill="${c.nisip}"/>`).join('')}
        ${masina({ tip: 'liftback', x: 380, sol, w: 840, culoare: c.rosu })}
        <rect x="610" y="120" width="380" height="170" fill="${c.evidentiator}"/>
        ${text(800, 258, 170, '4x4', { anchor: 'middle' })}
      `,
      );
    },
  },
};

// Guide: the law's three road conditions on the highlighter, next to a winter tyre with M+S and the snowflake on its sidewall.
coperte['anvelope-de-iarna'] = {
  fisier: 'coperta-anvelope-de-iarna.webp',
  html: () => {
    const cx = 1150;
    const cy = 450;
    // Tread grooves: paper-coloured notches cut into the tyre's edge.
    const caneluri = Array.from({ length: 44 }, (_, i) =>
      `<rect x="${cx - 13}" y="${cy - 440}" width="26" height="66" rx="5" fill="${c.hartie}" transform="rotate(${(i * 360) / 44} ${cx} ${cy})"/>`,
    ).join('');
    const prezoane = Array.from({ length: 5 }, (_, i) => {
      const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      return `<circle cx="${(cx + 52 * Math.cos(a)).toFixed(1)}" cy="${(cy + 52 * Math.sin(a)).toFixed(1)}" r="11" fill="${c.carbune}"/>`;
    }).join('');
    const spite = Array.from({ length: 5 }, (_, i) =>
      `<path d="M${cx - 26} ${cy - 76} L${cx - 40} ${cy - 196} Q${cx} ${cy - 206} ${cx + 40} ${cy - 196} L${cx + 26} ${cy - 76} Z" fill="${c.grafit}" transform="rotate(${36 + i * 72} ${cx} ${cy})"/>`,
    ).join('');
    // The 3PMSF symbol: three-peak mountain with a snowflake, 200 wide.
    const alpin = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${c.alb}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
        <path d="M10 210 L62 104 L92 146 L132 60 L176 150 L192 130 L190 210 Z"/>
        <g transform="translate(104 172)">
          <path d="M0 -30 L0 30 M-26 -15 L26 15 M-26 15 L26 -15"/>
          <path d="M-8 -22 L0 -14 L8 -22 M-8 22 L0 14 L8 22 M-23 -4 L-13 -8 L-15 -19 M23 4 L13 8 L15 19 M-23 4 L-13 8 L-15 19 M23 -4 L13 -8 L15 -19" stroke-width="6"/>
        </g>
      </g>`;
    const cuvinte = ['zăpadă', 'gheață', 'polei'];
    return pagina(
      c.hartie,
      `
      <circle cx="${cx}" cy="${cy}" r="410" fill="${c.carbune}"/>
      ${caneluri}
      <circle cx="${cx}" cy="${cy}" r="330" fill="${c.grafit}"/>
      <circle cx="${cx}" cy="${cy}" r="318" fill="${c.carbune}"/>
      <circle cx="${cx}" cy="${cy}" r="212" fill="${c.gri}"/>
      ${spite}
      <circle cx="${cx}" cy="${cy}" r="86" fill="${c.gri}"/>
      ${prezoane}
      <path id="flanc" d="M${cx - 266} ${cy} A266 266 0 0 1 ${cx + 266} ${cy}" fill="none"/>
      <text font-family="Barlow Condensed" font-weight="800" font-size="76" fill="${c.alb}" letter-spacing="4">
        <textPath href="#flanc" startOffset="50%" text-anchor="middle">M+S</textPath>
      </text>
      ${alpin(cx - 217 - 50, cy + 152 - 55, 0.5)}
      ${cuvinte.map((w, i) => `<rect x="90" y="${190 + i * 190}" width="560" height="150" fill="${c.evidentiator}"/>${text(120, 310 + i * 190, 150, w)}`).join('')}
    `,
    );
  },
};

// Guide: a car on the motorway under an M1 sign, with the three short vignettes as tags; the 10-day one on the highlighter.
coperte['vinieta-ungaria'] = {
  fisier: 'coperta-vinieta-ungaria.webp',
  html: () => {
    const sol = 700;
    const etichete = [
      { x: 80, w: 250, str: '1 zi' },
      { x: 360, w: 400, str: '10 zile', activ: true },
      { x: 790, w: 350, str: '1 lună' },
    ];
    return pagina(
      c.hartie,
      `
      <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.carbune}"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${40 + i * 200}" y="${sol + 92}" width="110" height="14" fill="${c.hartie}"/>`).join('')}
      <rect x="1318" y="300" width="24" height="${sol - 300}" fill="${c.gri}"/>
      <rect x="1180" y="110" width="300" height="220" rx="22" fill="${c.grafit}"/>
      <rect x="1196" y="126" width="268" height="188" rx="14" fill="none" stroke="${c.alb}" stroke-width="8"/>
      ${text(1330, 278, 170, 'M1', { anchor: 'middle', culoare: c.alb })}
      ${etichete
        .map(({ x, w, str, activ }) => `<rect x="${x}" y="120" width="${w}" height="150" fill="${activ ? c.evidentiator : c.nisip}"/>${text(x + w / 2, 240, 128, str, { anchor: 'middle', culoare: activ ? c.carbune : c.gri })}`)
        .join('')}
      ${masina({ tip: 'liftback', x: 160, sol, w: 820, culoare: c.rosu })}
    `,
    );
  },
};

// Guide: warning lights sorted into three columns by colour, each under a bar of its colour.
// Guide: the Hungary cover's motorway under the Alps, with all four Austrian vignettes as tags; the 10-day one on the highlighter.
coperte['vinieta-austria'] = {
  fisier: 'coperta-vinieta-austria.webp',
  html: () => {
    const sol = 700;
    const etichete = [
      { x: 60, w: 210, str: '1 zi' },
      { x: 290, w: 320, str: '10 zile', activ: true },
      { x: 630, w: 290, str: '2 luni' },
      { x: 940, w: 220, str: '1 an' },
    ];
    // Two ridges: the far one in sand, the near one in graphite with snow caps.
    const departe = `M0 ${sol} L0 470 L150 380 L260 440 L420 300 L560 420 L700 340 L860 450 L1010 330 L1180 430 L1340 350 L1600 460 L1600 ${sol} Z`;
    const aproape = `M0 ${sol} L0 560 L180 450 L330 540 L520 400 L690 530 L880 470 L1060 560 L1250 440 L1440 540 L1600 500 L1600 ${sol} Z`;
    const zapada = [
      [520, 400, 46],
      [180, 450, 34],
      [1250, 440, 40],
    ]
      .map(([x, y, w]) => `<path d="M${x} ${y} L${x + w} ${y + w * 0.75} L${x + w * 0.4} ${y + w * 0.6} L${x} ${y + w * 0.85} L${x - w * 0.4} ${y + w * 0.6} L${x - w} ${y + w * 0.75} Z" fill="${c.alb}"/>`)
      .join('');
    return pagina(
      c.hartie,
      `
      <path d="${departe}" fill="${c.nisip}"/>
      <path d="${aproape}" fill="${c.gri}"/>
      ${zapada}
      <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.carbune}"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${40 + i * 200}" y="${sol + 92}" width="110" height="14" fill="${c.hartie}"/>`).join('')}
      <rect x="1348" y="300" width="24" height="${sol - 300}" fill="${c.carbune}"/>
      <rect x="1210" y="110" width="300" height="220" rx="22" fill="${c.grafit}"/>
      <rect x="1226" y="126" width="268" height="188" rx="14" fill="none" stroke="${c.alb}" stroke-width="8"/>
      ${text(1360, 278, 170, 'A1', { anchor: 'middle', culoare: c.alb })}
      ${etichete
        .map(({ x, w, str, activ }) => `<rect x="${x}" y="110" width="${w}" height="130" fill="${activ ? c.evidentiator : c.nisip}"/>${text(x + w / 2, 210, 104, str, { anchor: 'middle', culoare: activ ? c.carbune : c.gri })}`)
        .join('')}
      ${masina({ tip: 'break', x: 140, sol, w: 840, culoare: c.rosu })}
    `,
    );
  },
};

// Guide: the same road by the Black Sea, the sun rising over the water, an E87 sign and four Bulgarian vignettes; the weekend one on the highlighter.
coperte['vinieta-bulgaria'] = {
  fisier: 'coperta-vinieta-bulgaria.webp',
  html: () => {
    const sol = 700;
    const orizont = 520;
    const etichete = [
      { x: 60, w: 190, str: '1 zi' },
      { x: 270, w: 390, str: 'weekend', activ: true },
      { x: 680, w: 270, str: '7 zile' },
      { x: 970, w: 200, str: '1 an' },
    ];
    // Short wave strokes on the water, in fixed places so the cover is the same on every run.
    const valuri = [
      [90, 548], [330, 566], [610, 552], [880, 572], [1170, 556], [1430, 570],
      [210, 600], [500, 612], [760, 596], [1040, 608], [1300, 598],
    ]
      .map(([x, y]) => `<path d="M${x} ${y} q30 -14 60 0 t60 0" fill="none" stroke="${c.hartie}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`)
      .join('');
    return pagina(
      c.hartie,
      `
      <circle cx="1060" cy="${orizont}" r="120" fill="${c.rosu}"/>
      <rect x="0" y="${orizont}" width="1600" height="120" fill="${c.gri}"/>
      ${valuri}
      <rect x="0" y="${orizont + 120}" width="1600" height="${sol - orizont - 120}" fill="${c.nisip}"/>
      <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.carbune}"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${40 + i * 200}" y="${sol + 92}" width="110" height="14" fill="${c.hartie}"/>`).join('')}
      <rect x="1348" y="300" width="24" height="${sol - 300}" fill="${c.carbune}"/>
      <rect x="1210" y="110" width="300" height="220" rx="22" fill="${c.grafit}"/>
      <rect x="1226" y="126" width="268" height="188" rx="14" fill="none" stroke="${c.alb}" stroke-width="8"/>
      ${text(1360, 278, 150, 'E87', { anchor: 'middle', culoare: c.alb })}
      ${etichete
        .map(({ x, w, str, activ }) => `<rect x="${x}" y="110" width="${w}" height="130" fill="${activ ? c.evidentiator : c.nisip}"/>${text(x + w / 2, 210, 104, str, { anchor: 'middle', culoare: activ ? c.carbune : c.gri })}`)
        .join('')}
      ${masina({ tip: 'suv', x: 130, sol, w: 780, culoare: c.rosu })}
    `,
    );
  },
};

// Guide: Bratislava castle on its hill above the Danube, a D2 sign and the four Slovak vignettes; the 10-day one on the highlighter.
coperte['vinieta-slovacia'] = {
  fisier: 'coperta-vinieta-slovacia.webp',
  html: () => {
    const sol = 700;
    const mal = 560;
    const apa = 80;
    // Four tags in a slightly smaller type than the other vignette covers, so „30 de zile” fits before the sign.
    const etichete = [
      { x: 40, w: 180, str: '1 zi' },
      { x: 236, w: 300, str: '10 zile', activ: true },
      { x: 552, w: 430, str: '30 de zile' },
      { x: 998, w: 190, str: '1 an' },
    ];
    // The castle seen from the side: a block under a red roof, a taller tower at each end, a row of windows.
    const cx = 860;
    const cw = 320;
    const cy = 380;
    const turn = 56;
    const castel = `
      <path d="M${cx + 20} ${cy} L${cx + 60} ${cy - 50} L${cx + cw - 60} ${cy - 50} L${cx + cw - 20} ${cy} Z" fill="${c.rosu}"/>
      <rect x="${cx}" y="${cy}" width="${cw}" height="120" fill="${c.grafit}"/>
      <rect x="${cx - 12}" y="${cy - 70}" width="${turn}" height="190" fill="${c.grafit}"/>
      <rect x="${cx + cw - turn + 12}" y="${cy - 70}" width="${turn}" height="190" fill="${c.grafit}"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${cx + 68 + i * 42}" y="${cy + 34}" width="16" height="34" fill="${c.hartie}"/>`).join('')}
    `;
    const deal = `M520 ${mal} Q680 ${mal - 20} 790 510 Q860 480 1020 478 Q1200 480 1290 520 Q1420 ${mal - 4} 1600 ${mal - 10} L1600 ${mal} Z`;
    const valuri = [[120, 590], [420, 608], [760, 592], [1080, 610], [1420, 596]]
      .map(([x, y]) => `<path d="M${x} ${y} q30 -14 60 0 t60 0" fill="none" stroke="${c.hartie}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`)
      .join('');
    return pagina(
      c.hartie,
      `
      ${castel}
      <path d="${deal}" fill="${c.nisip}"/>
      <rect x="0" y="${mal}" width="1600" height="${apa}" fill="${c.gri}"/>
      ${valuri}
      <rect x="0" y="${mal + apa}" width="1600" height="${sol - mal - apa}" fill="${c.nisip}"/>
      <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.carbune}"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${40 + i * 200}" y="${sol + 92}" width="110" height="14" fill="${c.hartie}"/>`).join('')}
      <rect x="1348" y="300" width="24" height="${sol - 300}" fill="${c.carbune}"/>
      <rect x="1210" y="110" width="300" height="220" rx="22" fill="${c.grafit}"/>
      <rect x="1226" y="126" width="268" height="188" rx="14" fill="none" stroke="${c.alb}" stroke-width="8"/>
      ${text(1360, 278, 170, 'D2', { anchor: 'middle', culoare: c.alb })}
      ${etichete
        .map(({ x, w, str, activ }) => `<rect x="${x}" y="110" width="${w}" height="130" fill="${activ ? c.evidentiator : c.nisip}"/>${text(x + w / 2, 207, 94, str, { anchor: 'middle', culoare: activ ? c.carbune : c.gri })}`)
        .join('')}
      ${masina({ tip: 'hatch', x: 110, sol, w: 760, culoare: c.rosu })}
    `,
    );
  },
};

// The road, sign and tags shared by the two newest vignette covers; `fundal` is the country's own scenery behind them.
function copertaVinieta({ fundal, semn, semnMarime = 170, etichete, marime, tip, latime }) {
  const sol = 700;
  return pagina(
    c.hartie,
    `
    ${fundal}
    <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.carbune}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${40 + i * 200}" y="${sol + 92}" width="110" height="14" fill="${c.hartie}"/>`).join('')}
    <rect x="1348" y="300" width="24" height="${sol - 300}" fill="${c.carbune}"/>
    <rect x="1210" y="110" width="300" height="220" rx="22" fill="${c.grafit}"/>
    <rect x="1226" y="126" width="268" height="188" rx="14" fill="none" stroke="${c.alb}" stroke-width="8"/>
    ${text(1360, 278, semnMarime, semn, { anchor: 'middle', culoare: c.alb })}
    ${etichete
      .map(({ x, w, str, activ }) => `<rect x="${x}" y="110" width="${w}" height="130" fill="${activ ? c.evidentiator : c.nisip}"/>${text(x + w / 2, 175 + marime * 0.34, marime, str, { anchor: 'middle', culoare: activ ? c.carbune : c.gri })}`)
      .join('')}
    ${masina({ tip, x: 110, sol, w: latime, culoare: c.rosu })}
  `,
  );
}

// Guide: rolling hills planted with vines, an MD sign and the three short Moldovan vignettes; the 7-day one on the highlighter.
coperte['vinieta-moldova'] = {
  fisier: 'coperta-vinieta-moldova.webp',
  html: () => {
    // Vine rows: lines fanning down the near hill, clipped to its shape, with round bushes along them.
    const deal = 'M0 700 L0 560 Q260 420 620 500 Q980 590 1240 470 Q1430 390 1600 440 L1600 700 Z';
    const randuri = Array.from({ length: 23 }, (_, i) => {
      const sus = 330 + i * 44;
      const jos = -520 + i * 120;
      return `<path d="M${sus} 380 L${jos} 720" stroke="${c.grafit}" stroke-width="13" stroke-linecap="round" stroke-dasharray="1 25"/>`;
    }).join('');
    return copertaVinieta({
      fundal: `
        <path d="M0 700 L0 440 Q300 330 640 420 Q900 480 1120 380 Q1380 290 1600 370 L1600 700 Z" fill="${c.nisip}"/>
        <clipPath id="deal"><path d="${deal}"/></clipPath>
        <path d="${deal}" fill="${c.gri}"/>
        <g clip-path="url(#deal)">${randuri}</g>`,
      semn: 'MD',
      etichete: [
        { x: 60, w: 300, str: '7 zile', activ: true },
        { x: 380, w: 340, str: '15 zile' },
        { x: 740, w: 430, str: '30 de zile' },
      ],
      marime: 100,
      tip: 'break',
      latime: 800,
    });
  },
};

// Guide: Charles Bridge over the Vltava with its tower, a D1 sign and the four Czech vignettes of 2027; the 10-day one on the highlighter.
coperte['vinieta-cehia'] = {
  fisier: 'coperta-vinieta-cehia.webp',
  html: () => {
    const apa = 590;
    const punte = 470;
    const arce = Array.from({ length: 9 }, (_, i) => {
      const x = -60 + i * 190;
      return `<path d="M${x} ${apa + 6} L${x} 560 A75 62 0 0 1 ${x + 150} 560 L${x + 150} ${apa + 6} Z" fill="${c.hartie}"/>`;
    }).join('');
    const statui = [60, 250, 440, 630, 820, 1200, 1390, 1580]
      .map((x) => `<rect x="${x - 9}" y="${punte - 44}" width="18" height="46" rx="7" fill="${c.grafit}"/>`)
      .join('');
    // The bridge tower: a block with a gate, a steep roof and four corner turrets.
    const tx = 960;
    const turn = `
      <path d="M${tx + 6} 330 L${tx + 46} 262 L${tx + 104} 262 L${tx + 144} 330 Z" fill="${c.rosu}"/>
      ${[0, 122].map((d) => `<path d="M${tx - 8 + d} 330 L${tx + 14 + d} 268 L${tx + 36 + d} 330 Z" fill="${c.grafit}"/>`).join('')}
      <rect x="${tx}" y="328" width="150" height="262" fill="${c.grafit}"/>
      <path d="M${tx + 45} ${punte + 4} L${tx + 45} 420 Q${tx + 75} 376 ${tx + 105} 420 L${tx + 105} ${punte + 4} Z" fill="${c.hartie}"/>`;
    const valuri = [[120, 622], [420, 640], [760, 624], [1080, 642], [1440, 628]]
      .map(([x, y]) => `<path d="M${x} ${y} q30 -14 60 0 t60 0" fill="none" stroke="${c.hartie}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>`)
      .join('');
    return copertaVinieta({
      fundal: `
        ${statui}
        <rect x="0" y="${punte}" width="1600" height="${apa - punte}" fill="${c.nisip}"/>
        ${arce}
        ${turn}
        <rect x="0" y="${apa}" width="1600" height="72" fill="${c.gri}"/>
        ${valuri}
        <rect x="0" y="${apa + 72}" width="1600" height="${700 - apa - 72}" fill="${c.nisip}"/>`,
      semn: 'D1',
      etichete: [
        { x: 40, w: 330, str: '24 de ore' },
        { x: 384, w: 250, str: '10 zile', activ: true },
        { x: 648, w: 360, str: '30 de zile' },
        { x: 1022, w: 164, str: '1 an' },
      ],
      marime: 80,
      tip: 'liftback',
      latime: 760,
    });
  },
};

coperte['semnificatie-martori-bord'] = {
  fisier: 'coperta-semnificatie-martori-bord.webp',
  html: () => {
    const dir = join(articole, 'martori-bord-skoda');
    const coloane = [
      { bara: '#ff3b30', martori: ['presiune-ulei', 'frana', 'alternator', 'lichid-racire'] },
      { bara: '#ffb000', martori: ['motor', 'abs', 'presiune-anvelope', 'esc'] },
      { bara: '#34c759', martori: ['semnalizare', 'faza-lunga', 'racire-albastru', 'pilot-automat'] },
    ];
    const size = 170;
    const gap = 24;
    const latime = 2 * size + gap;
    const intre = 90;
    const x0 = (1600 - (3 * latime + 2 * intre)) / 2;
    const y0 = (900 - (24 + 40 + 2 * size + gap)) / 2;
    const icoana = (nume) =>
      readFileSync(join(dir, `martor-${nume}.svg`), 'utf8')
        .replace(/^<svg[^>]*>/, '')
        .replace(/<\/svg>\s*$/, '')
        .replace(/<rect width="200" height="200" rx="40" fill="#15171a"\/>/, '');
    const continut = coloane
      .map(({ bara, martori }, k) => {
        const x = x0 + k * (latime + intre);
        return `<rect x="${x}" y="${y0}" width="${latime}" height="24" rx="12" fill="${bara}"/>
          ${martori
            .map((nume, i) => {
              const xi = x + (i % 2) * (size + gap);
              const yi = y0 + 64 + Math.floor(i / 2) * (size + gap);
              return `<g transform="translate(${xi} ${yi})"><rect width="${size}" height="${size}" rx="28" fill="${c.grafit}"/>
                <svg x="0" y="0" width="${size}" height="${size}" viewBox="0 0 200 200">${icoana(nume)}</svg></g>`;
            })
            .join('')}`;
      })
      .join('');
    return pagina(c.carbune, continut);
  },
};

// Guide: Dacia's two companion lights, STOP and the orange wrench, each above the lights it usually comes with.
coperte['martori-bord-dacia'] = {
  fisier: 'coperta-martori-bord-dacia.webp',
  html: () => {
    const dir = join(articole, 'martori-bord-skoda');
    const icoana = (nume) =>
      readFileSync(join(dir, `martor-${nume}.svg`), 'utf8')
        .replace(/^<svg[^>]*>/, '')
        .replace(/<\/svg>\s*$/, '')
        .replace(/<rect width="200" height="200" rx="40" fill="#15171a"\/>/, '');
    const coloane = [
      { cap: 'stop', martori: ['presiune-ulei', 'frana', 'alternator'] },
      { cap: 'cheie-alerta', martori: ['motor', 'abs', 'esc'] },
    ];
    const size = 190;
    const gap = 28;
    const latime = 3 * size + 2 * gap;
    const intre = 120;
    const cap = 230;
    const x0 = (1600 - (2 * latime + intre)) / 2;
    const y0 = (900 - (cap + gap + size)) / 2;
    const continut = coloane
      .map(({ cap: nume, martori }, k) => {
        const x = x0 + k * (latime + intre);
        return `<rect x="${x}" y="${y0}" width="${latime}" height="${cap}" rx="32" fill="${c.grafit}"/>
          <svg x="${x + (latime - cap) / 2}" y="${y0}" width="${cap}" height="${cap}" viewBox="0 0 200 200">${icoana(nume)}</svg>
          ${martori
            .map((m, i) => `<g transform="translate(${x + i * (size + gap)} ${y0 + cap + gap})"><rect width="${size}" height="${size}" rx="28" fill="${c.grafit}"/>
                <svg x="0" y="0" width="${size}" height="${size}" viewBox="0 0 200 200">${icoana(m)}</svg></g>`)
            .join('')}`;
      })
      .join('');
    return pagina(c.carbune, continut);
  },
};

// Guide: the same road at home, a red DN1 sign and the four yearly prices by Euro class; Euro 6 on the highlighter.
coperte['rovinieta'] = {
  fisier: 'coperta-rovinieta.webp',
  html: () => {
    const sol = 700;
    const etichete = [
      { x: 60, pret: '241', norma: 'electric' },
      { x: 330, pret: '269', norma: 'Euro 6–7', activ: true },
      { x: 600, pret: '309', norma: 'Euro 4–5' },
      { x: 870, pret: '350', norma: 'Euro 0–3' },
    ];
    const w = 250;
    return pagina(
      c.hartie,
      `
      <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.carbune}"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${40 + i * 200}" y="${sol + 92}" width="110" height="14" fill="${c.hartie}"/>`).join('')}
      <rect x="1348" y="300" width="24" height="${sol - 300}" fill="${c.gri}"/>
      <rect x="1200" y="110" width="320" height="200" rx="18" fill="${c.rosu}"/>
      <rect x="1214" y="124" width="292" height="172" rx="12" fill="none" stroke="${c.alb}" stroke-width="8"/>
      ${text(1360, 262, 150, 'DN1', { anchor: 'middle', culoare: c.alb })}
      ${etichete
        .map(
          ({ x, pret, norma, activ }) => `<rect x="${x}" y="100" width="${w}" height="190" fill="${activ ? c.evidentiator : c.nisip}"/>
          ${text(x + w / 2, 210, 120, pret, { anchor: 'middle', culoare: activ ? c.carbune : c.gri })}
          ${text(x + w / 2, 268, 48, norma, { anchor: 'middle', weight: 700, culoare: activ ? c.carbune : c.gri })}`,
        )
        .join('')}
      ${text(60, 360, 56, 'lei pe un an', { weight: 700, culoare: c.gri })}
      ${masina({ tip: 'hatch', x: 200, sol, w: 760, culoare: c.rosu })}
    `,
    );
  },
};

// Guide: RCA as three price steps, from half price at B8 (highlighter) to 180% at M8, over a red hatchback.
coperte['pret-rca'] = {
  fisier: 'coperta-pret-rca.webp',
  html: () => {
    const sol = 760;
    const trepte = [
      { x: 860, h: 170, procent: '50%', clasa: 'B8', fond: c.evidentiator, culoare: c.carbune },
      { x: 1090, h: 340, procent: '100%', clasa: 'B0', fond: c.nisip, culoare: c.carbune },
      { x: 1320, h: 612, procent: '180%', clasa: 'M8', fond: c.carbune, culoare: c.alb },
    ];
    return pagina(
      c.hartie,
      `
      <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.grafit}"/>
      ${text(70, 300, 270, 'RCA', { culoare: c.carbune })}
      ${text(76, 380, 62, 'cât plătești, pe clase', { weight: 700, culoare: c.gri })}
      ${trepte
        .map(
          ({ x, h, procent, clasa, fond, culoare }) => `<rect x="${x}" y="${sol - h}" width="210" height="${h}" fill="${fond}"/>
          ${text(x + 105, sol - h + 88, 88, procent, { anchor: 'middle', culoare })}
          ${text(x + 105, sol - h + 144, 50, clasa, { anchor: 'middle', weight: 700, culoare })}`,
        )
        .join('')}
      ${masina({ tip: 'hatch', x: 60, sol, w: 740, culoare: c.rosu })}
    `,
    );
  },
};

// Guide: a red SUV up on a two-post lift, next to its 6–7-year defect rate and the average for that age.
coperte['dacia-tuv'] = {
  fisier: 'coperta-dacia-tuv.webp',
  html: () => {
    const sol = 790;
    const bare = [
      { x: 1060, h: 560, procent: '24,9%', nume: 'Duster', fond: c.evidentiator },
      { x: 1320, h: 297, procent: '13,2%', nume: 'media', fond: c.nisip },
    ];
    return pagina(
      c.hartie,
      `
      <rect x="0" y="${sol}" width="1600" height="${900 - sol}" fill="${c.grafit}"/>
      <rect x="70" y="150" width="56" height="${sol - 150}" fill="${c.gri}"/>
      <rect x="884" y="150" width="56" height="${sol - 150}" fill="${c.gri}"/>
      ${masina({ tip: 'suv', x: 150, sol: 560, w: 710, culoare: c.rosu })}
      <rect x="110" y="512" width="300" height="26" fill="${c.carbune}"/>
      <rect x="600" y="512" width="300" height="26" fill="${c.carbune}"/>
      ${bare
        .map(
          ({ x, h, procent, nume, fond }) => `<rect x="${x}" y="${sol - h}" width="230" height="${h}" fill="${fond}"/>
          ${text(x + 115, sol - h + 96, 92, procent, { anchor: 'middle' })}
          ${text(x + 115, sol - h + 156, 54, nume, { anchor: 'middle', weight: 700 })}`,
        )
        .join('')}
      ${text(1060, 160, 60, 'TÜV, la 6–7 ani', { weight: 700, culoare: c.gri })}
    `,
    );
  },
};

// ---------- Render ----------

const tmp = mkdtempSync(join(tmpdir(), 'coperte-'));
const alese = process.argv.slice(2);
for (const [slug, { fisier, html }] of Object.entries(coperte)) {
  if (alese.length && !alese.includes(slug)) continue;
  const page = join(tmp, `${slug}.html`);
  const png = join(tmp, `${slug}.png`);
  writeFileSync(page, html());
  execFileSync(chrome, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--virtual-time-budget=2000',
    '--window-size=1600,900', `--screenshot=${png}`, pathToFileURL(page).href,
  ], { stdio: 'ignore' });
  const out = join(articole, slug, fisier);
  await sharp(png).resize(1600, 900, { fit: 'cover', position: 'top' }).webp({ quality: 90 }).toFile(out);
  console.log(out.replace(root + '/', ''));
}
