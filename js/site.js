/**
 * VoltMind AI — site behaviour (design system v2)
 *
 * Loaded by every redesigned page. Each module looks for its own markup and
 * does nothing when it is absent, so one file serves the homepage (hero film,
 * industry explorer, calculator) and the inner pages (contact form, etc.).
 *
 * Everything here is an enhancement: the page reads and works without it.
 * Motion only runs when <html> has the "motion" class, which the inline head
 * script sets unless the visitor prefers reduced motion.
 */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement;
  var motion = root.classList.contains('motion');
  var finePointer = !!(window.matchMedia && matchMedia('(pointer: fine)').matches);

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

  // ---------------------------------------------------------------------------
  // Scroll plumbing: one rAF-throttled pass shared by every scroll-linked piece
  // ---------------------------------------------------------------------------
  var scrollSubs = [], scrollQueued = false;
  function runScroll() {
    scrollQueued = false;
    var y = window.scrollY || window.pageYOffset, vh = window.innerHeight;
    for (var i = 0; i < scrollSubs.length; i++) scrollSubs[i](y, vh);
  }
  function queueScroll() { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(runScroll); } }
  window.addEventListener('scroll', queueScroll, { passive: true });
  window.addEventListener('resize', queueScroll);

  // Smooth scrolling (Lenis, from a CDN). Optional: skipped if it failed to load.
  // Created in enhance(), after the first paint.
  var lenis = null;

  // ---------------------------------------------------------------------------
  // Header + mobile menu
  // ---------------------------------------------------------------------------
  var header = $('#siteHeader'), navToggle = $('.nav-toggle'), nav = $('#siteNav');
  if (header) scrollSubs.push(function (y) { header.classList.toggle('is-scrolled', y > 24); });

  function setNav(open) {
    root.classList.toggle('nav-open', open);
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  }
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () { setNav(!root.classList.contains('nav-open')); });
    doc.addEventListener('keydown', function (e) {
      if (!root.classList.contains('nav-open')) return;
      if (e.key === 'Escape') { setNav(false); navToggle.focus(); return; }
      if (e.key !== 'Tab') return;
      // keep focus inside the header while the menu covers the page
      var items = $$('a[href], button', header).filter(function (el) { return el.offsetParent !== null; });
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1040) setNav(false); });
  }

  // In-page links: smooth scroll, then move focus so keyboard users land there too
  doc.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var id = link.getAttribute('href').slice(1);
    var target = id ? doc.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    setNav(false);
    var offset = -((header ? header.offsetHeight : 0) + 12);
    if (lenis) lenis.scrollTo(target, { offset: offset, duration: 1.4 });
    else target.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'start' });
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    if (history.replaceState) history.replaceState(null, '', '#' + id);
  });

  // ===========================================================================
  // Everything below is deferred until the first frame is on screen, so none of
  // it can delay the headline.
  // ===========================================================================
  function enhance() {

  // Arriving on a #fragment (for example index.html#roi from another page): once
  // everything is set up, make sure the target is still where the browser put it.
  var touched = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (type) {
    window.addEventListener(type, function () { touched = true; }, { passive: true, once: true });
  });
  function realign() {
    var id = window.location.hash ? window.location.hash.slice(1) : '';
    var target = id ? doc.getElementById(id) : null;
    if (!target || touched) return;
    var want = (header ? header.offsetHeight : 0) + 16, top = target.getBoundingClientRect().top;
    if (Math.abs(top - want) > 24) window.scrollTo(0, (window.scrollY || window.pageYOffset) + top - want);
  }

  // Each piece below runs in its own task, so no single start-up task is long.
  var queue = [];
  function later(fn) { queue.push(fn); }

  // Lenis loads async from a CDN so a slow CDN can never hold up this file.
  // Start it now if it is here, or when it arrives.
  function initLenis() {
    if (lenis || !motion || typeof window.Lenis !== 'function') return;
    try {
      lenis = new window.Lenis({ autoRaf: true, lerp: 0.11, wheelMultiplier: 1, anchors: false });
    } catch (e) { lenis = null; }
  }
  initLenis();
  var lenisTag = doc.getElementById('lenis-js');
  if (!lenis && lenisTag) lenisTag.addEventListener('load', initLenis);

  // ---------------------------------------------------------------------------
  // Hero scene
  // ---------------------------------------------------------------------------
  later(function hero() {
    var section = $('.hero'), stage = $('.hero__stage'), canvas = $('.hero__canvas');
    if (!section || !stage) return;
    // If the scene script did not load, fall back to the static layout rather than a pinned, empty stage.
    if (!window.VMHero) { root.classList.remove('motion'); return; }

    if (!motion) {
      // Static stacked states: one still frame per caption, drawn when it nears the viewport
      var stills = $$('.hero__still');
      var drawStill = function (c) { try { window.VMHero.still(c, parseFloat(c.getAttribute('data-still')) || 0); } catch (e) {} };
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { if (en.isIntersecting) { drawStill(en.target); io.unobserve(en.target); } });
        }, { rootMargin: '300px' });
        stills.forEach(function (c) { io.observe(c); });
      } else { stills.forEach(drawStill); }
      return;
    }

    var copy = $('[data-hero-copy]', stage), cue = $('[data-hero-cue]', stage), hud = $('[data-hud]', stage);
    var captions = $$('.hero__caption', stage);
    var hudWaiting = $('[data-hud-waiting]', stage), hudHandled = $('[data-hud-handled]', stage), hudFill = $('[data-hud-fill]', stage);
    var rail = $('[data-hero-rail]', stage), railNum = $('[data-hero-step]', stage), railDots = rail ? $$('li', rail) : [], railStep = -1;
    // [fade-in start, fade-in end, fade-out start, fade-out end] in scroll progress
    var windows = [[0.15, 0.19, 0.29, 0.33], [0.36, 0.40, 0.52, 0.56], [0.58, 0.62, 0.78, 0.82], [0.85, 0.89, 2, 3]];
    var lastP = -1;

    function paint(p) {
      if (Math.abs(p - lastP) < 0.0004) return;
      lastP = p;
      var o = 1 - smooth(0.06, 0.15, p);
      copy.style.opacity = o.toFixed(3);
      copy.style.transform = 'translate3d(0,' + (-p * 260).toFixed(1) + 'px,0)';
      copy.style.visibility = o < 0.02 ? 'hidden' : 'visible';
      if (cue) cue.style.opacity = (1 - smooth(0.01, 0.05, p)).toFixed(3);
      if (hud) hud.style.opacity = smooth(0.14, 0.2, p).toFixed(3);
      if (rail) {
        rail.style.opacity = smooth(0.1, 0.16, p).toFixed(3);
        rail.classList.toggle('is-end', p > 0.86);
        var step = p < windows[1][0] ? 0 : p < windows[2][0] ? 1 : p < windows[3][0] ? 2 : 3;
        if (step !== railStep) {
          railStep = step;
          if (railNum) railNum.textContent = String(step + 1);
          railDots.forEach(function (d, i) { d.classList.toggle('is-active', i === step); d.classList.toggle('is-done', i < step); });
        }
      }
      for (var i = 0; i < captions.length; i++) {
        var w = windows[i], a = smooth(w[0], w[1], p), b = smooth(w[2], w[3], p), op = a * (1 - b);
        var el = captions[i];
        el.style.opacity = op.toFixed(3);
        el.style.transform = 'translate3d(0,' + ((1 - a) * 18 - b * 18).toFixed(1) + 'px,0)';
        el.classList.toggle('is-live', op > 0.03);
      }
    }

    // Captions stay in the accessibility tree while faded out. If keyboard focus
    // lands inside one, scroll the film to the moment that caption is on screen.
    captions.forEach(function (el, i) {
      el.addEventListener('focusin', function () {
        if (el.classList.contains('is-live')) return;
        var dist = (section.offsetHeight - stage.offsetHeight) * 0.95;
        var y = section.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) + dist * (windows[i][1] + 0.03);
        if (lenis) lenis.scrollTo(y, { duration: 1 }); else window.scrollTo(0, y);
      });
    });

    // The cue is a button: clicking it plays the film up to the first step.
    if (cue) cue.addEventListener('click', function () {
      var dist = (section.offsetHeight - stage.offsetHeight) * 0.95;
      var y = section.getBoundingClientRect().top + (window.scrollY || window.pageYOffset) + dist * (windows[0][1] + 0.03);
      if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else window.scrollTo({ top: y, behavior: 'smooth' });
    });

    function progress() {
      var rect = section.getBoundingClientRect();
      var dist = (section.offsetHeight - stage.offsetHeight) * 0.95;   // hold the last frame briefly
      return dist > 0 ? clamp(-rect.top / dist, 0, 1) : 0;
    }

    // The poster image is already on screen. Build the live scene only after the
    // first paint, and after Inter has loaded (the cards carry text), so start-up
    // never delays the headline.
    var booted = false, fontsLate = false;
    // If the scene cannot start or throws while drawing, drop back to the static
    // layout instead of leaving a tall pinned section with nothing in it.
    function fallback(err) {
      root.classList.remove('motion');
      if (window.console && err) console.warn('Hero scene unavailable, showing the static version.', err);
      $$('.hero__still').forEach(function (c) { try { window.VMHero.still(c, parseFloat(c.getAttribute('data-still')) || 0); } catch (e) {} });
      [copy].concat(captions).forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; el.style.visibility = ''; });
      queueScroll();
    }
    function boot() {
      if (booted) return;
      booted = true;
      if (window.performance && performance.mark) performance.mark('vm-hero-boot');
      try { window.VMHero.prepare(function () { try { start(); } catch (err) { fallback(err); } }); }
      catch (err) { fallback(err); }
    }
    function start() {
      var scene = window.VMHero.create(canvas, {
        onReady: function () { canvas.classList.add('is-ready'); },
        onError: fallback,
        onFrame: paint,
        onStats: function (handled, total) {
          if (hudWaiting) hudWaiting.textContent = String(total - handled);
          if (hudHandled) hudHandled.textContent = String(handled);
          if (hudFill) hudFill.style.transform = 'scaleX(' + (handled / total).toFixed(3) + ')';
        }
      });
      var first = true;
      scrollSubs.push(function () { scene.setProgress(progress(), first); first = false; });

      var visible = true;
      var sync = function () { if (visible && !doc.hidden) scene.start(); else scene.stop(); };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; sync(); }).observe(section);
      }
      doc.addEventListener('visibilitychange', sync);
      var rt = 0;
      window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { scene.resize(); lastP = -1; }, 120); });
      if (fontsLate && doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { scene.rebuildSprites(); });
      sync();
      queueScroll();
      window.__vmHero = scene;   // exposed for measurement only
      if (window.performance && performance.mark) performance.mark('vm-hero-ready');
    }
    if (doc.fonts && doc.fonts.ready && doc.fonts.status !== 'loaded') {
      doc.fonts.ready.then(function () { setTimeout(boot, 0); });
      setTimeout(function () { fontsLate = !booted; boot(); }, 1800);
    } else { setTimeout(boot, 0); }
  });

  // ---------------------------------------------------------------------------
  // Statement: words light up as the paragraph crosses the viewport
  // ---------------------------------------------------------------------------
  later(function words() {
    var el = $('[data-reveal-words]');
    if (!el || !motion) return;
    var parts = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    var spans = parts.map(function (word, i) {
      var s = doc.createElement('span');
      s.className = 'w'; s.textContent = word;
      el.appendChild(s);
      if (i < parts.length - 1) el.appendChild(doc.createTextNode(' '));
      return s;
    });
    el.classList.add('is-split');
    var shown = -1;
    scrollSubs.push(function (y, vh) {
      var r = el.getBoundingClientRect();
      if (r.top > vh * 1.2 || r.bottom < -vh * 0.5) return;
      var p = clamp((vh * 0.88 - r.top) / (vh * 0.5 + r.height * 0.7), 0, 1);
      var n = Math.round(p * spans.length);
      if (n === shown) return;
      shown = n;
      for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('is-on', i < n);
    });
  });

  // ---------------------------------------------------------------------------
  // Industries: tabs + scripted example workflow
  // ---------------------------------------------------------------------------
  function playFlow(flow) {
    if (!flow || !motion) return;
    var steps = $$('.flow__step', flow), i = 0;
    clearTimeout(flow._timer);
    flow.classList.add('is-playing');
    steps.forEach(function (s) { s.classList.remove('is-active'); s.classList.add('is-pending'); });
    (function next() {
      if (i > 0) steps[i - 1].classList.remove('is-active');
      if (i >= steps.length) { flow.classList.remove('is-playing'); return; }
      steps[i].classList.remove('is-pending');
      steps[i].classList.add('is-active');
      i++;
      flow._timer = setTimeout(next, 1150);
    })();
  }

  later(function tabs() { $$('[data-tabs]').forEach(function (wrap) {
    var list = $('[data-tablist]', wrap), tabs = $$('[data-tab]', wrap), panels = $$('[data-panel]', wrap);
    if (!list || !tabs.length) return;
    var current = 0, seen = false;
    list.setAttribute('role', 'tablist');
    tabs.forEach(function (tab, i) {
      var name = tab.getAttribute('data-tab'), panel = panels[i];
      tab.setAttribute('role', 'tab'); tab.id = 'tab-' + name; tab.setAttribute('aria-controls', 'panel-' + name);
      panel.setAttribute('role', 'tabpanel'); panel.id = 'panel-' + name; panel.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', function () { select(i, false, true); });
    });
    function select(i, focus, play) {
      current = i;
      tabs.forEach(function (tab, k) {
        var on = k === i;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
      if (tabs[i].scrollIntoView && list.scrollWidth > list.clientWidth) {
        list.scrollTo({ left: tabs[i].offsetLeft - 20, behavior: motion ? 'smooth' : 'auto' });
      }
      if (play && seen) playFlow($('[data-flow]', panels[i]));
    }
    list.addEventListener('keydown', function (e) {
      var n = tabs.length, k = e.key, to = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') to = (current + 1) % n;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') to = (current - 1 + n) % n;
      else if (k === 'Home') to = 0;
      else if (k === 'End') to = n - 1;
      if (to < 0) return;
      e.preventDefault();
      select(to, true, true);
    });
    select(0, false, false);
    wrap.classList.add('is-ready');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        seen = true; io.disconnect();
        playFlow($('[data-flow]', panels[current]));
      }, { threshold: 0.35 });
      io.observe($('.industries__panels', wrap) || wrap);
    } else { seen = true; }
  }); });
  $$('[data-flow-replay]').forEach(function (btn) {
    btn.addEventListener('click', function () { playFlow(btn.closest('[data-flow]')); });
  });

  // ---------------------------------------------------------------------------
  // ROI calculator
  // ---------------------------------------------------------------------------
  later(function roi() {
    var wrap = $('[data-roi]');
    if (!wrap) return;
    var WEEKS = 50;
    var ins = {}, outs = {};
    $$('[data-roi-in]', wrap).forEach(function (el) { ins[el.getAttribute('data-roi-in')] = el; });
    $$('[data-roi-out]', wrap).forEach(function (el) { outs[el.getAttribute('data-roi-out')] = el; });
    var figure = $('[data-roi-savings]', wrap), hoursEl = $('[data-roi-hours-saved]', wrap);
    var formula = $('[data-roi-formula]', wrap), link = $('[data-roi-link]', wrap), live = $('[data-roi-live]', wrap);
    var detail = $('[data-roi-detail]', wrap);
    var nf = new Intl.NumberFormat('en-US');
    var shown = { savings: 0, hours: 0 }, tween = 0, liveTimer = 0, primed = false;

    function read() {
      var v = {};
      for (var k in ins) v[k] = clamp(parseFloat(ins[k].value) || 0, parseFloat(ins[k].min), parseFloat(ins[k].max));
      v.hoursSaved = Math.round(v.people * v.hours * WEEKS * v.share / 100);
      v.savings = Math.round(v.people * v.hours * WEEKS * v.rate * v.share / 100);
      return v;
    }
    function show(s, h) {
      figure.textContent = '$' + nf.format(Math.round(s));
      hoursEl.textContent = nf.format(Math.round(h));
    }
    function update() {
      var v = read();
      for (var k in ins) {
        var el = ins[k], min = parseFloat(el.min), max = parseFloat(el.max);
        el.style.setProperty('--fill', ((v[k] - min) / (max - min) * 100).toFixed(2) + '%');
      }
      outs.people.textContent = nf.format(v.people);
      outs.hours.textContent = nf.format(v.hours);
      outs.rate.textContent = '$' + nf.format(v.rate);
      outs.share.textContent = v.share + '%';
      formula.textContent = v.people + (v.people === 1 ? ' person' : ' people') + ' × ' + v.hours + (v.hours === 1 ? ' hour' : ' hours') +
        ' × ' + WEEKS + ' weeks × $' + v.rate + ' × ' + v.share + '%';
      link.href = 'contact.html?source=roi-calculator&people=' + v.people + '&hours=' + v.hours + '&rate=' + v.rate + '&share=' + v.share;
      // same format js/estimate-core.js reads (f=1, one task row: people-hours-rate-from%-to%)
      if (detail) detail.href = 'savings-estimator.html#f=1&t=' + [v.people, v.hours, v.rate, v.share, v.share].join('-');

      cancelAnimationFrame(tween);
      if (!motion || !primed) { shown.savings = v.savings; shown.hours = v.hoursSaved; show(v.savings, v.hoursSaved); }
      else {
        var from = { s: shown.savings, h: shown.hours }, t0 = performance.now();
        (function step(now) {
          var t = clamp((now - t0) / 420, 0, 1), e = 1 - Math.pow(1 - t, 3);
          shown.savings = from.s + (v.savings - from.s) * e; shown.hours = from.h + (v.hoursSaved - from.h) * e;
          show(shown.savings, shown.hours);
          if (t < 1) tween = requestAnimationFrame(step);
        })(t0);
      }
      primed = true;
      if (live) {
        clearTimeout(liveTimer);
        liveTimer = setTimeout(function () {
          live.textContent = 'Estimated ' + '$' + nf.format(v.savings) + ' per year and ' + nf.format(v.hoursSaved) + ' hours handed back.';
        }, 700);
      }
    }
    for (var k in ins) ins[k].addEventListener('input', update);
    update();
    if (live) { clearTimeout(liveTimer); }

    // count up from zero the first time the result scrolls into view
    if (motion && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        shown.savings = 0; shown.hours = 0;
        update();
      }, { threshold: 0.6 });
      io.observe(figure);
    }
  });

  // ---------------------------------------------------------------------------
  // Bento: cursor spotlight
  // ---------------------------------------------------------------------------
  if (finePointer) {
    $$('[data-spotlight]').forEach(function (grid) {
      var cells = $$('.bento__cell', grid), queued = false, px = 0, py = 0;
      grid.addEventListener('pointermove', function (e) {
        px = e.clientX; py = e.clientY;
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          cells.forEach(function (cell) {
            var r = cell.getBoundingClientRect();
            cell.style.setProperty('--mx', (px - r.left).toFixed(0) + 'px');
            cell.style.setProperty('--my', (py - r.top).toFixed(0) + 'px');
          });
        });
      }, { passive: true });
      grid.addEventListener('pointerenter', function () { grid.classList.add('bento--lit'); });
      grid.addEventListener('pointerleave', function () { grid.classList.remove('bento--lit'); });
    });
  }

  // ---------------------------------------------------------------------------
  // Process: pinned on large screens, a plain list everywhere else
  // ---------------------------------------------------------------------------
  later(function process() {
    var section = $('.process');
    if (!section || !motion) return;
    var steps = $$('.process__step', section), visual = $('[data-process-visual]', section), bar = $('[data-process-progress]', section);
    var hint = $('[data-process-hint]', section);
    var mq = matchMedia('(min-width: 960px) and (min-height: 640px)');
    var active = -1;
    scrollSubs.push(function (y, vh) {
      if (!mq.matches) return;
      var r = section.getBoundingClientRect(), total = section.offsetHeight - vh;
      if (r.top > vh || r.bottom < 0 || total <= 0) return;
      var p = clamp(-r.top / total, 0, 1);
      var idx = Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999));
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (idx === active) return;
      active = idx;
      steps.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); s.classList.toggle('is-done', i < idx); });
      if (visual) visual.setAttribute('data-active', String(idx));
      if (hint) hint.classList.toggle('is-hidden', idx === steps.length - 1);
    });
  });

  // ---------------------------------------------------------------------------
  // Stack marquee
  // ---------------------------------------------------------------------------
  $$('[data-marquee]').forEach(function (m) {
    if (!motion) return;
    var track = $('.marquee__track', m);
    if (!track) return;
    $$('li', track).forEach(function (li) {
      var clone = li.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    m.classList.add('is-running');
  });

  // ---------------------------------------------------------------------------
  // Magnetic buttons (fine pointers only)
  // ---------------------------------------------------------------------------
  if (motion && finePointer) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        el.style.transition = 'transform 0.12s ease-out, background-color 0.2s ease, box-shadow 0.2s ease';
        el.style.transform = 'translate3d(' + (dx * 7).toFixed(1) + 'px,' + (dy * 5).toFixed(1) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform 0.5s cubic-bezier(0.2, 1.4, 0.4, 1), background-color 0.2s ease, box-shadow 0.2s ease';
        el.style.transform = '';
      });
    });
  }

  // ---------------------------------------------------------------------------
  // Forms -> /api/lead (same contract as js/main.js; see api/lead.js)
  // ---------------------------------------------------------------------------
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var FALLBACK = 'We could not send that. Please email info@voltmindai.co or call (615) 549-7229.';

  // Resolves only when the server confirms the lead was actually delivered.
  function submitLead(formType, payload) {
    var body = { formType: formType };
    for (var k in payload) body[k] = payload[k];
    return fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data.success) throw new Error(data.error || FALLBACK);
        return data;
      });
    }, function () { throw new Error(FALLBACK); });
  }
  function setStatus(el, message, type) {
    if (!el) return;
    el.textContent = message || '';
    el.classList.toggle('is-error', type === 'error');
    el.classList.toggle('is-success', type === 'success');
  }
  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn._label = btn.textContent; btn.textContent = label; btn.disabled = true; }
    else { btn.textContent = btn._label || btn.textContent; btn.disabled = false; }
  }
  function invalid(field, status, message) {
    field.setAttribute('aria-invalid', 'true');
    setStatus(status, message, 'error');
    field.focus();
    field.addEventListener('input', function clear() { field.removeAttribute('aria-invalid'); field.removeEventListener('input', clear); });
    return null;
  }

  later(function leadMagnet() {
    var form = $('#leadMagnetForm');
    if (!form) return;
    var status = $('#leadMagnetStatus'), btn = $('button[type="submit"]', form);
    var f = { name: $('#lead-name'), email: $('#lead-email'), company: $('#lead-company'), employees: $('#lead-employees'), privacy: $('#lead-privacy'), website: $('[name="website"]', form) };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {
        name: f.name.value.trim(), email: f.email.value.trim(), company: f.company.value.trim(),
        employees: f.employees.value, privacy: f.privacy.checked, website: f.website ? f.website.value : ''
      };
      if (!data.name) return invalid(f.name, status, 'Enter your name.');
      if (!EMAIL_RE.test(data.email)) return invalid(f.email, status, 'Enter a valid email address, like name@company.com.');
      if (!data.company) return invalid(f.company, status, 'Enter your company name.');
      if (!data.privacy) return invalid(f.privacy, status, 'Tick the box to agree before requesting the assessment.');
      setStatus(status, '', null);
      busy(btn, true, 'Sending…');
      submitLead('lead-magnet', data).then(function () {
        form.reset();
        var done = doc.createElement('div');
        done.className = 'form__done'; done.tabIndex = -1;
        var h = doc.createElement('h3'); h.className = 'form__done-title'; h.textContent = 'Request received.';
        var p = doc.createElement('p'); p.textContent = 'We will send your assessment to ' + data.email + '.';
        done.appendChild(h); done.appendChild(p);
        $$(':scope > *', form).forEach(function (child) { child.hidden = true; });
        form.appendChild(done);
        done.setAttribute('role', 'status');
        done.focus();
      }).catch(function (err) {
        setStatus(status, err.message, 'error');
      }).then(function () { busy(btn, false); });
    });
  });

  // Newsletter forms: the footer on every page, plus the one on the resources page.
  later(function newsletter() {
    $$('form[data-newsletter]').forEach(function (form) {
      var status = $('.form__status', form), btn = $('button[type="submit"]', form);
      var email = $('[name="email"]', form), name = $('[name="name"]', form), consent = $('[name="privacy"]', form), hp = $('[name="website"]', form);
      if (!email) return;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var value = email.value.trim();
        if (!EMAIL_RE.test(value)) return invalid(email, status, 'Enter a valid email address.');
        if (consent && !consent.checked) return invalid(consent, status, 'Tick the box to agree before subscribing.');
        setStatus(status, '', null);
        busy(btn, true, 'Subscribing…');
        // Without a checkbox, pressing Subscribe is the opt-in; the consent line sits under the field.
        var payload = {};
        if (name) payload.name = name.value.trim();
        payload.email = value; payload.privacy = true; payload.website = hp ? hp.value : '';
        submitLead('newsletter', payload).then(function () {
          form.reset();
          setStatus(status, 'You are subscribed.', 'success');
        }).catch(function (err) {
          setStatus(status, err.message, 'error');
        }).then(function () { busy(btn, false); });
      });
    });
  });

  // Contact page form. Field ids and names match api/lead.js ("contact").
  later(function contact() {
    var form = $('#contactForm');
    if (!form) return;
    var status = $('#contactStatus'), btn = $('button[type="submit"]', form);
    var f = {};
    ['firstname', 'lastname', 'email', 'phone', 'company', 'industry', 'interest', 'budget', 'message', 'privacy'].forEach(function (k) { f[k] = $('#contact-' + k); });
    var hp = $('[name="website"]', form);

    // Arriving from the savings calculator: contact.html?source=roi-calculator&people=5&hours=8&rate=35&share=40
    // Values are range-checked numbers and only ever written to .value.
    (function prefill() {
      if (!f.message || f.message.value || !window.URLSearchParams) return;
      var q = new URLSearchParams(window.location.search);
      if (q.get('source') === 'savings-estimator') return fromEstimator();
      if (q.get('source') !== 'roi-calculator') return;
      function num(key, min, max) { var n = Number(q.get(key)); return isFinite(n) && n >= min && n <= max ? Math.round(n) : null; }
      var people = num('people', 1, 200), hours = num('hours', 1, 40), rate = num('rate', 15, 200), share = num('share', 10, 90);
      if (people === null || hours === null || rate === null || share === null) return;
      var hoursSaved = Math.round(people * hours * 50 * share / 100), savings = Math.round(people * hours * 50 * rate * share / 100);
      f.message.value = 'From the savings calculator: ' + people + (people === 1 ? ' person' : ' people') + ' spending ' + hours +
        ' hours a week on repetitive tasks at about $' + rate + ' an hour, with ' + share + '% handled by AI. Estimate: $' +
        savings.toLocaleString('en-US') + ' and ' + hoursSaved.toLocaleString('en-US') + ' hours per year. I would like a plan for these numbers.';
    })();

    // Arriving from the savings estimator: numbers only (see js/estimate-core.js), rebuilt and re-checked here.
    function fromEstimator() {
      var E = window.VMEstimate;
      var st = E && E.decode(window.location.search);
      if (!st) return;
      var r = E.estimate(st), usd = function (x) { return '$' + Math.round(x).toLocaleString('en-US'); };
      var span = function (a, b, f) { return Math.round(a) === Math.round(b) ? f(a) : f(a) + ' to ' + f(b); };
      var lines = ['From the savings estimator (' + st.weeks + ' working weeks a year):'];
      st.rows.forEach(function (row, i) {
        if (!(row.people > 0 && row.hours > 0 && row.rate > 0)) return;
        lines.push('- Task ' + (i + 1) + ': ' + row.people + ' people x ' + row.hours + ' h/week at $' + row.rate + '/h, AI share ' + (row.lo === row.hi ? row.lo : row.lo + '-' + row.hi) + '%');
      });
      if (r.errorsYear > 0) lines.push('- Mistakes: ' + st.errors.count + '/month at $' + st.errors.cost + ' each, prevented ' + st.errors.lo + '-' + st.errors.hi + '%');
      if (r.hasCosts) lines.push('- Costs entered: ' + usd(st.build || 0) + ' setup, ' + usd(st.monthly || 0) + '/month');
      lines.push('Estimate: ' + span(r.low.savings, r.high.savings, usd) + ' per year.');
      lines.push('I would like a plan for these numbers.');
      f.message.value = lines.join('\n');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {
        firstname: f.firstname.value.trim(), lastname: f.lastname.value.trim(), email: f.email.value.trim(),
        phone: f.phone.value.trim(), company: f.company.value.trim(), industry: f.industry.value,
        interest: f.interest.value, budget: f.budget.value, message: f.message.value.trim(),
        privacy: f.privacy.checked, website: hp ? hp.value : ''
      };
      if (!data.firstname) return invalid(f.firstname, status, 'Enter your first name.');
      if (!data.lastname) return invalid(f.lastname, status, 'Enter your last name.');
      if (!EMAIL_RE.test(data.email)) return invalid(f.email, status, 'Enter a valid email address, like name@company.com.');
      if (data.phone && !/^[\d\s\-()+.]+$/.test(data.phone)) return invalid(f.phone, status, 'Enter a phone number using digits only, or leave it blank.');
      if (!data.company) return invalid(f.company, status, 'Enter your company name.');
      if (!data.interest) return invalid(f.interest, status, 'Choose what you are interested in.');
      if (!data.message) return invalid(f.message, status, 'Tell us a little about the work you have in mind.');
      if (!data.privacy) return invalid(f.privacy, status, 'Tick the box to agree before sending.');
      setStatus(status, '', null);
      busy(btn, true, 'Sending…');
      submitLead('contact', data).then(function () {
        form.reset();
        var done = doc.createElement('div');
        done.className = 'form__done'; done.tabIndex = -1; done.setAttribute('role', 'status');
        var h = doc.createElement('h3'); h.className = 'form__done-title'; h.textContent = 'Message sent.';
        var p = doc.createElement('p'); p.textContent = 'Thank you. We will reply to ' + data.email + '.';
        done.appendChild(h); done.appendChild(p);
        $$(':scope > *', form).forEach(function (child) { child.hidden = true; });
        form.appendChild(done);
        done.focus();
      }).catch(function (err) {
        setStatus(status, err.message, 'error');
      }).then(function () { busy(btn, false); });
    });
  });

  // Small API for page-specific scripts (js/ai-assessment.js).
  window.VMSite = { submitLead: submitLead, setStatus: setStatus, busy: busy, invalid: invalid, EMAIL_RE: EMAIL_RE };

  (function drain() {
    var fn = queue.shift();
    if (!fn) { realign(); queueScroll(); return; }
    try { fn(); } catch (err) { if (window.console) console.error(err); }
    setTimeout(drain, 0);
  })();
  }   // end enhance()

  queueScroll();
  // Run after the first paint. The timer is a backstop for browsers that delay
  // animation frames (background tabs, some headless modes).
  var enhanced = false;
  function go() { if (enhanced) return; enhanced = true; enhance(); }
  if (doc.visibilityState === 'hidden') setTimeout(go, 0);
  else { requestAnimationFrame(function () { setTimeout(go, 0); }); setTimeout(go, 300); }
})();
