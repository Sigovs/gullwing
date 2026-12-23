/*!
 * Holiday popup — Gullwing Motor Cars (Dec 24–27, 2026 closure)
 * Drop-in: assets/js/holiday-popup.js, enqueued with defer (see HANDOFF.md).
 * Vanilla JS, no dependencies (does not need jQuery at parse time).
 *
 * - Opens 800 ms after load, once per browser session (sessionStorage).
 * - Closes on ×, "Got it", backdrop click, Esc. Focus is trapped while open
 *   and returned to where it was on close.
 * - No motion: it appears and disappears instantly. The snowflakes are a
 *   static CSS background (no canvas, no animation).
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
  var lastFocus = null;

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
    card.focus({ preventScroll: true });
    document.addEventListener('keydown', onKey);
  }

  function close() {
    document.removeEventListener('keydown', onKey);
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    pop.hidden = true;
    document.body.classList.remove('holiday-pop-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  [].forEach.call(pop.querySelectorAll('[data-close]'), function (el) {
    el.addEventListener('click', close);
  });


  setTimeout(open, 800);
})();
