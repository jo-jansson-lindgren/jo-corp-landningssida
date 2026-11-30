// Tar bort de gamla statistiktaggarna (Metricool och Cloudflare Web Analytics) ur HTML-filer.
// Statistiken laddas numera av assets/site.js, och bara efter att besökaren tryckt "Acceptera alla".
// Taggarna får därför inte finnas kvar direkt i HTML-filerna.
//
// Skriptet tar bara bort exakt de raderna och rör inget annat i filen.
// Det går att köra flera gånger: en fil som redan är rensad lämnas orörd.
// Inga beroenden behövs, bara Node.
//
// Så här körs det (från projektets rotmapp):
//   node verktyg/ta-bort-statistiktaggar.mjs boka.html vanliga-fragor.html
//   node verktyg/ta-bort-statistiktaggar.mjs --alla      (alla .html-filer i rotmappen)
//   node verktyg/ta-bort-statistiktaggar.mjs --kolla boka.html   (visar bara vad som skulle tas bort)

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROT = join(dirname(fileURLToPath(import.meta.url)), '..');

// Varje mönster matchar en hel rad, inklusive radbrytningen efter den.
const MONSTER = [
  { namn: 'Metricool-kommentar', re: /^[ \t]*<!--\s*Metricool besöksstatistik\s*-->[ \t]*\r?\n/gm },
  { namn: 'Metricool-skript', re: /^[ \t]*<script\b[^>]*>[^\n]*tracker\.metricool\.com[^\n]*?<\/script>[ \t]*\r?\n/gm },
  {
    namn: 'Cloudflare Web Analytics',
    re: /^[ \t]*(?:<!--\s*Cloudflare Web Analytics\s*-->)?[ \t]*<script\b[^>]*static\.cloudflareinsights\.com[^>]*>\s*<\/script>[ \t]*(?:<!--\s*End Cloudflare Web Analytics\s*-->)?[ \t]*\r?\n/gm,
  },
];

const args = process.argv.slice(2);
const baraKolla = args.includes('--kolla');
let filer = args.filter((a) => !a.startsWith('--'));
if (args.includes('--alla')) {
  filer = readdirSync(ROT).filter((f) => f.endsWith('.html')).map((f) => join(ROT, f));
}
if (!filer.length) {
  console.log('Ange vilka filer som ska rensas, till exempel:\n  node verktyg/ta-bort-statistiktaggar.mjs boka.html\neller --alla för alla .html-filer i rotmappen.');
  process.exit(1);
}

let fel = 0;
for (const fil of filer) {
  let text;
  try {
    text = readFileSync(fil, 'utf8');
  } catch (e) {
    console.log(`FEL  ${fil}: kunde inte läsas (${e.code || e.message})`);
    fel++;
    continue;
  }
  let ny = text;
  const borta = [];
  for (const { namn, re } of MONSTER) {
    const traffar = ny.match(re);
    if (traffar) {
      borta.push(`${namn} (${traffar.length})`);
      ny = ny.replace(re, '');
    }
  }
  // Kontroll: finns det något kvar som inte stod på en egen rad?
  const kvar = /tracker\.metricool\.com|static\.cloudflareinsights\.com/.test(ny);
  if (!borta.length) {
    console.log(`OK   ${fil}: inga taggar att ta bort${kvar ? ' (MEN adressen finns kvar på annat ställe, kolla för hand)' : ''}`);
  } else {
    if (!baraKolla) writeFileSync(fil, ny, 'utf8');
    console.log(`${baraKolla ? 'SKA ' : 'KLAR'} ${fil}: ${borta.join(', ')}${kvar ? ' (MEN något finns kvar, kolla för hand)' : ''}`);
  }
  if (kvar) fel++;
}
process.exit(fel ? 2 : 0);
