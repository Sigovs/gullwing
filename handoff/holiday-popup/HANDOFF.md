# Holiday popup: Gullwing Motor Cars

**Site:** gullwingmotorcars.com (theme `aanWordpress`)
**Request:** KC, 2026-12-23: "create a holiday banner stating that the dealership is closed from 12/24 through 12/27 and will reopen on Monday, 12/28".
**Deadline:** must be live **before Thu 2026-12-24** (the closure starts that day).
**Live preview:** https://sigovs.github.io/gullwing/ (the popup opens 0.8 s after load, once per browser session; open a new tab to see it again)

---

## What it is

A modal popup that shows on every page of the site. It removes itself automatically and needs no clean-up.

| | |
|---|---|
| Shows | 0.8 s after page load, **once per browser session** (`sessionStorage`) |
| Closes | × button · "Got it" button · click on the backdrop · `Esc` |
| Stops showing | **2026-12-28 00:00 America/New_York**, enforced server-side (PHP) **and** client-side (JS, for cached pages) |
| Motion | **none.** The popup appears and closes instantly, with no fade and no animation. The snowflakes are a **static** CSS background along the card's side edges (two inline SVG data URIs), with no JS and no canvas |
| Dependencies | none: vanilla JS, does not need jQuery; reuses the theme's `.primary-btn` and the fonts the site already loads (Roboto, `abril-display` via Typekit) |

**Copy** (final, from the client request; do not change it without approval):

> GULLWING MOTOR CARS
> **Holiday Hours**
> The dealership is closed
> **Thursday, Dec 24 – Sunday, Dec 27**
> We will reopen on Monday, December 28.
> [ GOT IT ]

---

## Files

| File | Goes to | Notes |
|---|---|---|
| `holiday-popup.css` | `assets/css/holiday-popup.css` | **use this one**: compiled, standalone, no build step |
| `holiday-popup.php` | `template-parts/holiday-popup.php` | markup + server-side date guard |
| `holiday-popup.js` | `assets/js/holiday-popup.js` | behaviour |
| `_holiday-popup.scss` | (optional) | the source of the CSS above, for reference only, see the note below |
| `holiday-popup-snow-left.svg`, `holiday-popup-snow-right.svg` | (not deployed) | readable sources of the two snowflake backgrounds; they are already inlined in the CSS as data URIs |

## Install (3 steps, no SASS compile)

1. Copy `holiday-popup.css` → `assets/css/`, `holiday-popup.js` → `assets/js/`, `holiday-popup.php` → `template-parts/`.
2. In `footer.php`, right **before** `wp_footer()`:
   ```php
   <?php get_template_part('template-parts/holiday-popup'); ?>
   ```
3. In `functions.php`:
   ```php
   add_action('wp_enqueue_scripts', function () {
       $end = new DateTime('2026-12-28 00:00:00', new DateTimeZone('America/New_York'));
       if (new DateTime('now', new DateTimeZone('America/New_York')) >= $end) return;
       $uri = get_template_directory_uri();
       wp_enqueue_style('holiday-popup', $uri . '/assets/css/holiday-popup.css', ['style'], '2026.12.23');
       wp_enqueue_script('holiday-popup', $uri . '/assets/js/holiday-popup.js', [], '2026.12.23', ['strategy' => 'defer', 'in_footer' => true]);
   });
   ```
   If the theme's main stylesheet is not registered under the handle `style`, replace `['style']` with `[]`.

**Why a standalone CSS file and not the theme SCSS:** Gullwing runs an older `aanWordpress` build without the AAN kit (no `.btn-1`/`.aan-*` classes, `/themekit/` returns 404). The popup is temporary and removes itself, so it should not touch the theme's SCSS tree or need a `style.css` recompile. `_holiday-popup.scss` is included only as the readable source of the CSS.

**After deploying, purge the page cache / CDN.** Otherwise visitors keep getting cached HTML without the popup.

---

## Implementation notes

- **z-index 100000.** Measured on the live home page: `#header` is 1030 (`header.shrink` sets 99999 in the CSS), `#quickContacts` is 9999. The cookie banner and the accessibility widget render in their own iframe/shadow DOM and could not be measured, so check them in QA.
- **Colours** are the theme's own values (`#1a1717` header ground, `#b99344` gold). There are no CSS custom properties.
- **Selectors are namespaced** under `.holiday-pop` / `.holiday-pop__*`. The only global rule is `body.holiday-pop-open { overflow: hidden; }` (scroll lock while open).
- The markup starts with the `hidden` attribute and the JS un-hides it. With JS disabled nothing shows and nothing blocks the page.
- **Timezone.** The end moment is fixed as `2026-12-28 05:00 UTC` (EST, UTC-5) in JS and as `America/New_York` in PHP; both are the same instant.
- **Removal.** Nothing has to be removed for it to stop. Delete the three files and the two hooks (`footer.php` line, `functions.php` block) at the next routine deploy.

## Accessibility (verified)

- `role="dialog"`, `aria-modal="true"`, labelled by the title, described by the dates.
- Focus moves into the card on open, `Tab` / `Shift+Tab` stay inside it, and focus returns to the previous element on close.
- Close targets are 44×44 px or larger; there is a visible focus ring on both buttons.
- Contrast on `#1a1717`: white text 17.8:1 · gold dates 6.2:1 · 80% white note 11.7:1, all above AA.
- Smallest text is 14 px (the eyebrow). There is no horizontal scroll at 390 px.

## QA checklist (on the live site, after deploy + cache purge)

- [ ] Desktop 1440: the popup appears ~1 s after load, centred above the header; static snowflakes along the left and right edges, none behind the text or under the ×
- [ ] Mobile 390 (real phone): card fits with 16 px side margins, "Got it" is full width, the page behind doesn't scroll
- [ ] ×, "Got it", backdrop and Esc each close it
- [ ] Reload in the same tab: the popup does **not** reappear. In a new tab or window: it appears again
- [ ] Inner page (an inventory VDP) shows it too
- [ ] First visit with the cookie banner showing: the popup and the cookie banner do not block each other (both can be closed)
- [ ] The accessibility widget button does not sit on top of the card
- [ ] No console errors; the hero video, the inventory carousel and the header menu work as before
- [ ] **Mon 2026-12-28 after 00:00 ET:** the popup no longer appears (check once that morning)
