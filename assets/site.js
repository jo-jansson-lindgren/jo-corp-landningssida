(function () {
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the start page (body class "calm") skips the flying-block effects below
  var calm = document.body.classList.contains('calm');

  // ---------- a page opened from a link always starts at the top ----------
  try {
    var navEntry = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (navEntry && navEntry.type === 'navigate' && !location.hash) {
      window.scrollTo(0, 0);
      window.addEventListener('load', function () { window.scrollTo(0, 0); });
    }
  } catch (e) {}

  // ---------- sub pages: the same space backdrop as the start page, drifting slowly as you scroll ----------
  if (document.body.classList.contains('dark') && !document.querySelector('[data-tour]') && !calm) {
    var space = document.createElement('div');
    space.className = 'space-bg';
    space.setAttribute('aria-hidden', 'true');
    space.innerHTML = '<div class="space-stars"></div><div class="space-stars far"></div><div class="space-glow"></div>';
    document.body.insertBefore(space, document.body.firstChild);
    if (!reduceMotion) {
      var spaceTick = false;
      window.addEventListener('scroll', function () {
        if (spaceTick) return;
        spaceTick = true;
        window.requestAnimationFrame(function () {
          space.style.setProperty('--sy', String(Math.round(window.scrollY)));
          spaceTick = false;
        });
      }, { passive: true });
    }
  }

  // ---------- light "cloud" pages: soft light from above and two slow warm glows ----------
  if (document.body.classList.contains('cloud') && !document.querySelector('.l-backdrop')) {
    var backdrop = document.createElement('div');
    backdrop.className = 'l-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.innerHTML = '<span class="l-beam"></span><span class="l-aura a1"></span><span class="l-aura a2"></span>';
    document.body.insertBefore(backdrop, document.body.firstChild);
  }

  // ---------- top bar: full width at the top, tucks into a narrower rounded bar once you scroll ----------
  // It always stays on screen, so the links can be reached from anywhere on the page.
  var bar = document.querySelector('.nav');
  if (bar) {
    var barTick = false;
    var updateBar = function () {
      barTick = false;
      bar.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    window.addEventListener('scroll', function () {
      if (!barTick) { barTick = true; window.requestAnimationFrame(updateBar); }
    }, { passive: true });
    updateBar();

    // the menu button on small screens: opens the links in a panel under the bar.
    // Esc or a click outside closes it, and focus goes back to the button.
    var toggle = bar.querySelector('.nav-toggle');
    var panel = bar.querySelector('.nav-links');
    if (toggle && panel) {
      var setMenu = function (open, focusButton) {
        bar.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.querySelector('.visually-hidden').textContent = open ? 'Stäng menyn' : 'Meny';
        if (open) {
          var first = panel.querySelector('a');
          // wait one frame so the panel is visible (and focusable) before focus moves into it
          if (first) window.requestAnimationFrame(function () { first.focus(); });
        } else if (focusButton) {
          toggle.focus();
        }
      };
      var isOpen = function () { return bar.classList.contains('open'); };
      toggle.addEventListener('click', function () { setMenu(!isOpen(), false); });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isOpen()) { setMenu(false, true); }
      });
      document.addEventListener('pointerdown', function (e) {
        if (isOpen() && !bar.contains(e.target)) setMenu(false, false);
      });
      // tabbing out of the bar closes the panel, so it never hangs open over the page
      bar.addEventListener('focusout', function (e) {
        if (isOpen() && e.relatedTarget && !bar.contains(e.relatedTarget)) setMenu(false, false);
      });
      panel.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false, false);
      });
      window.addEventListener('resize', function () {
        if (isOpen() && window.innerWidth >= 960) setMenu(false, false);
      });
    }
  }

  // ---------- keep the start-page tour quiet: no pop-ups until the visitor reaches its last chapter ----------
  var quietTour = document.querySelector('[data-tour]') || (calm ? document.querySelector('main') : null);
  var afterTourQueue = [];
  window.joAfterTour = function (fn) {
    if (!quietTour || window.joTourDone) { fn(); return; }
    afterTourQueue.push(fn);
  };
  if (quietTour) {
    document.documentElement.classList.add('tour-quiet');
    var checkTour = function () {
      var last = document.getElementById('kontakt');
      var at = last ? last.offsetTop : quietTour.offsetTop + quietTour.offsetHeight - window.innerHeight;
      if (window.scrollY < at - 10) return;
      window.joTourDone = true;
      window.removeEventListener('scroll', checkTour);
      document.documentElement.classList.remove('tour-quiet');
      afterTourQueue.splice(0).forEach(function (fn) { fn(); });
    };
    window.addEventListener('scroll', checkTour, { passive: true });
    window.addEventListener('load', checkTour);
  }

  // ---------- scroll reveal ----------
  var items = document.querySelectorAll('.reveal');
  if (items.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
      items.forEach(function (el) { io.observe(el); });
    }
  }

  // ---------- timeline fills as you scroll ----------
  var tl = document.querySelector('[data-timeline]');
  if (tl && !reduceMotion) {
    var ticking = false;
    var updateTl = function () {
      var r = tl.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var p = (vh * 0.75 - r.top) / (r.height + vh * 0.1);
      tl.style.setProperty('--tl', Math.max(0, Math.min(1, p)).toFixed(3));
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateTl); }
    }, { passive: true });
    window.addEventListener('resize', updateTl);
    updateTl();
  } else if (tl) {
    tl.style.setProperty('--tl', '1');
  }

  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  var useGsap = !!(gsap && ST) && !reduceMotion;
  if (useGsap) {
    gsap.registerPlugin(ST);
    document.documentElement.classList.add('gsap-on');
  }

  // ---------- smooth scrolling (Lenis): the page glides to a stop instead of jumping per wheel step ----------
  // Avstängt 2026-11-30: mjukskrollen kändes seg på bärbara datorer. Sidan använder webbläsarens vanliga skroll.
  var MJUK_SKROLL = false;
  if (MJUK_SKROLL && !reduceMotion && window.Lenis) {
    var lenis = new window.Lenis({
      // lerp: the page keeps easing toward where the wheel points, so several wheel steps blend into one glide
      // (the start page glides a little longer)
      lerp: calm ? 0.07 : 0.085,
      wheelMultiplier: calm ? 1 : 1.15,
      smoothWheel: true,
      prevent: function (node) { return !!(node.closest && node.closest('.jo-chat-panel, [data-lenis-prevent]')); }
    });
    window.joLenis = lenis;
    if (useGsap) {
      lenis.on('scroll', ST.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      var lenisRaf = function (time) { lenis.raf(time); window.requestAnimationFrame(lenisRaf); };
      window.requestAnimationFrame(lenisRaf);
    }
  }

  // ---------- every other section: the content bursts out from the middle of the screen ----------
  // Sections that fit on one screen are held still while their blocks fly out from the centre to
  // their places. Taller ones (long texts, mobile) let each block slide out from the centre line.
  function pickBlocks(sec) {
    var list = sec.querySelectorAll('.reveal');
    if (!list.length) list = sec.querySelectorAll(':scope > .wrap > *');
    var picked = Array.prototype.slice.call(list);
    return picked.filter(function (el) {
      for (var a = el.parentElement; a && a !== sec; a = a.parentElement) { if (picked.indexOf(a) > -1) return false; }
      return el.offsetHeight > 0;
    });
  }
  function offsetIn(el, root) {
    var x = 0, y = 0, e = el;
    while (e && e !== root) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x: x, y: y };
  }
  // When a block has landed, hand its transform back to the stylesheet so hover lifts work again.
  // Blocks that already sit a little raised in CSS (the featured package) land exactly there.
  function release(els) { gsap.set(els, { clearProps: 'transform,translate,rotate,scale' }); }
  function baseY(el) {
    var t = window.getComputedStyle(el).transform;
    if (!t || t === 'none' || !window.DOMMatrix) return 0;
    return new DOMMatrix(t).m42;
  }
  if (useGsap && !calm) {
    // the page's opening section is already on screen at load, so it keeps its own simple entrance
    document.querySelectorAll('main > section:not(.page-hero)').forEach(function (sec) {
      var blocks = pickBlocks(sec);
      if (!blocks.length) return;
      blocks.forEach(function (el) { el._baseY = baseY(el); });
      var dx = function (el) { return sec.offsetWidth / 2 - (offsetIn(el, sec).x + el.offsetWidth / 2); };
      var dy = function (el) { return sec.offsetHeight / 2 - (offsetIn(el, sec).y + el.offsetHeight / 2); };
      if (sec.offsetHeight <= window.innerHeight * 0.95) {
        gsap.timeline({
          scrollTrigger: {
            trigger: sec, start: 'center center', end: '+=' + Math.round(window.innerHeight * 0.8),
            pin: true, scrub: 0.6, invalidateOnRefresh: true
          }
        })
          // fromTo, not from: with invalidateOnRefresh a from() would re-read its end state
          // while the blocks are still hidden, and they would stay hidden
          .fromTo(blocks, {
            x: function (i, el) { return dx(el); }, y: function (i, el) { return dy(el); },
            scale: 0.25, opacity: 0
          }, {
            x: 0, y: function (i, el) { return el._baseY; }, scale: 1, opacity: 1,
            duration: 1, stagger: 0.08, ease: 'power3.out',
            onComplete: function () { release(blocks); }
          })
          .to({}, { duration: 0.35 });
      } else {
        blocks.forEach(function (el) {
          gsap.fromTo(el, { x: function () { return dx(el) * 0.7; }, y: el._baseY, scale: 0.6, opacity: 0 }, {
            x: 0, y: el._baseY, scale: 1, opacity: 1, ease: 'power2.out',
            onComplete: function () { release(el); },
            scrollTrigger: { trigger: el, start: 'clamp(top 98%)', end: 'clamp(top 62%)', scrub: 0.5, invalidateOnRefresh: true }
          });
        });
      }
    });
    window.addEventListener('load', function () { ST.refresh(); });
  }

  // ---------- flow: every block drifts out from the middle of the screen as you scroll ----------
  // Blocks start bunched toward the centre line and slide out to their place (left ones left,
  // right ones right). Blocks already on screen at load just fade in, so nothing sits half-visible.
  if (!useGsap && !calm && !reduceMotion && 'requestAnimationFrame' in window) {
    var picked = [];
    document.querySelectorAll('main section:not(.chapter)').forEach(function (sec) {
      var list = sec.querySelectorAll('.reveal');
      if (!list.length) list = sec.querySelectorAll(':scope > .wrap > *, :scope > .wrap > * > *:not(h1):not(h2):not(p):not(span)');
      list.forEach(function (el) { picked.push(el); });
    });
    var flowItems = picked.filter(function (el) {
      if (el.closest('.tour, .marquee')) return false;
      for (var a = el.parentElement; a; a = a.parentElement) { if (picked.indexOf(a) > -1) return false; }
      return el.offsetHeight > 0;
    });
    if (flowItems.length) {
      var measureFlow = function () {
        document.documentElement.classList.remove('flow');
        var vw = window.innerWidth;
        var vhm = window.innerHeight;
        var maxScroll = document.documentElement.scrollHeight - vhm;
        flowItems.forEach(function (el) {
          var r = el.getBoundingClientRect();
          var dx = (r.left + r.width / 2) - vw / 2;
          el.style.setProperty('--fx', (-dx * 0.6).toFixed(1) + 'px');
          // where the block's top sits once the page is scrolled to the very bottom: the motion
          // must be finished by then, or blocks near the end would stay half-visible
          el._flowTop = r.top + window.scrollY;
          var lowest = el._flowTop - maxScroll;
          el._flowEnd = Math.min(vhm * 0.55, Math.max(0, lowest) - 2);
        });
        document.documentElement.classList.add('flow');
      };
      var vh0 = window.innerHeight;
      flowItems.forEach(function (el) {
        el.classList.add('flow-item');
        if (el.getBoundingClientRect().top < vh0 * 0.95) el.classList.add('flow-settled');
      });
      measureFlow();
      var flowTick = false;
      var updateFlow = function () {
        flowTick = false;
        var vh = window.innerHeight;
        var sy = window.scrollY;
        flowItems.forEach(function (el) {
          if (el.classList.contains('flow-settled')) return;
          var top = el._flowTop - sy;
          var p = (vh - top) / Math.max(40, vh - el._flowEnd);
          el.style.setProperty('--fp', Math.max(0, Math.min(1, p)).toFixed(3));
        });
      };
      updateFlow();
      window.addEventListener('scroll', function () {
        if (!flowTick) { flowTick = true; window.requestAnimationFrame(updateFlow); }
      }, { passive: true });
      // re-measure whenever the page changes size (fonts, images, the chat or news box loading in)
      var flowResize;
      var remeasure = function () {
        clearTimeout(flowResize);
        flowResize = setTimeout(function () { measureFlow(); updateFlow(); }, 150);
      };
      window.addEventListener('resize', remeasure);
      window.addEventListener('load', remeasure);
      if ('ResizeObserver' in window) new ResizeObserver(remeasure).observe(document.body);
    }
  }

  // ---------- end menu: mark the page you are on ----------
  var here = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  document.querySelectorAll('.endmenu a[data-page]').forEach(function (a) {
    if (a.getAttribute('data-page') === here) a.setAttribute('aria-current', 'page');
  });

  // ---------- samtycke till besöksstatistik ----------
  // Ingen statistik (Cloudflare Web Analytics, Metricool, Umami) laddas förrän besökaren har
  // tryckt "Acceptera alla". Valet sparas i localStorage under CONSENT_KEY som
  // {"val":"ja"|"nej","datum":"ÅÅÅÅ-MM-DD"}. Att spara valet är nödvändigt och kräver inget samtycke.
  // Gamla värdet "acknowledged" (från den tidigare rutan) räknas som inget val.
  // Ett nej gäller i 6 månader och ett ja i 12 månader, sedan frågar rutan igen (står i cookies.html).
  var CONSENT_KEY = 'jo-cookie-consent';
  var CONSENT_DAYS = { nej: 182, ja: 365 };
  var CF_TOKEN = '1da19df595b94cac81930ecb394a876e';
  var METRICOOL_HASH = '2c25e3d0df4e8039b9ecde25638a81e6';
  // Website ID från Umami (Settings → Websites → Edit). Tomt = Umami är av.
  var UMAMI_ID = 'abd0c4ee-d6bd-4f78-8da4-59212f03ae7c';
  var consentNow = null; // valet på den här sidvisningen, även om localStorage inte går att använda
  var statsStarted = false;

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function readConsent() {
    if (consentNow) return consentNow;
    try {
      var saved = JSON.parse(window.localStorage.getItem(CONSENT_KEY) || 'null');
      if (!saved || (saved.val !== 'ja' && saved.val !== 'nej')) return null;
      var when = new Date(saved.datum + 'T00:00:00');
      if (isNaN(when.getTime())) return null;
      var days = (Date.now() - when.getTime()) / 86400000;
      if (days > CONSENT_DAYS[saved.val]) return null;
      return saved.val;
    } catch (e) { return null; }
  }
  function saveConsent(val) {
    consentNow = val;
    try { window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ val: val, datum: today() })); } catch (e) {}
  }

  function addScript(src, attrs, onload) {
    var s = document.createElement('script');
    s.src = src;
    s.defer = true;
    Object.keys(attrs || {}).forEach(function (k) { s.setAttribute(k, attrs[k]); });
    if (onload) s.onload = onload;
    document.head.appendChild(s);
  }
  // Körs bara efter ett ja (nu eller sparat tidigare).
  function startStats() {
    if (statsStarted) return;
    statsStarted = true;
    addScript('https://static.cloudflareinsights.com/beacon.min.js', { 'data-cf-beacon': JSON.stringify({ token: CF_TOKEN }) });
    addScript('https://tracker.metricool.com/resources/be.js', null, function () {
      try { window.beTracker.t({ hash: METRICOOL_HASH }); } catch (e) {}
    });
    if (UMAMI_ID) {
      addScript('https://cloud.umami.is/script.js', {
        'data-website-id': UMAMI_ID,
        'data-domains': 'jomarketingsolutions.se,www.jomarketingsolutions.se'
      });
    }
    startClickTracking();
  }

  var box = null;
  function statusText() {
    var c = readConsent();
    if (c === 'ja') return 'Ditt val just nu: du har sagt ja till statistik.';
    if (c === 'nej') return 'Ditt val just nu: du har sagt nej till statistik.';
    return 'Ditt val just nu: du har inte valt något, så ingen statistik är igång.';
  }
  function showStatus() {
    document.querySelectorAll('[data-samtycke-status]').forEach(function (el) { el.textContent = statusText(); });
  }
  function closeBox() {
    if (!box) return;
    var b = box;
    box = null;
    b.classList.remove('show');
    window.setTimeout(function () { b.remove(); }, 300);
  }
  function choose(val) {
    var before = readConsent();
    saveConsent(val);
    closeBox();
    showStatus();
    if (val === 'ja') { startStats(); return; }
    // Från ja till nej: ladda om sidan så att inga statistikskript finns kvar.
    if (statsStarted || before === 'ja') window.location.reload();
  }
  function openBox(focusIt) {
    if (box) { if (focusIt) box.querySelector('button').focus(); return; }
    box = document.createElement('div');
    box.className = 'samtycke';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'false');
    box.setAttribute('aria-labelledby', 'samtycke-rubrik');
    box.setAttribute('aria-describedby', 'samtycke-text');
    box.innerHTML =
      '<h2 class="samtycke-rubrik" id="samtycke-rubrik">Får vi räkna besöken?</h2>' +
      '<p class="samtycke-text" id="samtycke-text">Vi vill se hur sidan används, till exempel vilka sidor som läses och vilka knappar som klickas på. ' +
      'Det gör vi med tre statistiktjänster: Cloudflare, Metricool och Umami. Inget av det startar om du inte säger ja. ' +
      '<a href="cookies.html">Läs mer om statistiken</a>.</p>' +
      '<div class="samtycke-knappar">' +
      '<button type="button" class="samtycke-knapp" data-samtycke="nej">Neka alla</button>' +
      '<button type="button" class="samtycke-knapp" data-samtycke="ja">Acceptera alla</button>' +
      '</div>';
    box.querySelectorAll('[data-samtycke]').forEach(function (btn) {
      btn.addEventListener('click', function () { choose(btn.getAttribute('data-samtycke')); });
    });
    // först i sidan, så att rutan nås med första Tab-trycket
    document.body.insertBefore(box, document.body.firstChild);
    // två bildrutor så att övergången hinner starta
    window.requestAnimationFrame(function () { window.requestAnimationFrame(function () {
      if (box) box.classList.add('show');
      if (box && focusIt) box.querySelector('button').focus();
    }); });
  }

  // "Ändra val för statistik": cookies.html och sidfoten
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-andra-samtycke]') : null;
    if (!t) return;
    e.preventDefault();
    openBox(true);
  });

  if (readConsent() === 'ja') startStats();
  else if (!readConsent()) openBox(false);
  showStatus();

  // Sends a named event to Umami. Never sends what people type — only which button was used and where.
  function track(name, data) {
    try {
      if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, data);
    } catch (e) {}
  }
  function page() {
    var p = location.pathname.replace(/^\//, '').replace(/\.html$/, '');
    return p || 'index';
  }
  function placeOf(el) {
    if (el.closest('header, .nav')) return 'meny';
    if (el.closest('footer')) return 'sidfot';
    if (el.closest('.hero')) return 'toppen';
    return 'innehåll';
  }

  // Klickstatistik till Umami. Kopplas på först i startStats(), alltså efter ett ja.
  function startClickTracking() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target : null;
      if (!t) return;

      if (t.closest('.jo-chat-launcher')) { track('Chatt öppnad', { sida: page() }); return; }
      if (t.closest('[data-news-open]')) { track('Film spelad', { sida: page() }); return; }

      var a = t.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';

      if (href.indexOf('mailto:') === 0) {
        track('Mejl-klick', { sida: page(), plats: placeOf(a) });
      } else if (href.indexOf('tel:') === 0) {
        track('Ring-klick', { sida: page(), plats: placeOf(a) });
      } else if (a.closest('.tier')) {
        var tierName = a.closest('.tier').querySelector('.tier-name');
        track('Paket valt', { paket: tierName ? tierName.textContent.trim() : 'okänt' });
      } else if (/boka\.html/.test(href)) {
        track('Knapp till bokning', { sida: page(), plats: placeOf(a) });
      } else if (/kontakt\.html/.test(href) && a.matches('.btn-primary, .btn-ghost, .nav-cta')) {
        track('Knapp till kontakt', { sida: page(), plats: placeOf(a), text: a.textContent.trim().slice(0, 40) });
      } else if (/^https?:/.test(href) && a.hostname !== location.hostname) {
        track('Extern länk', { till: a.hostname, sida: page() });
      }
    });

    document.addEventListener('submit', function (e) {
      if (e.target.closest && e.target.closest('[class*="jo-chat"]')) track('Chattfråga skickad', { sida: page() });
    });
  }

})();
