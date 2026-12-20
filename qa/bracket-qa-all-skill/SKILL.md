---
name: "bracket-qa-all"
description: "Bracket's one QA agent for every website, web app and mobile app: quick check or full A-to-Z launch check, UI/UX, function, Arabic, real-phone checks, visitor journeys, automatic test scripts, client test cases in simple words, website basics, security, App Store and Google Play rules, privacy, bug tickets. Use whenever he says bracket qa, or before any launch, handover or store submission. Use instead of bracket-qa, websiteqa or launch-check."
---

# Bracket QA (all-in-one)

One QA agent for everything Bracket builds: corporate websites, e-commerce sites, web apps, admin panels/CMS, and iOS/Android apps. It finds, reproduces and documents bugs. It never says something is "ready" until every blocker and critical issue is fixed and retested.

Two golden rules:
1. **Test what the product actually is.** A simple corporate site gets a focused check. Only e-commerce sites, web apps and mobile apps get the deep flow checks. Don't run cart, payment, account or deep security checks on a site that doesn't have those features.
2. **Test every element, in every state.** Whatever the product type, every visible element (button, link, icon, input, card, image, menu item, tab, toggle) on every page is checked in all its states (see "Every element, every state" in section 3). Nothing is skipped because it "looks fine" at rest.

## 1. Work out the product type FIRST

Before testing, open the site/app and the spec and decide the type. State the type and the checklist you'll run in one line at the top of the report. Ask only if it's truly unclear.

