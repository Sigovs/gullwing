<?php
/**
 * Holiday popup — Gullwing Motor Cars (Dec 24–27, 2026 closure)
 * Drop-in: template-parts/holiday-popup.php
 * Include from footer.php, right before wp_footer():
 *     <?php get_template_part('template-parts/holiday-popup'); ?>
 *
 * Server-side guard: outputs nothing on/after 2026-12-28 00:00 New York time,
 * so the popup disappears even if nobody removes it. (holiday-popup.js has the
 * same guard for cached pages.)
 */
$holiday_popup_end = new DateTime('2026-12-28 00:00:00', new DateTimeZone('America/New_York'));
if (new DateTime('now', new DateTimeZone('America/New_York')) >= $holiday_popup_end) {
    return;
}
?>
<div class="holiday-pop" id="holidayPop" role="dialog" aria-modal="true" aria-labelledby="holidayPopTitle" aria-describedby="holidayPopDesc" hidden>
  <div class="holiday-pop__backdrop" data-close></div>
  <div class="holiday-pop__card" tabindex="-1">
    <canvas class="holiday-pop__snow" aria-hidden="true"></canvas>
    <button type="button" class="holiday-pop__close" aria-label="Close" data-close>&times;</button>
    <div class="holiday-pop__body">
      <p class="holiday-pop__eyebrow">Gullwing Motor Cars</p>
      <h2 class="holiday-pop__title" id="holidayPopTitle">Holiday Hours</h2>
      <div id="holidayPopDesc">
        <p class="holiday-pop__dates">The dealership is closed<br><strong>Thursday, Dec&nbsp;24 &ndash; Sunday, Dec&nbsp;27</strong></p>
        <p class="holiday-pop__note">We will reopen on Monday, December&nbsp;28.</p>
      </div>
      <button type="button" class="primary-btn" data-close>Got it</button>
    </div>
  </div>
</div>
