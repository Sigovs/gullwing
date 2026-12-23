/*!
 * Holiday popup — Gullwing Motor Cars (Dec 24–27, 2026 closure)
 * Drop-in: assets/js/holiday-popup.js, enqueued with defer (see HANDOFF.md).
 * Vanilla JS, no dependencies (does not need jQuery at parse time).
 *
 * - Opens 800 ms after load, once per browser session (sessionStorage).
 * - Closes on ×, "Got it", backdrop click, Esc. Focus is trapped while open
 *   and returned to where it was on close.
 * - Light snowfall on a <canvas> inside the card only; skipped entirely under
 *   prefers-reduced-motion (the popup itself still shows).
 * - Never opens on/after 2026-12-28 00:00 America/New_York. The PHP partial has
 *   the same guard server-side; this one covers full-page caches.
 */
(function () {
  var END = Date.UTC(2026, 11, 28, 5, 0, 0); // 2026-12-28 00:00 EST (UTC-5)
  var KEY = 'holidayPop2026Seen';
  var pop = document.getElementById('holidayPop');
  if (!pop || Date.now() >= END) return;
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}

  var card = pop.querySelector('.holiday-pop__card');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lastFocus = null, raf = null, onResize = null;

  function focusables() { return [].slice.call(card.querySelectorAll('button')); }

  function onKey(e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {
      var f = focusables(), first = f[0], last = f[f.length - 1];
      if (document.activeElement === card) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return; }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  function open() {
    lastFocus = document.activeElement;
    pop.hidden = false;
    document.body.classList.add('holiday-pop-open');
    requestAnimationFrame(function () { pop.classList.add('is-open'); });
    card.focus({ preventScroll: true });
    document.addEventListener('keydown', onKey);
    if (!reduce) snow();
  }

  function close() {
    pop.classList.remove('is-open');
    document.removeEventListener('keydown', onKey);
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    setTimeout(function () {
      pop.hidden = true;
      document.body.classList.remove('holiday-pop-open');
      if (raf) cancelAnimationFrame(raf);
      if (onResize) window.removeEventListener('resize', onResize);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }, reduce ? 0 : 350);
  }

  [].forEach.call(pop.querySelectorAll('[data-close]'), function (el) {
    el.addEventListener('click', close);
  });

  function snow() {
    var cv = card.querySelector('canvas'), ctx = cv.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2), W, H, flakes = [];
    function make(anyY) {
      return { x: Math.random() * W, y: anyY ? Math.random() * H : -4, r: .6 + Math.random() * 1.8,
               vy: .2 + Math.random() * .45, ph: Math.random() * 6.28, a: .15 + Math.random() * .45 };
    }
    function size() {
      W = card.offsetWidth; H = card.offsetHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(W * H / 4500);
      while (flakes.length < n) flakes.push(make(true));
      flakes.length = n;
    }
    function tick() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy; f.ph += .012; f.x += Math.sin(f.ph) * .2;
        if (f.y > H + 4) { flakes[i] = make(false); continue; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')'; ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    onResize = size;
    size(); window.addEventListener('resize', onResize); tick();
  }

  setTimeout(open, 800);
})();
