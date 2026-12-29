// Byter sidhuvudet (<header class="nav">…</header>) och sidfoten (<footer>…</footer>) i HTML-filer
// mot versionerna nedan, och markerar sidan man är på i menyn (aria-current="page").
// Kör från repots rot:  node verktyg/byt-sidhuvud-sidfot.mjs              (alla .html-filer i roten)
//                  eller: node verktyg/byt-sidhuvud-sidfot.mjs boka.html vanliga-fragor.html
// Går att köra flera gånger: en fil som redan har nya versionen blir likadan igen.
// Sidor som hämtar sina filer med absoluta sökvägar (som 404.html, href="/assets/...") får absoluta länkar.
// Inga beroenden, bara Node.
// OBS (dec 2026): sidfoten nedan saknar telefon och adress som sidorna har idag. Uppdatera den innan du kör skriptet.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { basename, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Menyn: [fil, text]. Samma ordning på dator och i mobilmenyn.
const MENY = [
  ['tjanster.html', 'Tjänster'],
  ['paket.html', 'Paket och pris'],
  ['exempel.html', 'Exempel'],
  ['om-oss.html', 'Om oss'],
  ['kontakt.html', 'Kontakt'],
];

const SIDOR = [
  ['tjanster.html', 'Tjänster'],
  ['paket.html', 'Paket och pris'],
  ['plattformar.html', 'Plattformar'],
  ['exempel.html', 'Exempel'],
  ['om-oss.html', 'Om oss'],
  ['kontakt.html', 'Kontakt'],
  ['boka.html', 'Boka möte'],
];

const LAS_MER = [
  ['vanliga-fragor.html', 'Vanliga frågor'],
  ['sociala-medier-kalmar.html', 'Sociala medier i Kalmar'],
  ['google-profil-kalmar.html', 'Google-profil i Kalmar'],
];

function bygg(sida, absolut) {
  // Sidlänkar utan .html (samma som canonical), så att klick inte går via en omdirigering.
  const u = (fil) => {
    if (fil === 'index.html') return '/';
    const ren = fil.endsWith('.html') ? fil.slice(0, -5) : fil;
    return absolut ? '/' + ren : ren;
  };
  const nu = (fil) => (fil === sida ? ' aria-current="page"' : '');
  const lista = (rader) => rader.map(([fil, text]) => `          <li><a href="${u(fil)}"${nu(fil)}>${text}</a></li>`).join('\n');

  const header = `<header class="nav" data-nav>
  <div class="nav-bar">
    <a class="brand" href="${u('index.html')}"><img src="${u('assets/logo-nav.png')}" alt="" width="33" height="33" />JO Marketing Solutions</a>
    <div class="nav-right">
      <nav class="nav-links" id="nav-links" aria-label="Huvudmeny">
        <ul>
${MENY.map(([fil, text]) => `          <li><a href="${u(fil)}"${nu(fil)}>${text}</a></li>`).join('\n')}
        </ul>
      </nav>
      <a class="nav-cta" href="${u('boka.html')}"${nu('boka.html')}>Boka möte</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links"><span class="nav-toggle-bars" aria-hidden="true"></span><span class="visually-hidden">Meny</span></button>
    </div>
  </div>
</header>`;

  const footer = `<footer>
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <a class="brand" href="${u('index.html')}"><img src="${u('assets/logo-nav.png')}" alt="" width="22" height="22" />JO Marketing Solutions</a>
        <p class="footer-tagline">Digital strategi, varumärke och analys för lokala och växande företag.</p>
        <p class="footer-turbinable">Vi har byggt Turbinable, en AI-tjänst för sociala medier. Få tre gratis inläggstexter till ditt företag på <a href="https://turbinable.com/sv" target="_blank" rel="noopener">turbinable.com</a></p>
      </div>
      <div class="footer-col">
        <h3>Sidor</h3>
        <ul class="footer-links">
${lista(SIDOR)}
        </ul>
      </div>
      <div class="footer-col">
        <h3>Läs mer</h3>
        <ul class="footer-links">
${lista(LAS_MER)}
        </ul>
      </div>
      <div class="footer-col">
        <h3>Kontakt</h3>
        <ul class="footer-links">
          <li><a href="mailto:otto@jomarketingsolutions.se">otto@jomarketingsolutions.se</a></li>
          <li><a href="https://www.instagram.com/jomarketingsolutions/" target="_blank" rel="me noopener">Instagram</a></li>
          <li><a href="https://www.facebook.com/people/JO-Marketing-Solutions/61595153663352/" target="_blank" rel="me noopener">Facebook</a></li>
          <li><a href="https://www.tiktok.com/@jo.marketing.solutions" target="_blank" rel="me noopener">TikTok</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">© <span id="year"></span> JO Marketing Solutions · Jansson &amp; Lindgren Marketing AB · Org.nr 559612-8248</div>
    <div class="footer-legal">
      <a href="${u('integritetspolicy.html')}"${nu('integritetspolicy.html')}>Integritetspolicy</a>
      <a href="${u('anvandarvillkor.html')}"${nu('anvandarvillkor.html')}>Användarvillkor</a>
      <a href="${u('cookies.html')}"${nu('cookies.html')}>Cookies</a>
      <a href="${u('cookies.html')}" data-andra-samtycke>Ändra val för statistik</a>
    </div>
    <p class="footer-mark" aria-hidden="true">JO Marketing Solutions</p>
  </div>
</footer>`;

  return { header, footer };
}

const HEADER = /<header class="nav"[^>]*>[\s\S]*?<\/header>/;
const FOOTER = /<footer[^>]*>[\s\S]*?<\/footer>/;

const args = process.argv.slice(2);
const filer = args.length
  ? args.map((f) => resolve(process.cwd(), f))
  : readdirSync(ROT).filter((f) => f.endsWith('.html')).map((f) => join(ROT, f));

let fel = 0;
for (const fil of filer) {
  let html;
  try { html = readFileSync(fil, 'utf8'); } catch { console.error(`Hittar inte ${fil}`); fel++; continue; }
  const sida = basename(fil);
  const absolut = /(href|src)="\/assets\//.test(html);
  const { header, footer } = bygg(sida, absolut);
  let ut = html;
  const saknas = [];
  if (HEADER.test(ut)) ut = ut.replace(HEADER, () => header); else saknas.push('sidhuvud (<header class="nav">)');
  if (FOOTER.test(ut)) ut = ut.replace(FOOTER, () => footer); else saknas.push('sidfot (<footer>)');
  if (saknas.length) { console.error(`${sida}: saknar ${saknas.join(' och ')}, den delen är inte bytt`); fel++; }
  if (ut !== html) { writeFileSync(fil, ut); console.log(`${sida}: bytt${absolut ? ' (absoluta länkar)' : ''}`); }
  else console.log(`${sida}: redan aktuell`);
}
process.exitCode = fel ? 1 : 0;
