(function () {
  'use strict';
  var d = document, w = window, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var WA = 'https://wa.me/77057292465?text=';
  var thisScript = d.currentScript;
  var ver = (thisScript && thisScript.src.split('?v=')[1]) || '';

  /* ---------- language ---------- */
  var RU = {}, lang = 'ru';
  var ATTRS = [['data-i18n-alt', 'alt'], ['data-i18n-aria', 'aria-label'], ['data-i18n-ph', 'placeholder'], ['data-i18n-content', 'content']];
  RU['f.wa'] = 'Здравствуйте! Заявка с сайта. Имя: {name}. Телефон: {phone}. Что привезти: {message}';
  $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in RU)) RU[k] = el.innerHTML; });
  ATTRS.forEach(function (p) {
    $$('[' + p[0] + ']').forEach(function (el) { var k = el.getAttribute(p[0]); if (!(k in RU)) RU[k] = el.getAttribute(p[1]) || ''; });
  });
  function dict() { return lang === 'en' && w.SITE_EN ? w.SITE_EN : RU; }
  function t(k) { var D = dict(); return k in D ? D[k] : RU[k]; }
  function setWa() {
    $$('[data-wa-ru]').forEach(function (a) {
      var msg = (lang === 'en' && a.getAttribute('data-wa-en')) || a.getAttribute('data-wa-ru');
      a.href = WA + encodeURIComponent(msg);
    });
  }
  function applyLang() {
    $$('[data-i18n]').forEach(function (el) { var v = t(el.getAttribute('data-i18n')); if (v != null) el.innerHTML = v; });
    ATTRS.forEach(function (p) {
      $$('[' + p[0] + ']').forEach(function (el) { var v = t(el.getAttribute(p[0])); if (v != null) el.setAttribute(p[1], v); });
    });
    root.lang = lang;
    $$('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    setWa();
  }
  function setLang(l, save) {
    if (save) { try { localStorage.setItem('cc_lang', l); } catch (e) {} }
    if (l === 'en' && !w.SITE_EN) {
      var s = d.createElement('script');
      s.src = 'assets/lang/en.js' + (ver ? '?v=' + ver : '');
      s.onload = function () { lang = 'en'; applyLang(); };
      d.head.appendChild(s);
      return;
    }
    lang = l; applyLang();
  }
  $$('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });
  (function () {
    var q = /[?&]lang=(ru|en)/.exec(location.search), saved = null;
    try { saved = localStorage.getItem('cc_lang'); } catch (e) {}
    var l = q ? q[1] : saved;
    setWa();
    if (l === 'en') setLang('en', false);
  })();

  /* ---------- smooth scroll, anchors ---------- */
  var lenis = null;
  var hdr = $('#hdr');
  function hdrH() { return hdr ? hdr.offsetHeight : 0; }
  if (w.Lenis && !reduce) {
    lenis = new w.Lenis({ duration: 1.05, smoothWheel: true });
    var raf = function (time) { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function goTo(el) {
    var y = el.getBoundingClientRect().top + w.pageYOffset - hdrH() - 8;
    if (el.id === 'top') y = 0;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else w.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(revealCheck, 1300);
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var el = id && d.getElementById(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    goTo(el);
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });

  /* ---------- menu ---------- */
  var burger = $('.burger'), mmenu = $('#mmenu');
  function closeMenu() {
    if (!d.body.classList.contains('menu-open')) return;
    d.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false'); mmenu.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }
  if (burger) burger.addEventListener('click', function () {
    if (d.body.classList.contains('menu-open')) { closeMenu(); return; }
    d.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true'); mmenu.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeVideo(); } });

  /* ---------- reveal (own visibility check, no dependency on scroll library) ---------- */
  var pending = $$('.rv, .load');
  pending.forEach(function (el) {
    var sibs = el.parentNode ? $$(':scope > .rv', el.parentNode) : [el];
    var i = sibs.indexOf(el);
    if (i > 0) el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
  });
  function revealCheck() {
    if (!pending.length) return;
    var vh = w.innerHeight;
    pending = pending.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * (el.classList.contains('load') ? 0.94 : 0.92) && r.bottom > -40 || r.bottom < 0) { el.classList.add('in'); return false; }
      return true;
    });
  }

  /* ---------- images below the first screen: fetch right after load, so menu jumps never land on empty frames ---------- */
  function warmImages() { setTimeout(function () { $$('img[loading="lazy"]').forEach(function (i) { if (!i.closest('.strip')) i.loading = 'eager'; }); }, 600); }
  if (d.readyState === 'complete') warmImages(); else w.addEventListener('load', warmImages);

  /* ---------- hero scene ---------- */
  var stage = $('#stage'), scene = $('#scene'), truck = $('#truck'), hero = $('#top');
  var steps = $$('.route__steps li'), routeEl = $('#route'), playBtn = $('#playRoute');
  var st = { load: 0, route: 0, scroll: 0 }, lastCam = -1, moveT = 0;
  var JOURNEY = 2600;
  function drawScene() {
    if (!stage) return;
    var p = st.route + (1 - st.route) * st.scroll * 0.3;
    var cam = p * JOURNEY;
    if (Math.abs(cam - lastCam) > 0.05) {
      stage.style.setProperty('--cam', cam.toFixed(1));
      stage.style.setProperty('--p', p.toFixed(3));
      stage.style.setProperty('--dash', (-(cam % 160)).toFixed(1));
      if (lastCam >= 0) {
        truck.classList.add('is-moving');
        clearTimeout(moveT); moveT = setTimeout(function () { truck.classList.remove('is-moving'); }, 220);
      }
      lastCam = cam;
    }
    var rp = st.load * 0.5 + st.route * 0.5;
    routeEl.style.setProperty('--rp', rp.toFixed(3));
    steps.forEach(function (li, i) { li.classList.toggle('is-on', rp >= i * 0.25 - 0.004); });
  }
  function initScene() {
    if (!stage) return;
    var cargos = $$('.cargo', stage), tags = $$('.tag', stage), hoist = $('#hoist'), rope = $('#rope');
    var tops = [61, 95, 74.3, 83, 93], cx = [93, 191, 316, 418, 455];
    var g = w.gsap;
    if (!g || reduce) { stage.classList.add('is-static'); st.load = 1; drawScene(); }
    else {
      g.ticker.lagSmoothing(0);
      var tl = g.timeline({ delay: 0.35, onUpdate: drawScene });
      tl.to(st, { load: 0.3, duration: 0.6, ease: 'power1.out' }, 0);
      cargos.forEach(function (c, i) {
        var from = -(tops[i] + 40);
        tl.to(hoist, { '--hx': 1100 + cx[i] - 13, duration: 0.34, ease: 'power2.inOut' });
        tl.set(c, { opacity: 1, '--dy': from });
        tl.to(c, {
          '--dy': 0, duration: 0.58, ease: 'power2.inOut',
          onUpdate: function () {
            var dy = parseFloat(c.style.getPropertyValue('--dy')) || 0;
            rope.style.setProperty('--rl', Math.max(0, 264 + tops[i] + dy - 221).toFixed(1));
          }
        });
        tl.to(tags[i], { opacity: 1, duration: 0.3, ease: 'power1.out' }, '-=0.2');
        tl.to(st, { load: 0.5 + (i + 1) * 0.1, duration: 0.3 }, '<');
        tl.to(rope, { '--rl': 0, duration: 0.22, ease: 'power2.in' });
      });
      tl.to(hoist, { '--hx': 1120, duration: 0.6, ease: 'power2.inOut' });
      tl.to(tags[5], { opacity: 1, duration: 0.3 }, '<');
      tl.timeScale(1.9);
      st._tl = tl;
    }
    drawScene();
    var playing = false;
    function playRoute(auto) {
      if (playing) return;
      if (st._auto) { st._auto.kill(); st._auto = null; }
      if (st._tl) st._tl.progress(1);
      st.load = 1;
      if (!g || reduce) { st.route = st.route >= 1 ? 0 : 1; drawScene(); return; }
      playing = true; playBtn.classList.add('is-playing');
      g.fromTo(st, { route: 0 }, {
        route: 1, duration: 10, ease: 'power1.inOut', onUpdate: drawScene,
        onComplete: function () { playing = false; playBtn.classList.remove('is-playing'); }
      });
      if (!auto && w.innerWidth <= 860) goTo(hero);
    }
    if (playBtn) playBtn.addEventListener('click', function () { playRoute(false); });
    /* the loaded truck sets off by itself once, if the visitor is still on the first screen */
    if (st._tl) st._tl.eventCallback('onComplete', function () {
      st._auto = g.delayedCall(0.9, function () {
        st._auto = null;
        if (w.pageYOffset < 60 && !d.hidden && !d.body.classList.contains('menu-open')) playRoute(true);
      });
    });
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (en) { scene.classList.toggle('is-off', !en[0].isIntersecting); }).observe(scene);
    }
  }

  /* ---------- scroll-driven parts ---------- */
  var dirsList = $('#dirsList'), dirEls = $$('.dir'), stepsTrack = $('#stepsTrack'), mbar = $('#mbar'), heroBtns = $('.hero__btns');
  var whyList = $('#whyList'), whyLis = $$('#whyList li'), whyPhoto = $('.why__photo');
  var stepsList = $('.steps__list'), stepLis = $$('.steps__list li');
  var deals = $('#deals');
  if (deals) { var h = ''; for (var i = 0; i < 100; i++) h += '<i style="--i:' + i + '"></i>'; deals.innerHTML = h; }
  function onScroll() {
    var y = w.pageYOffset, vh = w.innerHeight;
    hdr.classList.toggle('is-solid', y > 24);
    if (hero) {
      var s = Math.min(1, Math.max(0, y / Math.max(1, hero.offsetHeight)));
      if (s !== st.scroll && w.innerWidth > 860) { st.scroll = s; drawScene(); }
    }
    if (dirsList) {
      var r = dirsList.getBoundingClientRect();
      var dp = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      dirsList.style.setProperty('--dp', dp.toFixed(3));
      dirEls.forEach(function (el) { var b = el.getBoundingClientRect(); el.classList.toggle('is-on', b.top + b.height / 2 < vh * 0.62); });
    }
    if (stepsTrack) {
      var q = stepsTrack.getBoundingClientRect();
      var sp = Math.min(1, Math.max(0, (vh * 0.85 - q.top) / (vh * 0.5)));
      stepsTrack.style.setProperty('--sp', sp.toFixed(3));
      stepsTrack.style.setProperty('--sx', (sp * q.width).toFixed(1));
      var narrow = !q.width, lb = stepsList.getBoundingClientRect();
      if (narrow) stepsList.style.setProperty('--mp', Math.min(1, Math.max(0, (vh * 0.7 - lb.top) / lb.height)).toFixed(3));
      stepLis.forEach(function (li, i) { li.classList.toggle('is-on', narrow ? li.getBoundingClientRect().top < vh * 0.66 : sp > i * 0.255 + 0.02); });
    }
    if (whyList) {
      var wb = whyList.getBoundingClientRect();
      var wp = Math.min(1, Math.max(0, (vh * 0.68 - wb.top - 50) / (wb.height - 100)));
      whyList.style.setProperty('--wp', wp.toFixed(3));
      whyPhoto.style.setProperty('--wy', Math.max(-1, Math.min(1, 0.5 - (wb.top + wb.height / 2) / vh)).toFixed(3));
      whyLis.forEach(function (li, i) { li.classList.toggle('is-on', wp > 0 && wp >= i / (whyLis.length - 1) - 0.03); });
    }
    if (mbar && heroBtns) mbar.classList.toggle('show', heroBtns.getBoundingClientRect().bottom < 0);
    revealCheck();
  }
  var ticking = false;
  w.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; onScroll(); }); } }, { passive: true });
  w.addEventListener('resize', onScroll);

  /* ---------- video ---------- */
  var vmodal = $('#vmodal'), vplayer = vmodal && $('video', vmodal);
  function closeVideo() {
    if (!vmodal || !vmodal.classList.contains('open')) return;
    vmodal.classList.remove('open'); vmodal.setAttribute('aria-hidden', 'true');
    vplayer.pause(); vplayer.removeAttribute('src'); vplayer.load();
    if (lenis) lenis.start();
  }
  if (vmodal) {
    vmodal.addEventListener('click', function (e) { if (e.target === vmodal || e.target.closest('.vmodal__x')) closeVideo(); });
    $$('.vid').forEach(function (fig) {
      var v = $('video', fig);
      v.addEventListener('playing', function () { fig.classList.add('is-live'); });
      $('.vid__play', fig).addEventListener('click', function () {
        vplayer.src = fig.getAttribute('data-full');
        vmodal.classList.add('open'); vmodal.setAttribute('aria-hidden', 'false');
        if (lenis) lenis.stop();
        var pr = vplayer.play(); if (pr && pr.catch) pr.catch(function () {});
      });
      if ('IntersectionObserver' in w && !reduce) {
        new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) {
            if (!v.getAttribute('src')) v.src = fig.getAttribute('data-loop');
            var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
          } else if (v.getAttribute('src')) { v.pause(); }
        }, { threshold: 0.45 }).observe(fig);
      }
    });
  }

  /* ---------- parts strip ---------- */
  $$('[data-strip]').forEach(function (box) {
    var row = box.querySelector('.strip__row'), btns = box.querySelectorAll('.strip__btn'), items = row.children;
    function pos(i) { return items[i].offsetLeft - items[0].offsetLeft; }
    function max() { return row.scrollWidth - row.clientWidth; }
    function sync() {
      btns[0].disabled = row.scrollLeft < 4;
      btns[1].disabled = row.scrollLeft > max() - 4;
      box.querySelector('.strip__nav').hidden = max() < 4;
    }
    function step(dir) {
      var x = row.scrollLeft, i, to = dir > 0 ? max() : 0;
      if (dir > 0) { for (i = 0; i < items.length; i++) if (pos(i) > x + 8) { to = pos(i); break; } }
      else { for (i = items.length - 1; i >= 0; i--) if (pos(i) < x - 8) { to = pos(i); break; } }
      row.scrollTo({ left: Math.min(to, max()), behavior: reduce ? 'auto' : 'smooth' });
    }
    btns[0].addEventListener('click', function () { step(-1); });
    btns[1].addEventListener('click', function () { step(1); });
    row.addEventListener('scroll', sync, { passive: true });
    w.addEventListener('resize', sync);
    sync();
  });

  /* ---------- form ---------- */
  var form = $('#form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim(), phone = form.elements.phone.value.trim(), msg = form.elements.message.value.trim();
    var err = $('#formErr'), ok = $('#formOk');
    var badN = !name, badP = phone.replace(/\D/g, '').length < 6;
    [[form.elements.name, badN], [form.elements.phone, badP]].forEach(function (p) {
      p[0].setAttribute('aria-invalid', String(p[1])); p[0].parentNode.classList.toggle('is-bad', p[1]);
    });
    if (badN || badP) { err.hidden = false; ok.hidden = true; (badN ? form.elements.name : form.elements.phone).focus(); return; }
    err.hidden = true; ok.hidden = false;
    var text = t('f.wa').replace('{name}', name).replace('{phone}', phone).replace('{message}', msg || '-');
    w.open(WA + encodeURIComponent(text), '_blank', 'noopener');
  });

  /* ---------- start ---------- */
  initScene();
  onScroll();
  w.addEventListener('load', function () { onScroll(); if (location.hash) { var el = d.getElementById(location.hash.slice(1)); if (el) setTimeout(function () { goTo(el); }, 60); } });
  setTimeout(revealCheck, 1500);
})();
