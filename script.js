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
  function revealRead(vh) {
    return pending.filter(function (el) {
      var r = el.getBoundingClientRect();
      return r.top < vh * (el.classList.contains('load') ? 0.94 : 0.92) && r.bottom > -40 || r.bottom < 0;
    });
  }
  function revealWrite(seen) {
    if (!seen.length) return;
    seen.forEach(function (el) { el.classList.add('in'); });
    pending = pending.filter(function (el) { return seen.indexOf(el) < 0; });
  }
  function revealCheck() { revealWrite(revealRead(w.innerHeight)); }

  /* ---------- images below the first screen: fetch right after load, so menu jumps never land on empty frames ---------- */
  function warmImages() { setTimeout(function () { $$('img[loading="lazy"]').forEach(function (i) { if (!i.closest('.strip')) i.loading = 'eager'; }); }, 600); }
  if (d.readyState === 'complete') warmImages(); else w.addEventListener('load', warmImages);

  /* ---------- cargo route under the first screen: runs once ---------- */
  var route = $('#route');
  if (route) {
    if (reduce) route.classList.add('is-run', 'is-static');
    else setTimeout(function () { route.classList.add('is-run'); }, 500);
  }

  /* looping drawings rest while they are off screen */
  if ('IntersectionObserver' in w) {
    var idle = new IntersectionObserver(function (en) {
      en.forEach(function (x) { x.target.classList.toggle('is-off', !x.isIntersecting); });
    }, { rootMargin: '80px 0px' });
    $$('.station, .paper__media, .vid').forEach(function (el) { idle.observe(el); });
  }

  /* ---------- scroll-driven parts ---------- */
  var dirsFill = $('#dirsFill'), stepsFill = $('#stepsFill'), stepsTruck = $('#stepsTruck'), whyImg = $('.why__photo img');
  var dirsList = $('#dirsList'), dirEls = $$('.dir'), stepsTrack = $('#stepsTrack'), mbar = $('#mbar'), heroBtns = $('.hero__btns');
  var whyList = $('#whyList'), whyLis = $$('#whyList li');
  var stepsList = $('.steps__list'), stepLis = $$('.steps__list li');
  var deals = $('#deals');
  if (deals) { var h = ''; for (var i = 0; i < 100; i++) h += '<i style="--i:' + i + '"></i>'; deals.innerHTML = h; }
  function clamp01(v) { return Math.min(1, Math.max(0, v)); }
  function rect(el) { return el.getBoundingClientRect(); }
  function onScroll() {
    /* all measurements first, all changes after: no forced layout in between */
    var y = w.pageYOffset, vh = w.innerHeight;
    var r = dirsList && rect(dirsList), dirR = dirsList ? dirEls.map(rect) : [];
    var q = stepsTrack && rect(stepsTrack), narrow = q && !q.width, lb = narrow && rect(stepsList), stepR = narrow ? stepLis.map(rect) : [];
    var wb = whyList && rect(whyList), bb = mbar && heroBtns && rect(heroBtns);
    var seen = revealRead(vh);

    hdr.classList.toggle('is-solid', y > 24);
    if (r) {
      dirsFill.style.transform = 'scaleY(' + clamp01((vh * 0.6 - r.top) / r.height).toFixed(4) + ')';
      dirEls.forEach(function (el, i) { el.classList.toggle('is-on', dirR[i].top + dirR[i].height / 2 < vh * 0.62); });
    }
    if (q) {
      var sp = clamp01((vh * 0.85 - q.top) / (vh * 0.5));
      if (narrow) stepsList.style.setProperty('--mp', clamp01((vh * 0.7 - lb.top) / lb.height).toFixed(3));
      else {
        stepsFill.style.transform = 'scaleX(' + sp.toFixed(4) + ')';
        stepsTruck.style.transform = 'translate3d(' + (sp * q.width - 84).toFixed(1) + 'px,0,0)';
      }
      stepLis.forEach(function (li, i) { li.classList.toggle('is-on', narrow ? stepR[i].top < vh * 0.66 : sp > i * 0.255 + 0.02); });
    }
    if (wb) {
      var wp = clamp01((vh * 0.68 - wb.top - 50) / (wb.height - 100));
      whyList.style.setProperty('--wp', wp.toFixed(3));
      whyImg.style.transform = 'translate3d(0,' + (Math.max(-1, Math.min(1, 0.5 - (wb.top + wb.height / 2) / vh)) * 6).toFixed(2) + '%,0)';
      whyLis.forEach(function (li, i) { li.classList.toggle('is-on', wp > 0 && wp >= i / (whyLis.length - 1) - 0.03); });
    }
    if (bb) mbar.classList.toggle('show', bb.bottom < 0);
    revealWrite(seen);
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
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) {
            if (!v.getAttribute('src')) v.src = fig.getAttribute('data-loop');
            var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
          } else if (v.getAttribute('src')) { v.pause(); }
        }, { threshold: 0.3 });
        /* posters and text first, video after the page has loaded */
        if (d.readyState === 'complete') io.observe(fig); else w.addEventListener('load', function () { io.observe(fig); });
      }
    });
  }

  /* ---------- silent clips: load and play only while visible ---------- */
  $$('[data-clip]').forEach(function (box) {
    var v = $('video', box), src = box.getAttribute('data-clip');
    v.muted = true;
    v.addEventListener('playing', function () { box.classList.add('is-live'); });
    if (reduce || !('IntersectionObserver' in w)) return;
    var io = new IntersectionObserver(function (en) {
      if (en[en.length - 1].isIntersecting) {
        if (!v.getAttribute('src')) v.src = src;
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      } else if (v.getAttribute('src')) v.pause();
    }, { threshold: 0.35 });
    io.observe(box);
  });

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
  onScroll();
  w.addEventListener('load', function () { onScroll(); if (location.hash) { var el = d.getElementById(location.hash.slice(1)); if (el) setTimeout(function () { goTo(el); }, 60); } });
  setTimeout(revealCheck, 1500);
})();
