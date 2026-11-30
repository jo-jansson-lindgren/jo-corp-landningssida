# Bygger guider/vad-kostar-hjalp-med-sociala-medier-for-smaforetag.html.
# Sidhuvud och sidfot hämtas från vanliga-fragor.html, så att de alltid är samma som på resten av sidan.
# Frågorna skrivs en gång här och hamnar både i synlig text och i FAQ-märkningen, så att de alltid är lika.
import json, re, html
SLUG='vad-kostar-hjalp-med-sociala-medier-for-smaforetag'
URL='https://jomarketingsolutions.se/guider/'+SLUG
FRAS='Vad kostar hjälp med sociala medier för småföretag?'
DESC='Hjälp med sociala medier kostar från 900 kr till över 10 000 kr i månaden. Här är vad som ingår, vad som tillkommer och vad du själv behöver göra.'
KORT='Hjälp med sociala medier för småföretag kostar oftast mellan 2 000 och 10 000 kr i månaden hos en byrå. Hos oss på JO Marketing Solutions kostar det 900, 1 800 eller 2 800 kr i månaden, och första månaden är gratis. Det som avgör priset är hur många inlägg du får, vilka kanaler som ingår och om det finns startavgift eller bindningstid.'
FAQ=[
("Vad kostar hjälp med sociala medier per månad?","De svenska prislistor vi läste i december 2026 börjar runt 2 000 kr i månaden och går upp till ungefär 10 000 kr för färdiga paket. Våra egna paket kostar 900, 1 800 och 2 800 kr i månaden, utan moms."),
("Vad ingår i det billigaste paketet?","Hos oss heter det Mini och kostar 900 kr i månaden. Du får 4 inlägg i månaden på Instagram och Facebook, en enkel innehållsplan, grafik och mallar i Canva, schemalagd publicering och en kort avstämning varje månad."),
("Finns det bindningstid eller startavgift?","Det skiljer sig mellan byråer. Vi såg bindningstider på tre månader och startavgifter på 1 500 kr. Hos oss finns ingen bindningstid när du betalar per månad, och första månaden är gratis för nya kunder."),
("Ingår annonser i priset?","Nästan aldrig. Månadspriset gäller inläggen. Vill du att fler än dina följare ska se ett inlägg betalar du för annonsen utöver det. Hos oss är det ett tillval som kostar 149 kr per inlägg, och 100 kr av det går direkt till annonsen."),
("Hur mycket tid behöver jag lägga själv?","Räkna med ungefär 15 minuter i början, när du berättar om din ton och vad du vill lyfta fram. Sedan tar det mellan 5 och 30 minuter i månaden att godkänna eller ändra utkasten. Det är vår egen uppskattning."),
("Vilket resultat kan jag räkna med?","Ingen seriös byrå kan lova ett visst resultat, och det gör inte vi heller. Det du kan räkna med är att det läggs ut inlägg regelbundet och att de ser genomarbetade ut. En av våra första kunder fick +249 % fler likes per inlägg."),
]
src=open('vanliga-fragor.html').read()
head_end=src.index('<script type="application/ld+json">'); ld_end=src.index('</script>',head_end)+9
hdr_a=src.index('<link rel="icon"'); main_a=src.index('<main id="main">'); main_b=src.index('</main>')+7
ld={"@context":"https://schema.org","@graph":[
 {"@type":"Article","@id":URL+"#artikel","headline":FRAS,"description":DESC,"inLanguage":"sv","datePublished":"2026-12-01","dateModified":"2026-12-01",
  "mainEntityOfPage":URL,"author":{"@id":"https://jomarketingsolutions.se/#foretaget"},"publisher":{"@id":"https://jomarketingsolutions.se/#foretaget"},
  "image":"https://jomarketingsolutions.se/media/jo-launch-1x1-poster.jpg"},
 {"@type":"FAQPage","@id":URL+"#fragor","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in FAQ]},
 {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Start","item":"https://jomarketingsolutions.se/"},{"@type":"ListItem","position":2,"name":"Guider","item":URL}]}]}
e=html.escape
head=f'''<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<base href="/" />
<title>{e(FRAS)}</title>
<meta name="description" content="{e(DESC)}" />
<link rel="canonical" href="{URL}" />
<meta property="og:title" content="{e(FRAS)}" />
<meta property="og:description" content="{e(DESC)}" />
<meta property="og:image" content="https://jomarketingsolutions.se/media/jo-launch-1x1-poster.jpg" />
<meta property="og:type" content="article" />
<script type="application/ld+json">
{json.dumps(ld,ensure_ascii=False,indent=2)}
</script>
'''
arrow='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
faq_html='\n'.join(f'        <details>\n          <summary>{e(q)}</summary>\n          <p>{e(a)}</p>\n        </details>' for q,a in FAQ)
main=f'''<main id="main">
  <section class="page-hero">
    <div class="wrap">
      <p class="eyebrow hero-in d1">Guide</p>
      <h1 class="hero-in d2">{e(FRAS)}</h1>
      <p class="sub hero-in d3">{e(KORT)}</p>
    </div>
  </section>

  <hr class="hr" />

  <section>
    <div class="wrap">
      <div class="legal guide reveal">
        <p class="updated">Skriven 1 december 2026 av Jack och Otto, som driver JO Marketing Solutions i Kalmar. Våra egna priser är utan moms.</p>

        <div>
          <h2>Vad andra tar betalt</h2>
          <p>Vi läste fyra svenska sidor som skriver ut sina priser. Så här såg det ut den 1 december 2026.</p>
          <div class="guide-table-wrap">
            <table class="guide-table">
              <thead><tr><th scope="col">Vem</th><th scope="col">Pris per månad</th><th scope="col">Vad du får</th><th scope="col">Bindningstid</th></tr></thead>
              <tbody>
                <tr><th scope="row">JO Marketing Solutions, Mini</th><td>900 kr</td><td>4 inlägg på Instagram och Facebook</td><td>Ingen</td></tr>
                <tr><th scope="row">Synlighetsverket, Plus</th><td>1 995 kr</td><td>8 inlägg, och hemsida ingår</td><td>Ingen</td></tr>
                <tr><th scope="row">Ellary, Meta</th><td>2 500 kr, plus 1 500 kr i startavgift</td><td>3 bildinlägg i veckan</td><td>3 månader</td></tr>
                <tr><th scope="row">Lindberg Digital, Bas</th><td>2 990 kr</td><td>4 inlägg</td><td>Ingen</td></tr>
                <tr><th scope="row">TellUs Sweden</th><td>4 000 till 12 000 kr</td><td>Står inte</td><td>Står inte</td></tr>
              </tbody>
            </table>
          </div>
          <p>Priset per inlägg skiljer sig mindre än månadspriset. Den som tar mer betalt ger ofta fler inlägg. Jämför därför alltid vad som ingår, inte bara summan längst ned.</p>
        </div>

        <div>
          <h2>Våra tre paket</h2>
          <ul>
            <li><strong>Mini, 900 kr i månaden:</strong> 4 inlägg på Instagram och Facebook. Det blir 225 kr per inlägg.</li>
            <li><strong>Standard, 1 800 kr i månaden:</strong> 8 till 10 inlägg, en uppdaterad Google Business Profile, ett TikTok-inlägg och en månadsrapport.</li>
            <li><strong>Plus, 2 800 kr i månaden:</strong> 12 till 16 inlägg, två TikTok-inlägg, en planerad kampanj per kvartal och avstämning varannan vecka.</li>
          </ul>
          <p>Med moms kostar Mini 1 125 kr i månaden. Betalar du 3, 6 eller 12 månader i förskott blir priset lägre. Allt står på <a href="paket.html">Paket och pris</a>.</p>
          <p>Vi ligger lågt med flit. Många små företag har varken råd med en vanlig byrå eller tid att göra jobbet själva. Det är det problemet vi vill lösa.</p>
        </div>

        <div>
          <h2>Första månaden är gratis</h2>
          <p>När någon frågar vad vi kostar börjar vi alltid här: nya kunder får en testmånad på 30 dagar utan kostnad. Den räknas från ditt första inlägg och innehåller samma sak som Mini, alltså 4 inlägg.</p>
          <p>Det som brukar förvåna mest är att det inte finns någon bindningstid. Efter 30 dagar har vi ett möte, tittar på hur det har gått, och sedan bestämmer du om du vill fortsätta.</p>
        </div>

        <div>
          <h2>Så går det till</h2>
          <ol>
            <li>Vi har ett första samtal. Du berättar om din ton, vad du vill lyfta fram och om du har egna bilder.</li>
            <li>Vi gör inläggen. Ju mer vi vet om ditt företag, desto mer träffsäkra blir de.</li>
            <li>Du får ett utkast på mejl, som en PDF. Där ser du varje bild och text.</li>
            <li>Vill du ändra något gör vi det och skickar tillbaka.</li>
            <li>När du har godkänt lägger vi ut inläggen i de kanaler du har gett oss tillgång till.</li>
          </ol>
        </div>

        <div>
          <h2>Det här behöver du göra själv</h2>
          <p>Räkna med ungefär 15 minuter i början, när du berättar om din ton och vad som ska fram. Sedan tar det mellan 5 och 30 minuter i månaden att godkänna eller ändra utkasten på mejl. Är något krångligt tar vi ett samtal i stället. Tiderna är vår egen uppskattning.</p>
        </div>

        <div>
          <h2>Det här ingår inte</h2>
          <ul>
            <li>Vi svarar inte på kommentarer och meddelanden åt dig.</li>
            <li>Vi fotograferar inte på plats. Vi använder dina bilder eller gör grafik.</li>
            <li>Korta videor, som reels, ingår inte i Mini.</li>
            <li>Annonser ingår inte. Det finns som tillval för 149 kr per inlägg, och 100 kr av det går direkt till annonsen.</li>
          </ul>
          <p>Behöver du något av det här kan vi lägga upp ett eget paket. Fråga.</p>
        </div>

        <div>
          <h2>Vilket resultat kan du räkna med</h2>
          <p>Vi lovar inget resultat, och du bör vara försiktig med den som gör det. Det du kan räkna med är att det läggs ut inlägg regelbundet, att de ser genomarbetade ut och att du har en person att prata med.</p>
          <p><strong>En av våra första kunder: +249 % fler likes per inlägg.</strong> Jämförelsen gäller kundens 20 kursinlägg från januari till mars 2026 mot våra 5 inlägg från september till oktober 2026. Källan är kundens Instagram. Se inläggen på <a href="case-studio-kalmar.html">sidan om kunden</a>.</p>
        </div>

        <div>
          <h2>Göra det själv eller ta hjälp</h2>
          <p><strong>Gör det själv</strong> om du har tiden och tycker att det är roligt. Har företaget råd att anställa någon som kan det är det också en bra väg.</p>
          <p><strong>Ta hjälp</strong> om du känner igen det här: du hinner inte, det var länge sedan du lade ut något, och du ser att andra i din bransch syns och växer. Då är det dags att lämna över.</p>
        </div>

        <div>
          <h2>Källor</h2>
          <ul>
            <li><a href="https://synlighetsverket.se/artiklar/vad-kostar-hjalp-med-sociala-medier" target="_blank" rel="noopener">Synlighetsverket: Vad kostar hjälp med sociala medier 2026?</a></li>
            <li><a href="https://ellary.se/sociala-medier-byra" target="_blank" rel="noopener">Ellary: Sociala medier-byrå</a></li>
            <li><a href="https://www.lindbergdigital.se/sociala-medier" target="_blank" rel="noopener">Lindberg Digital: Sociala medier för småföretag</a></li>
            <li><a href="https://www.tellussweden.se/guider/vad-kostar-marknadsforing" target="_blank" rel="noopener">TellUs Sweden: Vad kostar marknadsföring?</a></li>
          </ul>
          <p>Priserna lästes den 1 december 2026 och kan ha ändrats sedan dess.</p>
        </div>
      </div>
    </div>
  </section>

  <hr class="hr" />

  <section class="band">
    <div class="wrap">
      <div class="section-head reveal">
        <p class="eyebrow">Vanliga frågor</p>
        <h2>Korta svar</h2>
      </div>
      <div class="faq faq-page reveal">
{faq_html}
      </div>
    </div>
  </section>

  <hr class="hr" />

  <section>
    <div class="wrap">
      <div class="contact-card reveal">
        <h2>Vill du veta vad det skulle kosta för dig?</h2>
        <p class="sub">Boka ett kort möte, så går vi igenom det tillsammans. Första månaden är gratis.</p>
        <div class="contact-actions">
          <a class="btn-primary" href="boka.html">
            Boka ett kort möte med en av våra grundare
            {arrow}
          </a>
        </div>
      </div>
    </div>
  </section>
</main>'''
shell_top=src[hdr_a:main_a].replace('href="#main"','href="guider/'+SLUG+'.html#main"')
out=head+shell_top+main+src[main_b:]
open('guider/'+SLUG+'.html','w').write(out)
print('skrev',len(out))
