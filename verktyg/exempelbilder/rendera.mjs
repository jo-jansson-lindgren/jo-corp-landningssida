// Gör om inläggsbilderna för de påhittade exempelföretagen.
// Varje inlägg är en liten HTML-fil i mallar/. Skriptet öppnar den i Chromium (Playwright)
// och sparar en JPG i assets/exempel/ med samma namn (1080 px bred), plus en liten version <namn>-540.jpg.
//
// Kör från repots rot:
//   node verktyg/exempelbilder/hamta-foton.mjs     (en gång, hämtar fotona från Unsplash)
//   node verktyg/exempelbilder/rendera.mjs         (alla mallar)
//   node verktyg/exempelbilder/rendera.mjs solros-2-tips   (bara en)
//
// Playwright måste gå att hitta. Antingen installerat i repot (npm i -D playwright),
// eller peka på en mapp som har det: PLAYWRIGHT_DIR=/sökväg/till/node_modules/..
// Egen Chromium: CHROMIUM_PATH=/sökväg/till/chrome-headless-shell

import { createRequire } from 'node:module';
import { readdirSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HAR = dirname(fileURLToPath(import.meta.url));
const ROT = resolve(HAR, '..', '..');
const MALLAR = join(HAR, 'mallar');
const UT = join(ROT, 'assets', 'exempel');
mkdirSync(UT, { recursive: true });

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(resolve(process.env.PLAYWRIGHT_DIR), 'x.js') : import.meta.url);
const { chromium } = require('playwright');

const MAX_BYTES = 250 * 1024;
const valda = process.argv.slice(2);
const filer = readdirSync(MALLAR)
  .filter((f) => f.endsWith('.html'))
  .filter((f) => !valda.length || valda.includes(f.replace(/\.html$/, '')))
  .sort();

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
for (const fil of filer) {
  const html = readFileSync(join(MALLAR, fil), 'utf8');
  const m = html.match(/<meta name="storlek" content="(\d+)x(\d+)"/);
  if (!m) throw new Error(`${fil}: saknar <meta name="storlek" content="BxH">`);
  const [w, h] = [Number(m[1]), Number(m[2])];
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(join(MALLAR, fil)).href, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // Varna om någon text går utanför sin ruta.
  const utanfor = await page.evaluate(() => [...document.querySelectorAll('[data-kolla], h1, h2, p, li')]
    .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
    .filter((el) => getComputedStyle(el).overflow !== 'visible')
    .map((el) => el.textContent.trim().slice(0, 40)));
  const namn = fil.replace(/\.html$/, '.jpg');
  let q = 86;
  let storlek = Infinity;
  while (q >= 60) {
    await page.screenshot({ path: join(UT, namn), type: 'jpeg', quality: q, clip: { x: 0, y: 0, width: w, height: h } });
    storlek = statSync(join(UT, namn)).size;
    if (storlek <= MAX_BYTES) break;
    q -= 4;
  }
  console.log(`${namn}  ${w}x${h}  kvalitet ${q}  ${Math.round(storlek / 1024)} kB${utanfor.length ? '  VARNING text utanför: ' + utanfor.join(' | ') : ''}`);
  await page.close();
  // Liten version (halva bredden) som sajten visar i flödet. Den stora används på skärmar med hög upplösning.
  const liten = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 0.5 });
  await liten.goto(pathToFileURL(join(MALLAR, fil)).href, { waitUntil: 'load' });
  await liten.evaluate(() => document.fonts.ready);
  const litenNamn = fil.replace(/\.html$/, '-540.jpg');
  await liten.screenshot({ path: join(UT, litenNamn), type: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: w, height: h } });
  console.log(`${litenNamn}  ${w / 2}x${h / 2}  ${Math.round(statSync(join(UT, litenNamn)).size / 1024)} kB`);
  await liten.close();
}
await browser.close();
