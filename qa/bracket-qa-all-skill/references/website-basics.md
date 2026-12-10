# Bracket website basics (mandatory)

(Part of bracket-qa-all. This file is the single source of the checklist; the builder and QA both use it. `<skill>` means the bracket-qa-all folder.)

Every Bracket website (Bracket's own site and every client site) must pass every **Must** item below before anyone calls it ready, puts it on staging for the client, or takes it live.

- **Builder** (websitebuilder, or any build done in chat): load this skill at the start of a build, build to it, and run the checker before handing over.
- **QA** (bracket-qa-all): run the checker plus the manual rows. **If any Must item fails or is missing, the build FAILS.** Report each missing item as a bug ticket. A failed checklist can't be overridden by "looks fine".
- **(if relevant)** items: either pass, or are marked **N/A with a one-line reason** in the report (for example "no physical location, so no Google Maps link"). A blank counts as a fail.
- Real-phone checks are section 4b of `full-qa.md`. They are part of this checklist (D5).

## Automatic checker

```
python3 <skill>/scripts/check_basics.py --dist <built site folder> --base <local server URL> [--live <https://domain>] [--lighthouse]
```

- It runs every row marked **(auto)** and prints PASS / FAIL / MANUAL per item ID.
- `--live` adds the HTTPS, redirect, header and compression checks against the real server, slowly (8 s apart). Use it only on sites you're allowed to test.
- `--lighthouse` runs mobile PageSpeed on every page. That's slow (about 30 s per page).
- Rows marked **(manual)** are checked by a person or with a real phone, and written into the report.

## A. Header and navigation

| ID | Must | How it's checked |
|---|---|---|
| A1 | Sticky (or fixed) header on every page | auto |
| A2 | Logo links to the home page | auto |
| A3 | Clear nav: plain labels, 7 or fewer top items, the same on every page | auto + manual |
| A4 | Active page shown in the nav (`aria-current="page"`) | auto |
| A5 | Mobile menu works: opens and closes, covers the page, Esc closes it, links close it, header stays visible, no page jump | auto + manual (`full-qa.md` 4b) |
| A6 | "Skip to content" link, first in the tab order | auto |

## B. Getting in touch

| ID | Must | How it's checked |
|---|---|---|
| B1 | A clear call-to-action above the fold on phone (390×844) and desktop (1440×900) | auto |
| B2 | Phone, WhatsApp or contact is reachable from every page (header, footer or floating button) | auto |
| B3 | `tel:`, `mailto:` and `https://wa.me/<number>` links are valid and use the international format | auto |
| B4 | A contact page lists every channel (form, email, phone/WhatsApp) | auto |

## C. Footer

| ID | Must | How it's checked |
|---|---|---|
| C1 | Contact details (email and phone/WhatsApp) | auto |
| C2 | Key page links | auto |
| C3 | Privacy policy link | auto |
| C4 | Terms (terms of service / terms and conditions) link and page | auto |
| C5 | Cookie notice: a cookie settings link, plus a banner when non-essential cookies are used | auto |
| C6 | Copyright with the current year, updated automatically | auto |
| C7 | Business identity: trading name, and the location or service area | manual |

## D. Responsive

| ID | Must | How it's checked |
|---|---|---|
| D1 | No sideways scrolling from 320px to 1440px, on every page | auto |
| D2 | Tap targets at least 44×44px on phones | auto |
| D3 | Readable text: body at least 16px, nothing below 12px | auto |
| D4 | `<meta name="viewport" content="width=device-width, initial-scale=1">`, with zoom not disabled | auto |
| D5 | `full-qa.md` section 4b real-phone checks pass on iPhone Safari, iPhone Chrome and Android Chrome | manual (real devices or simulators) |
| D6 | Text follows the visitor's own text size: `html{font-size:100%}` (never a fixed px), sizes in rem, layout breakpoints in em. At 200% text (desktop browser setting, and phone text size at 200%) the page reflows with no sideways scrolling and nothing cut off | auto (`conditions.py --only large-text`) + real phones |
| D7 | Cards in the same row line up: same image and card heights; buttons, links, bylines, prices and labels at the same height across the row | auto (`qa_site.py` row checks) + every screenshot reviewed |

## E. Speed

| ID | Must | How it's checked |
|---|---|---|
| E1 | Images in modern formats (WebP, AVIF or SVG). PNG/JPG only where needed (og-image, icons, a photo fallback) | auto |
| E2 | Every `<img>` has `width` and `height` (or a CSS aspect-ratio) | auto |
| E3 | `loading="lazy"` on images below the fold; never on the main (LCP) image | auto |
| E4 | Mobile PageSpeed (Lighthouse) 90+ on every page | auto with `--lighthouse` |
| E5 | CLS 0.05 or less (near 0); TBT under 200 ms | auto with `--lighthouse` |
| E6 | Text compressed (gzip/br), long cache on versioned CSS/JS/images, no cache on HTML | auto with `--live` |
| E7 | Fonts self-hosted, WOFF2, `font-display: swap`; no render-blocking third-party scripts | auto |
| E8 | Page weight under 1.5 MB on phones (first load) | auto with `--lighthouse` |

## F. SEO and AI search

| ID | Must | How it's checked |
|---|---|---|
| F1 | Unique `<title>` on every page, 30–65 characters | auto |
| F2 | Unique meta description on every page, 70–160 characters | auto |
| F3 | Exactly one `<h1>` per page | auto |
| F4 | Logical headings, no skipped levels (h1, then h2, then h3) | auto |
| F5 | `alt` on every image (`alt=""` plus aria-hidden for decorative ones) | auto |
| F6 | `sitemap.xml` lists every indexable page and nothing that's noindex or redirected | auto |
| F7 | `robots.txt` allows search and AI crawlers and links the sitemap | auto |
| F8 | Self-referencing absolute https canonical on every page | auto |
| F9 | Open Graph and Twitter tags: title, description, URL, and a 1200×630 image with alt | auto |
| F10 | Favicon (SVG + 32px), apple-touch-icon 180px, web app manifest | auto |
| F11 | Schema (JSON-LD, valid): Organization or LocalBusiness, WebSite, BreadcrumbList on inner pages, FAQPage or Article where used | auto |
| F12 | `<html lang>` set (en-GB for UK English) | auto |
| F13 | Thank-you, 404 and other utility pages are noindex | auto |
| F14 | One host and clean URLs: http redirects to https, www to apex (or the reverse), old URLs 301 once | auto with `--live` |
| F15 | `llms.txt` and AI-crawler access (GEO) | auto |

## G. Forms

| ID | Must | How it's checked |
|---|---|---|
| G1 | Validation in the browser and on the server, with clear messages per field | auto + manual |
| G2 | Spam protection (honeypot, time trap and rate limit), without CAPTCHA friction unless spam gets through | auto |
| G3 | A thank-you page or message after sending, plus an error state that keeps what was typed | auto + manual |
| G4 | Labels on every input, plus `autocomplete` and the right input types (email, tel) | auto |
| G5 | A privacy note at the form, linked to the privacy policy | auto |
| G6 | A real test enquiry reaches the inbox. Plus SPF, DKIM and DMARC for the sending domain | manual (+ DNS check) |

## H. Errors and security

| ID | Must | How it's checked |
|---|---|---|
| H1 | Custom 404 page that returns HTTP 404 | auto |
| H2 | HTTPS everywhere, http redirects to https, HSTS | auto with `--live` |
| H3 | No broken links (internal and external) | auto |
| H4 | No console errors on any page | auto |
| H5 | No mixed content (no `http://` resources on https pages) | auto |
| H6 | Security headers: CSP, frame-ancestors / X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy | auto with `--live` |
| H7 | No secrets in public files; config outside the web root; dot-files and backups blocked | auto + bracket-hacker |

## I. Accessibility (WCAG 2.2 AA)

| ID | Must | How it's checked |
|---|---|---|
| I1 | Colour contrast meets AA | auto (axe) |
| I2 | Everything works by keyboard, in a sensible tab order | auto + manual |
| I3 | Visible focus style on every interactive element | auto |
| I4 | Labels on all inputs; buttons and icons have names | auto (axe) |
| I5 | Landmarks: header, nav, main, footer | auto |
| I6 | Animations respect `prefers-reduced-motion` | manual |
| I7 | axe: 0 serious or critical issues on every page | auto |

## J. Analytics, consent and local

| ID | Must | How it's checked |
|---|---|---|
| J1 | Analytics only after consent: no analytics cookies before "Accept" (cookieless stats are fine) | auto |
| J2 | Cookie banner with equal Accept and Reject buttons, and a way to change the choice later | auto |
| J3 | **(if relevant)** Google Business Profile and Google Maps link for businesses customers visit or that serve a local area | manual |
| J4 | Same name, phone and email everywhere: footer, contact page and schema | auto |

## K. Bracket extras (best practice)

| ID | Must | How it's checked |
|---|---|---|
| K1 | Search Console and Bing Webmaster verified, sitemap submitted (the client's own accounts) | manual, at launch |
| K2 | Uptime and form monitoring set up (bracket-support weekly check) | manual, at launch |
| K3 | Deploys backed up with one-command rollback (bracket-devops) | manual |
| K4 | Legal pages current: privacy (UK GDPR / local law), cookies, terms, with the business's legal name and contact | manual |
| K5 | Social links (if any) point to the real profiles and open safely | auto |
| K6 | Staging is password-protected, noindex, and never linked from the live site | auto with `--live` |

## Report format (QA)

Add a "Website basics" section to the QA report:
- a table of ID, item, PASS / FAIL / N/A (reason) and evidence
- then the verdict: **PASS** only if every Must item passes or is N/A with a reason; otherwise **FAIL: N items missing**, with a bug ticket for each.