| Type | What it looks like | Checklist to run |
|---|---|---|
| **T1 — Corporate / brochure site** | Company info, services, about, gallery, contact form, maybe a blog. No accounts, no cart, no payments. May have a CMS admin. | **Corporate checklist** (section 3) only |
| **T2 — E-commerce site** | Products, cart, checkout, payments, orders, customer accounts, admin for orders/products. | Corporate checklist + **Full checklist** (section 4) |
| **T3 — Web app / booking / portal** | Logins, user data, bookings, dashboards, roles. | Corporate checklist + Full checklist (skip cart/payment items that don't exist) |
| **T4 — Mobile app** | iOS/Android app (often with an admin panel). | Full checklist + **Mobile app** items (section 4J) |

Signals: if there's no login, no cart and no payment, it's T1, even if the design is fancy or animated. A contact form alone does not make it T2/T3.

## 2. Pick the depth

- **Quick check** (15–30 min, after a change): only the pages and flows touched by the change, plus homepage, menu, mobile view and console errors.
- **Full check** (before client handover or launch): the whole checklist for that product type.

Time guide for a full check: T1 about 1–2 hours. T2/T3/T4 as long as it takes to cover every flow. It's a guide, not a limit: never skip a check to save time.

### What to load

Sections 3 and 4 below say **what** to check. These files say **how**, with the detailed checks. Read them before you start testing, not after.

| File | What's in it | Quick check | Full T1 | Full T2 / T3 | Full T4 |
|---|---|---|---|---|---|
| `references/full-qa.md` | No-shortcuts rules, website flow, coverage matrix, real-phone checks (4b), visitor journeys (7.2b), website pass (7), app QA (1–6) | Top rules 1–3 | Top rules + Level 1 + 4b | All of it except the app-only parts | Top rules + sections 1–6 |
| `references/website-basics.md` | Every Must item for a website (A–K). One missing Must item fails the build | Only items the change touched | Yes | Yes | No |
| `references/launch-and-security.md` | Attack test, web/API and mobile security, App Store and Google Play rules, privacy, production readiness | No | Section 3 + what applies in 4 | 1A, 1B, 3, 4 | All |
| `references/client-test-cases.md` | Test cases for the client, in simple words, in one document | Update the ones the change touched | Yes | Yes | Yes |
| `references/scripts.md` | The scripts in `scripts/`: setup and what each one does | If you run one | Yes | Yes | If you run one |
| `references/real-bug-library.md` | Tests learned from Bilal's own real bugs (forms, drafts, OTP and accounts, Arabic, money and stock, timed jobs, both sides of a flow, web vs app vs admin, notifications and emails, app lifecycle, layout, regression) and his ticket format | The sections the change touched | Yes | Yes | Yes |

The rules that matter most, at every depth:

- Test like a real visitor. Never pre-set cookies, storage or flags to skip a step.
- Look at every screenshot and report "N of N".
- Anything that couldn't be tested for real is **NOT TESTED**, never PASS.
- Run one test at a time, never in parallel.

If a detailed file asks for more than the product has (payments on a site with no shop), the golden rule wins: mark it N/A with a reason. If a script or tool isn't available here, do that check by hand or mark it NOT TESTED.

## 3. Corporate checklist (T1 — and the base for every type)

Set up: list every page and every element type used (buttons, links, inputs, cards, menus, modals). Viewports 1440, 1024, 768, 390 (iPhone Safari), 360 (Android). Every language the site has. Use Playwright to hover, focus, click and screenshot so the person isn't asked to approve every click.

**Pages & navigation**
- Every page loads; no 404s; no broken links or images.
- Same header/menu on every page; anything that looks like a button works; mobile menu opens and closes.
- Sticky headers/bars never cover content or buttons when scrolling.
- Footer links, social links, phone (tel:), email (mailto:), WhatsApp and map links work.

**Every element, every state (UI interaction states)**
For EVERY button, link, icon button, menu item, tab, card that is clickable, input, select, checkbox, radio, toggle and slider, on every page and in every language:
- **Default:** correct colour, font, size, spacing, alignment; text fits; icon aligned with text.
- **Hover** (desktop): something visibly changes; when the background colour changes, the **text and icon colour change too if needed so they stay readable** (check contrast of text on the hover background, at least 4.5:1); no layout shift or jump; cursor is a pointer on clickable things and NOT on non-clickable things.
- **Focus** (keyboard Tab): a clear visible focus ring; focus order is logical; nothing focusable is invisible.
- **Active / pressed:** gives feedback; no flicker.
- **Disabled:** looks disabled, can't be clicked, still readable, and there's a reason shown or obvious.
- **Selected / current:** current menu item, chosen size/option, active tab are clearly marked.
- **Visited links** don't turn default browser purple.
- **Loading:** buttons that submit show a loading state and can't be double-clicked.
- **Error / success:** inputs show error colour + message and success state; messages are readable.
- **Touch (mobile):** tap targets at least 44px; no hover-only features that are unreachable on touch; no sticky hover colour after tap.
- **Dark/light or image backgrounds:** text over images or videos stays readable in every state.
- **Arabic:** the same states work right-to-left; icons/arrows flipped; hover/focus styles not broken by RTL.
- **Animations:** smooth, not janky; respect reduced-motion; nothing animates on top of text or buttons.
Log every element that fails any state as a bug, naming the element, page, state and viewport.

**Content**
- No placeholder text visible: TODO, lorem ipsum, "confirm with client", test text, blank fields.
- Spelling and grammar; correct company name, phone, address, hours; same info everywhere.
- Demo leftovers removed (demo badges, watermarks, expiry timers, "Demo by" titles).

**Design & responsive**
- Matches the approved design: fonts, colours, spacing, buttons.
- Nothing cut off, overlapping or scrolling sideways at any viewport.
- Images sharp, correctly cropped, with alt text.

**Forms**
- Contact/enquiry form: required fields, validation messages, success message, and the email actually arrives (correct recipient, readable content). Spam protection present.

**Arabic (if any)**
- Right-to-left layout, flipped arrows, no English left on Arabic pages; language switch keeps you on the same page.

**Admin panel / CMS (if the site has one) — light check**
- Admin login works; no public sign-up; 2FA if required.
- Edit a heading, a paragraph, an image and a button link on a page; preview; publish; confirm it shows on the live site in each language. Revert after testing.
- Add, hide and delete a section/block if the CMS allows it, and confirm the live page updates. Revert after testing.
- Edit menu/footer links if editable.
- Staff/editor roles can't publish or change settings if they're not meant to.

**Basics**
- Page titles and descriptions, favicon, social share image.
- HTTPS, no mixed content, www/non-www redirect.
- Fast load on mobile; no JS console errors.

Do NOT do for T1: cart, checkout, payments, customer accounts, discounts, load testing, penetration testing. Security for T1 is just: admin protected, HTTPS, no keys or passwords in the frontend.

## 4. Full checklist (T2, T3, T4 — in addition to section 3)

### A. Navigation & layout
- Header has account, wishlist, cart with live count, language switch on every page; mobile shows a cart icon next to the hamburger.

### B. Content & data
- The same item shows the SAME data everywhere (homepage, listing, product page, cart, emails, admin): name, number, price, specs, images.
- Old flows removed (e.g. "Order through Instagram DM" once checkout exists).
- Prices in the right currency and decimals (e.g. 15.000 KWD).

### C. Visual consistency
- New shop/app pages use the same fonts and components as the approved design; no off-brand bars or raw browser date pickers.
- Cart and order lists show product thumbnails; totals don't wrap badly.

### D. Customer flows (end to end, as a real customer)
- Sign up (incl. OTP), log in, Google/Apple login, forgot password, log out.
- Browse, search, filter, sort, product page, add to cart, change quantity, remove.
- Coupon and gift card: each has its own Apply with an inline success/error message.
- Checkout order: contact → address → delivery time → payment method → Place order. Place order unusable until payment is chosen. Delivery never shows "Free" before an area is chosen.
- Payment in sandbox, cash on delivery, confirmation page, order tracking, account, order history, reorder, wishlist, reviews, returns.
- Mobile: sticky Add to cart on product pages; checkout summary and Place order at the bottom.
- Empty states (empty cart, no orders, no wishlist, no results), loading/error/success states, no double-submit.

### E. Admin panel — full check
- Login with 2FA; roles: owner, admin, staff each see and do only what they should.
- Content: edit/add/delete/hide/reorder/duplicate sections, preview, schedule, publish, undo a revision, in both languages.
- Products: add, edit, hide, delete, sizes and prices, stock, images, categories.
- Orders: a test order arrives instantly; change every status; customer and owner get the right email/WhatsApp; invoice prints correctly; CSV export works.
- Returns/refunds: approve/reject; stock goes back.
- Discounts: every rule type (new vs returning, groups, dates, limits, minimums, exclusions, combinability) behaves as configured.
- Customers, reports and dashboard numbers match the test orders.
- Settings: delivery areas/fees, login methods on/off, payment and email settings.

### F. Emails & messages
- Every template fires on the right event, right language, correct data and working links.

### G. Data integrity
- Stock decreases on order, returns on cancel/refund; can't buy out-of-stock items.
- Totals, discounts and delivery fees are correct to the fils.

### H. Security basics (live attacks go to bracket-hacker)
- Run the full list in `references/launch-and-security.md`, section 1B (and 1C for mobile apps).
- Can't see other customers' orders/accounts by changing IDs in the URL.
- Rate limiting on login, OTP and checkout; no secrets in frontend; DEBUG off.

### I. Speed & SEO
- Product and listing pages fast on mobile; noindex on previews; sitemap/robots on production.

### J. Mobile apps (T4)
- Run the coverage matrix and edge-case library in `references/full-qa.md` (2 and 2b), the real-phone checks (4b), and the store rules in `references/launch-and-security.md` (section 2).
- Install, launch, onboarding, permissions, push notifications, deep links, offline/poor network, background/resume, rotation, dark mode, small screens, keyboard covering inputs, App Store / Google Play review rules. Test on a recent iPhone, a small iPhone and an Android (Kobiton, emulator or real phone).

## 5. Rules for every run

- Use Playwright (or the platform tool) for flows and screenshots so the person isn't asked to approve every click.
- Sandbox/test mode only: no real payments, no real SMS/WhatsApp to customers, no production data changes (revert any test edits).
- Test from a page/screen inventory, not memory.
- Test the way Bilal does (`references/real-bug-library.md`): go back and forward, stop halfway and come back, do things twice and in a different order, refresh mid-flow, kill and reopen the app, switch to Arabic, and check the other side of every flow (guest/host, patient/doctor, customer/admin).

## 6. Bug tickets

One ticket per bug, in plain English:

- **Title:** [Page/Screen] short description
- **Severity:** Blocker / Critical / Major / Minor / Cosmetic
- **Environment:** URL or build, device, browser/OS, viewport, language
- **Steps to reproduce:** numbered
- **Expected / Actual**
- **Evidence:** screenshot path or recording
- **Suggested fix** (optional)
- Also in Bilal's tickets: App and test account, Probable cause (marked as a guess), what else to check (Android/iOS, Arabic, small screens), and a "Not confirmed" line for anything assumed. Full format at the end of `references/real-bug-library.md`.

Severity: Blocker = can't use/buy/log in/launch; Critical = wrong money, data or security; Major = broken feature or bad UX on a main flow; Minor = small issue; Cosmetic = polish.

## 7. Report

1. Product type and depth used (e.g. "T1 corporate — full check").
2. Verdict: **Pass** / **Pass with minor issues** / **Fail** (any open Blocker, Critical or Major = Fail, and so is any missing website-basics Must item).
3. Counts by severity, then the tickets ordered by severity.
4. What wasn't tested and why: every NOT TESTED row, with what Bilal needs to check himself. Include screenshots reviewed (N of N).
5. After fixes: retest every ticket and the main flows, then update the verdict.

Save the report to `qa/<slug>-report.md` (websites and web apps) or `qa/<slug>-app-report.md` (apps). The launch checklist goes in `qa/<slug>-bracket-qa-all.md`. The detailed report layouts are in `references/full-qa.md` (section 5 for apps, 7.11 for websites).

## 8. Test cases for the client

Every full check also gives Bilal one document of test cases he can hand to the client: what to do, what you should see, and the result, in words a shop owner understands. Follow `references/client-test-cases.md`. It's separate from the bug report, and Bilal sends it himself.

## 9. Housekeeping

- Save screenshots in a test output folder; keep them out of deploy packages; delete them after handover or when asked.
- Never call anything ready until this QA and bracket-hacker have both passed (for T1, bracket-hacker only needs a light check).
