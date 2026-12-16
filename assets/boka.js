/* =========================================================================
   BOKNINGSFORMULÄRET (boka.html)
   =========================================================================

   INSTÄLLNINGAR: det här är det enda som behöver ändras.

   1) CAL_LANK
      Klistra in länken till bokningssidan i Cal.com mellan fnuttarna, t.ex.
        var CAL_LANK = 'https://cal.com/jo-marketing/kort-mote';
      Är den tom ('') visar sista steget i stället en knapp som öppnar ett mejl
      till RESERV_MEJL med svaren i texten (RESERVLÄGET). Så ser det ut just nu.

   2) Det här behöver finnas i Cal.com (händelsetypen → Advanced → Booking questions)
      Cal.com fyller i ett fält när adressen innehåller fältets identifierare
      ("Identifier") följt av svaret. Källa: https://cal.com/help/bookings/prefill-fields
        • Name och Email finns redan som standard. Låt Name vara kvar: Cal.com frågar
          själv efter namnet, vårt formulär gör det inte.
        • Phone number: slå PÅ den inbyggda frågan "Phone number". Dess identifierare
          är attendeePhoneNumber (bekräftat i Cal.coms hjälpsida ovan). Numret skickas
          med landskod, t.ex. +46701234567.
          OBS: Om telefon i stället är vald som PLATS för mötet ("Attendee Phone" under
          Location) fungerar inte attendeePhoneNumber. Använd då frågan, inte platsen.
        • Lägg till en fråga av typen "Short Text" med identifieraren  foretag
          (etikett t.ex. "Företag").
        • Lägg till en fråga av typen "Select" med identifieraren  bransch
          (etikett t.ex. "Bransch") och exakt de här fem alternativen, stavade likadant:
            Frisör och skönhet / Restaurang och café / Hantverkare / Butik / Annat
          (Vill du hellre ha "Short Text" går det också, då fylls texten i som den är.)
        • "Additional notes" (identifierare notes) finns redan som standard. Dit skriver
          vi företag och bransch en gång till, så att svaren syns även om frågorna ovan
          inte är skapade än. Vill du inte det: sätt anteckning till ''.
      Identifierarna nedan måste vara exakt samma som i Cal.com (stora och små bokstäver
      räknas). Använd inte å, ä eller ö i identifierarna.

   3) Från Turbinable
      Appen skickar kunder hit med svaren i adressens hash, t.ex.
        boka#fran=turbinable&foretag=...&mejl=...&telefon=...&amne=synlig-i-ai
      Då fylls fälten i, branschen blir Annat och bara de frågor som saknas visas.
      Hashen tas bort ur adressfältet direkt, så att mejl och telefon inte ligger kvar.

   4) Integritet (ändra inte utan att tänka efter)
      Svaren hamnar aldrig i vår egen adress, sparas aldrig i webbläsaren (inga kakor,
      localStorage eller sessionStorage) och skickas bara med i länken till Cal.com.
      Knapparnas texter innehåller inga svar, så statistiken (Umami) kan inte
      se dem. Länken med svaren byggs först när knappen trycks och läggs aldrig i sidan.
   ========================================================================= */

var CAL_LANK = 'https://cal.com/jack-jansson/15min';  // KLISTRA IN CAL.COM-LÄNKEN HÄR, t.ex. https://cal.com/ditt-namn/kort-mote

var CAL_FALT = {
  mejl:       'email',                // inbyggt i Cal.com (bekräftat)
  telefon:    'attendeePhoneNumber',  // inbyggda frågan "Phone number" (bekräftat)
  foretag:    'foretag',              // egen fråga, Short Text, skapas av dig
  bransch:    'bransch',              // egen fråga, Select, skapas av dig
  anteckning: 'notes'                 // inbyggda "Additional notes" (bekräftat). '' = skicka inte
};

var RESERV_MEJL = 'otto@jomarketingsolutions.se';  // används bara i reservläget

/* ===================== Härifrån och ner behöver inget ändras ===================== */

