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
| Motion | light snowfall on a `<canvas>`, **inside the card only**; disabled under `prefers-reduced-motion` (the popup still shows) |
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
| `_holiday-popup.scss` | `assets/scss/components/_holiday-popup.scss` | source; add `@import "components/holiday-popup";` to `imports.scss` **after** bootstrap and base |
| `holiday-popup.css` | — | the same styles already compiled; use it instead of the SCSS if you want to skip the SASS step today (see option B) |
| `holiday-popup.php` | `template-parts/holiday-popup.php` | markup + server-side date guard |
| `holiday-popup.js` | `assets/js/holiday-popup.js` | behaviour |

## Install

### Option A: theme build (preferred)

1. Copy `_holiday-popup.scss` to `assets/scss/components/`, add the import line to `imports.scss` (after bootstrap/base), then run **Compile SASS** in WP admin. Commit `style.css` **and** `style.css.map`.
2. Copy `holiday-popup.php` to `template-parts/`.
3. In `footer.php`, right **before** `wp_footer()`:
   ```php
   <?php get_template_part('template-parts/holiday-popup'); ?>
   ```
4. Enqueue the script in `functions.php`:
   ```php
   add_action('wp_enqueue_scripts', function () {
       $end = new DateTime('2026-12-28 00:00:00', new DateTimeZone('America/New_York'));
       if (new DateTime('now', new DateTimeZone('America/New_York')) >= $end) return;
       wp_enqueue_script('holiday-popup', get_template_directory_uri() . '/assets/js/holiday-popup.js', [], '2026.12.23', ['strategy' => 'defer', 'in_footer' => true]);
   });
   ```

### Option B: quickest (no SASS compile)

The same as A, except step 1: copy `holiday-popup.css` to `assets/css/` and enqueue it inside the same date-guarded callback:
```php
wp_enqueue_style('holiday-popup', get_template_directory_uri() . '/assets/css/holiday-popup.css', ['style'], '2026.12.23');
```

**After deploying, purge the page cache / CDN.** Otherwise visitors keep getting cached HTML without the popup.

---

## Implementation notes

- **z-index 100000.** The theme's shrunk header (`header.shrink`) is `99999`; the popup must sit above it. If the a11y widget or the cookie banner turns out to be higher, raise the popup, not them.
- **No CSS custom properties** (AAN rule). The colours are four Sass locals at the top of the SCSS, set to values the theme already uses (`#1a1717` header ground, `#b99344` gold). If this theme carries the AAN kit tokens, swap the locals for the tokens.
- **Selectors are namespaced** under `.holiday-pop` / `.holiday-pop__*`. The only global rule is `body.holiday-pop-open { overflow: hidden; }` (scroll lock while open).
- The markup starts with the `hidden` attribute and the JS un-hides it. With JS disabled nothing shows and nothing blocks the page.
- **Timezone.** The end moment is fixed as `2026-12-28 05:00 UTC` (EST, UTC-5) in JS and as `America/New_York` in PHP; both are the same instant.
- **Removal.** Nothing has to be removed for it to stop. Delete the four files and the three hook lines at the next routine deploy.

## Accessibility (verified)

- `role="dialog"`, `aria-modal="true"`, labelled by the title, described by the dates.
- Focus moves into the card on open, `Tab` / `Shift+Tab` stay inside it, and focus returns to the previous element on close.
- Close targets are 44×44 px or larger; there is a visible focus ring on both buttons.
- Contrast on `#1a1717`: white text 17.8:1 · gold dates 6.2:1 · 80% white note 11.7:1, all above AA.
- Smallest text is 14 px (the eyebrow). There is no horizontal scroll at 390 px.

## QA checklist (on the live site, after deploy + cache purge)

- [ ] Desktop 1440: the popup appears ~1 s after load, centred above the header, snow moving inside the card only
- [ ] Mobile 390 (real phone): card fits with 16 px side margins, "Got it" is full width, the page behind doesn't scroll
- [ ] ×, "Got it", backdrop and Esc each close it
- [ ] Reload in the same tab: the popup does **not** reappear. In a new tab or window: it appears again
- [ ] Inner page (an inventory VDP) shows it too
- [ ] OS "reduce motion" on: the popup shows with no snow and no fade
- [ ] No console errors; the hero video, the inventory carousel and the header menu work as before
- [ ] **Mon 2026-12-28 after 00:00 ET:** the popup no longer appears (check once that morning)
