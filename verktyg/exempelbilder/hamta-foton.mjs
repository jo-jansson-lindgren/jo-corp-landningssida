// Hämtar originalfotona från Unsplash (Unsplash License) till verktyg/exempelbilder/foton/.
// Mappen foton/ finns inte i git, den skapas av det här skriptet.
// Kör från repots rot:  node verktyg/exempelbilder/hamta-foton.mjs
// Listan över foton, fotografer och länkar finns i foton.json och i assets/exempel/KALLOR.md.
// Skriptet går via Unsplash egen nedladdningslänk (unsplash.com/photos/<id>/download), som Unsplash vill.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HAR = dirname(fileURLToPath(import.meta.url));
const MAPP = join(HAR, 'foton');
mkdirSync(MAPP, { recursive: true });
const foton = JSON.parse(readFileSync(join(HAR, 'foton.json'), 'utf8'));

for (const f of foton) {
  const mal = join(MAPP, f.fil);
  if (existsSync(mal) && !process.argv.includes('--om')) { console.log('finns redan', f.fil); continue; }
  // Steg 1: Unsplash nedladdningslänk svarar med en omdirigering till själva bilden.
  const svar = await fetch(`https://unsplash.com/photos/${f.id}/download?force=true`, { redirect: 'manual' });
  const plats = svar.headers.get('location') || '';
  const bas = plats.split('?')[0] || f.bild;
  if (!bas.startsWith('https://images.unsplash.com/')) throw new Error(`${f.id}: oväntad länk ${plats}`);
  // Steg 2: hämta en version som är 2400 px bred. Det räcker för 1080 px breda inlägg med beskärning.
  const bild = await fetch(`${bas}?w=2400&q=85&fm=jpg`);
  if (!bild.ok) throw new Error(`${f.id}: ${bild.status}`);
  writeFileSync(mal, Buffer.from(await bild.arrayBuffer()));
  console.log('hämtad', f.fil);
}