(function () {
  'use strict';

  var form = document.getElementById('boka-form');
  if (!form) return;

  var ANTAL_FRAGOR = 4;
  var steps = Array.prototype.slice.call(form.querySelectorAll('.boka-step'));
  var countEl = document.getElementById('boka-count');
  var barFill = document.getElementById('boka-bar-fill');
  var backBtn = document.getElementById('boka-back');
  var nextBtn = document.getElementById('boka-next');
  var enterHint = document.getElementById('boka-enter');
  var actions = document.getElementById('boka-actions');
  var privacy = document.getElementById('boka-privacy');

  var inputs = {
    foretag: document.getElementById('f-foretag'),
    mejl: document.getElementById('f-mejl'),
    telefon: document.getElementById('f-telefon')
  };
  var radios = Array.prototype.slice.call(form.querySelectorAll('input[type="radio"]'));
  var branschStep = form.querySelector('.boka-step[data-step="2"]');
  var errs = {
    foretag: document.getElementById('err-foretag'),
    bransch: document.getElementById('err-bransch'),
    mejl: document.getElementById('err-mejl'),
    telefon: document.getElementById('err-telefon')
  };

  // anteckningar till Cal.com för ämnen som appen kan skicka
  var AMNEN = {
    'synlig-i-ai': 'Från Turbinable: hjälp med planen i Synlig i AI.'
  };
  var MAXLANGD = { foretag: 100, mejl: 254, telefon: 30 };

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var calUrl = giltigCalLank(CAL_LANK);
  var current = 1;
  var ordning = [1, 2, 3, 4];  // frågorna som visas, i tur och ordning
  var amneRad = '';

  var franApp = lasFranTurbinable();

  // ---------- läge: kalender eller mejl-reserv ----------
  if (calUrl) {
    document.getElementById('boka-final-cal').hidden = false;
  } else {
    document.getElementById('boka-final-mejl').hidden = false;
    privacy.firstChild.nodeValue = 'Svaren sparas inte här. De skickas bara om ni själva skickar mejlet. ';
  }

  form.hidden = false;
  if (franApp) {
    document.querySelector('.boka-sub').textContent = 'Bara några klick kvar.';
    document.getElementById('boka-fran').hidden = false;
    ordning = ordning.filter(function (n) { return !arGiltig(n); });
    show(ordning.length ? ordning[0] : ANTAL_FRAGOR + 1, false);
    // ett ifyllt men felaktigt värde (t.ex. trasigt mejl) visar felet direkt
    var forsta = inputs[['', 'foretag', '', 'mejl', 'telefon'][ordning[0]]];
    if (forsta && forsta.value) validate(ordning[0]);
  } else {
    show(1, false);
  }

  // ---------- hjälpfunktioner ----------
  // Läser svaren från appen. Värdena sätts bara som value på fälten, aldrig som HTML.
  function lasFranTurbinable() {
    var hash = window.location.hash.slice(1);
    if (!hash) return false;
    var p;
    try { p = new URLSearchParams(hash); } catch (e) { return false; }
    if (p.get('fran') !== 'turbinable') return false;
    try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) {}

    ['foretag', 'mejl', 'telefon'].forEach(function (k) {
      var v = trim((p.get(k) || '').replace(/[\u0000-\u001f\u007f]/g, ' '));
      if (v && v.length <= MAXLANGD[k]) inputs[k].value = v;
    });
    if (!valdBransch()) radios.filter(function (r) { return r.value === 'Annat'; })[0].checked = true;
    if (Object.prototype.hasOwnProperty.call(AMNEN, p.get('amne'))) amneRad = AMNEN[p.get('amne')];
    return true;
  }

  // samma kontroll som validate, men utan felmeddelanden
  function arGiltig(step) {
    var ok = validate(step);
    if (step === 2) setError('bransch', '');
    else setError(['', 'foretag', '', 'mejl', 'telefon'][step], '');
    return ok;
  }

  function giltigCalLank(lank) {
    lank = (lank || '').trim();
    if (!lank) return null;
    try {
      var u = new URL(lank);
      return u.protocol === 'https:' ? u : null;
    } catch (e) { return null; }
  }

  function trim(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  function valdBransch() {
    for (var i = 0; i < radios.length; i++) if (radios[i].checked) return radios[i].value;
    return '';
  }

  function siffror(tel) { return (tel || '').replace(/[\s\-().\/]/g, ''); }

  // svenska nummer görs om till +46-form, som Cal.com vill ha
  function telMedLandskod(tel) {
    var t = siffror(tel);
    if (t.charAt(0) === '+') return t;
    if (t.indexOf('00') === 0) return '+' + t.slice(2);
    if (t.charAt(0) === '0') return '+46' + t.slice(1);
    if (t.indexOf('46') === 0 && t.length >= 10) return '+' + t;
    return '+46' + t;
  }

  function setError(key, msg) {
    var el = errs[key];
    var target = key === 'bransch' ? branschStep : inputs[key];
    el.textContent = msg || '';
    target.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  // ---------- kontroll av varje fråga ----------
  function validate(step) {
    if (step === 1) {
      if (!trim(inputs.foretag.value)) { setError('foretag', 'Skriv vad ert företag heter.'); return false; }
      setError('foretag', ''); return true;
    }
    if (step === 2) {
      if (!valdBransch()) { setError('bransch', 'Välj den bransch som passar bäst. Passar ingen, välj Annat.'); return false; }
      setError('bransch', ''); return true;
    }
    if (step === 3) {
      var m = inputs.mejl.value.trim();
      if (!m) { setError('mejl', 'Skriv er mejladress.'); return false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) {
        setError('mejl', 'Mejladressen ser inte rätt ut. Den ska se ut ungefär så här: namn@foretag.se');
        return false;
      }
      setError('mejl', ''); return true;
    }
    if (step === 4) {
      var raw = inputs.telefon.value.trim();
      var t = siffror(raw);
      if (!raw) { setError('telefon', 'Skriv ert telefonnummer.'); return false; }
      if (!/^\+?\d{7,15}$/.test(t)) {
        setError('telefon', 'Telefonnumret ser inte rätt ut. Skriv bara siffror, till exempel 070 123 45 67.');
        return false;
      }
      setError('telefon', ''); return true;
    }
    return true;
  }

  // ---------- byta fråga ----------
  function show(n, moveFocus) {
    current = n;
    steps.forEach(function (s) {
      var on = Number(s.getAttribute('data-step')) === n;
      s.hidden = !on;
      s.classList.remove('is-in');
      if (on && moveFocus && !reduceMotion) { void s.offsetWidth; s.classList.add('is-in'); }
    });

    var last = n > ANTAL_FRAGOR;
    var plats = ordning.indexOf(n) + 1;
    countEl.textContent = last ? 'Sista steget' : 'Fråga ' + plats + ' av ' + ordning.length;
    barFill.style.width = (last ? 100 : (plats / ordning.length) * 100) + '%';
    backBtn.hidden = last ? !ordning.length : plats <= 1;
    nextBtn.hidden = last;
    enterHint.hidden = last;

    if (last) fillSummary();
    if (!moveFocus) return;

    var target;
    if (n === 2) target = radios.filter(function (r) { return r.checked; })[0] || radios[0];
    else if (last) target = document.getElementById('boka-sum-title');
    else target = inputs[['', 'foretag', '', 'mejl', 'telefon'][n]];
    if (target) {
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
      bringIntoView();
    }
  }

  function next() {
    if (current > ANTAL_FRAGOR) return;
    if (!validate(current)) {
      var bad = current === 2 ? (radios.filter(function (r) { return r.checked; })[0] || radios[0]) : inputs[['', 'foretag', '', 'mejl', 'telefon'][current]];
      if (bad) bad.focus();
      return;
    }
    var i = ordning.indexOf(current);
    show(i < ordning.length - 1 ? ordning[i + 1] : ANTAL_FRAGOR + 1, true);
  }

  function back() {
    var i = current > ANTAL_FRAGOR ? ordning.length : ordning.indexOf(current);
    if (i > 0) show(ordning[i - 1], true);
  }

  // frågan och knapparna ska synas, även när mobilens tangentbord eller kakrutan är uppe
  function visibleBottom() {
    var vv = window.visualViewport;
    var bottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
    var cookie = document.querySelector('.cookie-bar.show');
    if (cookie) bottom = Math.min(bottom, cookie.getBoundingClientRect().top);
    return bottom;
  }
  function bringIntoView() {
    var step = steps[current - 1];
    if (!step) return;
    var top = step.getBoundingClientRect().top;
    var over = actions.getBoundingClientRect().bottom - (visibleBottom() - 12);
    if (top < 70) window.scrollBy({ top: top - 90, behavior: reduceMotion ? 'auto' : 'smooth' });
    else if (over > 0) window.scrollBy({ top: Math.min(over, top - 70), behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function keepActionsVisible() {
    if (!form.contains(document.activeElement)) return;
    var step = steps[current - 1];
    var over = actions.getBoundingClientRect().bottom - (visibleBottom() - 12);
    // aldrig så långt att frågan själv försvinner upptill
    if (step) over = Math.min(over, step.getBoundingClientRect().top - 70);
    if (over > 0) window.scrollBy(0, over);
  }
  if (window.visualViewport) window.visualViewport.addEventListener('resize', keepActionsVisible);
  form.addEventListener('focusin', function () { window.setTimeout(keepActionsVisible, 350); });

  // ---------- sammanfattning (bara text, aldrig i attribut eller knapptexter) ----------
  function fillSummary() {
    document.getElementById('sum-foretag').textContent = trim(inputs.foretag.value);
    document.getElementById('sum-bransch').textContent = valdBransch();
    document.getElementById('sum-mejl').textContent = inputs.mejl.value.trim();
    document.getElementById('sum-telefon').textContent = inputs.telefon.value.trim();
  }

  function svar() {
    return {
      foretag: trim(inputs.foretag.value),
      bransch: valdBransch(),
      mejl: inputs.mejl.value.trim(),
      telefon: inputs.telefon.value.trim()
    };
  }

  // ---------- länken till Cal.com (byggs först när knappen trycks) ----------
  function byggCalUrl() {
    var s = svar();
    var u = new URL(calUrl.href);
    function satt(falt, varde) { if (falt && varde) u.searchParams.set(falt, varde); }
    satt(CAL_FALT.mejl, s.mejl);
    satt(CAL_FALT.telefon, telMedLandskod(s.telefon));
    satt(CAL_FALT.foretag, s.foretag);
    satt(CAL_FALT.bransch, s.bransch);
    satt(CAL_FALT.anteckning, (amneRad ? amneRad + '\n' : '') + 'Företag: ' + s.foretag + '\nBransch: ' + s.bransch);
    return u.href;
  }

  function byggMejl() {
    var s = svar();
    var body = [
      'Hej!',
      '',
      'Vi vill boka ett kort möte med en av era grundare.',
      '',
      'Företag: ' + s.foretag,
      'Bransch: ' + s.bransch,
      'Mejl: ' + s.mejl,
      'Telefon: ' + s.telefon
    ].join('\r\n');
    return 'mailto:' + RESERV_MEJL +
      '?subject=' + encodeURIComponent('Boka ett kort möte') +
      '&body=' + encodeURIComponent(body);
  }

  function allaSvarOk() {
    for (var i = 1; i <= ANTAL_FRAGOR; i++) {
      if (!validate(i)) { show(i, true); return false; }
    }
    return true;
  }

  // ---------- händelser ----------
  // Formuläret skickas aldrig någonstans: Enter och Nästa går bara till nästa fråga.
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    next();
  });

  backBtn.addEventListener('click', back);

  // radioknapparna hör inte till formuläret (se boka.html), så Enter hanteras här
  radios.forEach(function (r) {
    r.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); next(); }
    });
    r.addEventListener('change', function () { if (valdBransch()) setError('bransch', ''); });
  });

  // felet försvinner när man rättar
  ['foretag', 'mejl', 'telefon'].forEach(function (k) {
    inputs[k].addEventListener('input', function () {
      if (inputs[k].getAttribute('aria-invalid') === 'true') setError(k, '');
    });
  });

  form.querySelectorAll('.boka-edit').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = Number(b.getAttribute('data-goto'));
      if (ordning.indexOf(n) < 0) ordning = ordning.concat(n).sort();
      show(n, true);
    });
  });

  document.getElementById('boka-go-cal').addEventListener('click', function () {
    if (!calUrl || !allaSvarOk()) return;
    window.location.assign(byggCalUrl());
  });

  document.getElementById('boka-go-mejl').addEventListener('click', function () {
    if (!allaSvarOk()) return;
    window.location.href = byggMejl();
  });
})();
