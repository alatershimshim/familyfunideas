# "This weekend" permanent page — weekly publish process

The weekly weekend guide lives at one permanent address that never changes:

- Hebrew: https://familyfunideas.org/weekend/this-weekend/
- English: https://familyfunideas.org/en/weekend/this-weekend/

Do not create a new dated URL each week. Update the same two files in place
(`weekend/this-weekend/index.html`, `en/weekend/this-weekend/index.html`).
Old dated URLs (e.g. `/weekend/this-weekend-2026-12-26/`) 301-redirect to the
permanent page via `_redirects`; the old files stay in the repo but are
unreachable because Cloudflare Pages follows redirects even when an asset
matches. Keep them out of `sitemap.xml` and out of internal links.

## Thursday morning routine (publish day)

1. **Dates first.** Verify the upcoming Friday/Saturday (Israel) dates with a
   calendar, not from memory. Update every date mention together: `<title>`,
   meta description, H1, "updated" line, JSON-LD `dateModified` + headline,
   og/twitter tags, the card on `/weekend/index.html`, and `lastmod` for
   `/weekend/`, `/weekend/this-weekend/`, `/en/weekend/this-weekend/` in
   `sitemap.xml`.
2. **Weather.** Check a current forecast (e.g. weather.com / Israel
   Meteorological Service) for Friday–Saturday, note the check date on the
   page, and shape the ideas to it: sunny → hikes/water; rain → indoor plan
   first. Always keep one indoor backup idea. Re-check Friday morning if the
   forecast was borderline.
3. **Verify every dated claim** against an official source (operator,
   municipality, Nature & Parks Authority, KKL): event dates, opening hours,
   booking requirements, closures. No invented events, hours, or prices. If
   sources disagree, omit the detail and link the official page. Evergreen
   ideas should link the existing site guides instead of restating facts.
4. **Mix:** 6–8 ideas — nature, warm water or winter hike, one indoor/rain
   plan, center + north + south/Jerusalem spread, one free or near-free idea.
   Note honestly when a seasonal attraction has ended.
5. **Tagging:** `<main data-location='israel'>`, `<article data-audience='kids'>`,
   every card in "more ideas" and on `/weekend/` carries `data-audience` +
   `data-location` (+ `data-type`), or it disappears under the header toggles.
6. **SEO QA before pushing:** one H1, title ≤ ~60 chars, description
   ≤ ~160 chars, self-referencing canonical, hreflang he/en/x-default pair,
   FAQ JSON-LD matching the visible FAQ, no dated URL anywhere except
   `_redirects` rules and the archived old files.
7. **Ship:** branch + PR, Amit approves/merges (Cloudflare Pages auto-deploys
   `main`). After merge, verify live: permanent page loads with new dates,
   old dated URL returns 301 to it, `/weekend/` card points to the permanent
   URL, sitemap lists the permanent URL only.
8. **Distribution (after merge, with Amit's approval of wording + targets):**
   prepare paste-ready WhatsApp / Facebook / email texts pointing at the
   permanent URL (full clickable URL on its own line). The same link is
   reused every week — that is the point. Never publish outward without
   approval; rotate Facebook groups, never daily in the same group, and skip
   groups that prohibit promotion and Yavne groups.

## Cache-busting

If `assets/mode.js` or `assets/style.css` change, bump the `?v=` marker on
the pages changed in that PR (at minimum the weekend pages) so visitors get
the new asset.
