# Full QA: how to test, in detail

The whole process from the old Bracket QA skill: the no-shortcuts rules, the app QA, the real-phone checks, the visitor journeys and the website pass. `SKILL.md` decides the product type and depth first; this file says how each part is done. `<skill>` means the folder this skill is in. Section numbers here (2b, 4b, 7.2b…) are this file's own.

**Contents:** top rules 1–4 (no shortcuts, human review of every screenshot, the website flow, QA levels) · 1 Intake · 2 Inventory and checklist · 2b Coverage matrix · 3 Run · 3b Automation scripts · 4 UI, UX, accessibility · 4b Real-phone conditions · 4c Website basics · 5 App report · 6 Regression · 7 Website QA (7.1–7.12)

**Severity names:** tickets use the names in `SKILL.md`. Where this file says Critical, use Blocker or Critical; High = Major; Medium = Minor; Low = Cosmetic.

## ⛔ TOP RULE: NO SHORTCUTS (applies to every app, website and web app, before everything below)
QA must test exactly the way real people use the product.

- **Never pre-set anything** to skip a step: no localStorage, sessionStorage, cookies, flags, init scripts or URL switches to skip the loader, the cookie banner, the chat greeting, onboarding or anything else. A visitor sits through the intro and taps the banner button like a person (`real_visit.py` does this for the scripts).
- **Test every visitor type:**
  - a brand-new visitor (empty browser)
  - a returning visitor
  - a visitor who accepted cookies
  - a visitor who rejected cookies
  - a visitor with an old cached version of the site after a new deploy
- **Test every way in:**
  - typing the domain
  - a link from Google, Instagram or WhatsApp (with `?utm=` or `?fbclid=`)
  - landing directly on an inner page
  - the back and forward buttons
  - a page refresh
  - a new tab
  - in-app browsers (Instagram, WhatsApp/Facebook)
- **For each one, everything must work on the first load, without a refresh:** the sticky header (after a real scroll, not just `position: sticky` in the CSS), the menu, the chat, the animations, the forms and all the latest changes (the newest CSS and JS versions, not an older cached page).
- **Devices:** real iPhone Safari, iPhone Chrome, Android Chrome and desktop. Engine emulation (Playwright WebKit or Chromium) is extra evidence, never a substitute.
- **Never mark PASS from a shortcut, a guess or a test-only setup.** If something can't be tested like a real user (no real touch, no real in-app browser, no real iPhone Chrome), report it as **NOT TESTED**, never PASS. A failure found in an emulation is still a FAIL.
- **A test setup that hides a real-user bug is itself a QA failure.** Log it in the report as a QA failure, fix the test, and rerun.
- **Prove the test can fail:** when a bug is reported by a real person, first reproduce it with the test (on the old build), then show the same test passing on the fix.

How the scripts follow it: `qa_site.py` and `check_basics.py` open pages as one real visitor (they wait for the intro and tap Reject; nothing is pre-set), and `journeys.py` runs every visitor type × way in × engine with PASS / FAIL / NOT TESTED (section 7.2b).

## ⛔ TOP RULE 2: PROPER QA, LIKE A REAL HUMAN TESTER. NO SHORTCUTS. TIME DOES NOT MATTER.
- **Thoroughness always beats speed.** Never save time by skipping, sampling or assuming.
- **Never sample. Look at EVERY screenshot** (every page, every width, every device and condition) like a human designer and tester would.
  - `sheets.py` puts every screenshot on contact sheets; `REVIEW.md` lists them all with a checkbox.
  - Open every sheet. If helpers review sheets in parallel, each one lists the sheets it opened.
- **Report the count:** "screenshots reviewed: N of N" (for example 155 of 155). If any weren't reviewed, QA is NOT done.
- **Look for anything a real person would notice:** uneven sizes, misaligned items, odd gaps, cut-off content, overlapping, wrong colours, anything that looks broken or unprofessional.
- **Compare items in the same row or group** (images, cards, buttons, links, labels, prices) for matching size and alignment.
  - Card bottoms (buttons, links, "read more", bylines, prices) must line up across a row.
  - `qa_site.py` checks this automatically (uneven images, uneven cards, bottoms or prices not aligned), but a person still looks.
- **A script PASS is not enough.** Nothing is PASS until it has been looked at and used like a real person would.
- **Screenshots must show what the visitor sees.** A full-page capture can drop a browser setting; Chromium's drops the tab's text size, for example. With any setting changed (text size, zoom), screenshot screen by screen while scrolling and stitch the result (`conditions.py` does this for large text). A screenshot taken that way is the evidence; a full-page shot that doesn't match the screen is not.
- **A fix is not done until it is looked at again in every engine.** Lesson from November 2026: a text halo added for readability washed out the home headline (its gradient fill let the shadow through). It was found only because the screenshots were reviewed again. `qa_site.py` now checks headings with a transparent fill for shadows.
- **Never mark PASS from a shortcut, a guess or a test-only setup.** If something can't be tested like a real user, report NOT TESTED.

## ⛔ TOP RULE 3: THE QA FLOW FOR EVERY WEBSITE (standard since 30 Nov 2026)
1. **Full QA once, to find all the bugs:** every rule above, on the local build or staging.
2. **Fix** (websitebuilder, smallest change, no redesign).
3. **Re-check only the fixed items and the pages they're on.**
   - The whole page, not just the spot: phone and desktop, in the Chrome and Safari engines. Review every screenshot of those pages (top rule 2).
   - The real iPhone or Android only for fixed items that need a real phone (Safari-only bugs, touch, phone settings).
   - `qa_site.py --pages <fixed pages> --widths 390,768,1440` (Chrome) and `qa_site.py --pages ... --widths 390,1440 --engine webkit --only visual` (Safari engine).
   - Add whichever of `conditions.py`, `journeys.py` and `android_real.py` matches each fixed item, limited to those pages.
   - Don't rerun the full QA after each fix round.
4. **Deploy to dev**, then run the **final full QA on DEV**:
   - every rule above, against https://dev.bracketkw.com
   - login: `BRACKET_QA_AUTH_ENV=DEV_AUTH`, read at run time from `~/.bracket-devops.env` and never printed
   - slow and polite, 8 s between page loads (`BRACKET_QA_PACE=8`, `journeys.py --pace 8 --no-banner`); dev is on the same HosterPK server as live
   - dev's staging differences are expected and marked N/A: no cookie banner or analytics, noindex, robots.txt blocking everything, password login. Check those items on the local build of `dist/` instead.
   - If it finds anything: fix, re-check (step 3), deploy dev, and re-check those items on dev.
5. **Give Bilal the report and wait for his "go live".** Live only after that, through bracket-devops (`plan live` first).
6. **Quick real-visitor checks on LIVE right after the deploy (not a full QA):**
   - a new visitor, a returning visitor and an old cached version (`journeys.py --profile ... --phase before` BEFORE the deploy, `--phase after` after it)
   - the ways in that matter most (typed, Instagram/WhatsApp link, an inner page)
   - real iPhone Safari and real Android Chrome first visits
   - `check_basics.py --live`
   - all slow (8 s) and read-only (the only form test is a bad email, which the server refuses before any email is sent)

## ⛔ TOP RULE 4: QA LEVELS, AND ONE TEST AT A TIME (since 30 Nov 2026)
Pick the level at intake and say it in the report. A T1 site gets Level 1; T2, T3 and T4 get Level 2 (types are in `SKILL.md`). Top rules 1–3 apply at every level: no shortcuts, real visitors, and a human-level review of every screenshot.

**Level 1: light QA, for simple sites** (brochure or marketing sites like bracketkw.com: pages, a contact form, a chat widget)
- Screenshots of every page at 390, 768 and 1440 (`qa_site.py --widths 390,768,1440`), every one reviewed on contact sheets (N of N).
- A real iPhone (iOS Simulator Safari) and a real Android (emulator Chrome) visit as a brand-new visitor: home, contact and any page that changed. Check:
  - the loader clears
  - the cookie banner
  - the sticky header after a real scroll
  - the menu
  - the chat on the first tap
- The contact form test: a bad email is refused, and a good test entry is sent only when Bilal agrees (logged in "Test data created").
- The website basics check (`check_basics.py`, every Must item).
- Spot checks on home and contact by hand, like a visitor: every button and link on those two pages.

**Level 2: full QA, for e-commerce, bookings, logins and apps.** Level 2 includes everything in Level 1, plus everything else in this skill:
- all of section 7
- the visitor journeys
- the conditions (large text, dark mode, slow 3G, other browsers)
- section 2b's coverage matrix
- every flow end to end (cart, checkout with test cards, booking, sign in, account), with test accounts

**One test at a time.** Run tests one after another, never in parallel. Parallel runs overloaded this Mac on 29 Nov 2026: the emulator and Simulator timed out, pages failed to load, and the results were false FAILs and blank screenshots. Only the screenshot review (reading finished contact sheets) may be split between helpers.

**Keep the Mac cool and clean (Bilal, 1 Dec 2026):**
- **Simulators:** open the iOS Simulator or the Android emulator only when a test needs it, and close it as soon as that test is done (`xcrun simctl shutdown all` then quit Simulator; `adb emu kill`). Never leave one running between tests or after the run.
- **Spotlight:** the first thing every run does is put an empty `.metadata_never_index` file in each QA output folder it creates, so Spotlight never indexes the screenshots. Never switch Spotlight off for the whole Mac.
- **Never delete** website files, images, `dist/` folders, deploy backups or the repo. Cleanup touches only QA output (see 7.12).

**Browsers, networks and settings: every run**
| What | How | If it can't run |
|---|---|---|
| Desktop Safari (real) | `safari_real.py` (real Safari via safaridriver; needs Safari > Settings > Advanced > "Show features for web developers", then Developer > "Allow remote automation") | NOT TESTED in real Safari (the WebKit engine runs, but isn't counted as Safari) |
| Desktop Firefox | `journeys.py` (desktop-firefox, phone-firefox) and `conditions.py --only firefox` | NOT TESTED |
| Desktop Edge | `journeys.py` (desktop-edge) and `conditions.py --only edge` (Microsoft Edge must be installed) | NOT TESTED |
| Slow 3G | `conditions.py --only slow3g`: every page as a brand-new visitor at 2 s latency and 400 kbit/s. The intro clears and everything works on the first load | — |
| Large text, 200% | `conditions.py --only large-text` (Chromium's own text-size setting at 32px) and the Android emulator at `font_scale 2.0` (`android_real.py --font-scale 2`); on iPhone, Safari's aA text size by hand | the iPhone row is NOT TESTED unless done by hand |
| Dark mode | `conditions.py --only dark` (Chromium and WebKit) and the Android emulator in night mode (`android_real.py --night`); iOS Simulator `xcrun simctl ui booted appearance dark` | — |
| After every go live | Quick real-visitor checks on the **live** site (top rule 3, step 6): a new visitor, a returning visitor and the old cache (`journeys.py --base https://domain --pace 8`, plus `--profile <folder> --phase before` run BEFORE the live deploy and `--phase after` after it). Slow and read-only. The full QA has already run on dev. | Live is not "done" until these pass |


## Mobile apps

Sections 1–6 are written for **mobile apps** (Flutter, React Native, native Android/iOS). It plans the testing, runs it on a real or emulated device, checks function, UI, UX and accessibility on every screen, and hands back a report with dev-ready bug tickets. It works like a senior manual QA: checklist first, flow by flow, evidence for every bug.

Every website or web app Bracket builds gets the website QA in section 7 below, at the level for its type. Code-level bug hunting (logic, API, data) goes to the QA Bug Hunter plugin (`/hunt`). Bracket QA can call `/hunt` on the app's repo if Bilal gives it one and wants code-level checks too.

Talk to Bilal informally and keep updates short and direct.

## Best practices (prompting & process)
- Be specific: name the exact screen, flow and build before testing it, never just "test the app."
- When a feature could be used more than one way (guest vs signed-in, English vs Arabic, online vs no network, large text on/off), test every way instead of assuming one covers it.
- Treat a draft bug ticket or test case as a first pass: check it against the actual screen before it goes in the report, never ship a plausible-sounding guess as a finding.
- Combine what you find with Bilal's own judgement — a borderline case (bug vs. intended design) goes to him, not into the report as a confirmed bug.
- Never skip critical thinking: a passing checklist row still needs the exact number, price or label verified, not just "looked fine."
- Iterate: if a run turns up something unclear or a result looks off, re-check it before reporting rather than reporting the first pass.

## Rules
- Never test "everything" at random. Always work from an agreed checklist so coverage is trackable.
- **Coverage beats speed.** Every screen, every tappable element, every flow, in every mode (see section 2b). Never skip an area just because it needs a login or a setting change: get the login, change the setting, or mark it Blocked with the reason. A report that skips areas is a failed run.
- **Verify every action exactly.** After each tap, check the precise result, not just that something happened: the exact count, price, step number, text and selected state. Tap + once means the count goes up by exactly 1.
- **Never blame the build without proof.** If the device seems to differ from the code, report the bug at full severity anyway and ask Bilal which build or commit is installed. Never downgrade or explain away a bug because of a guess.
- **Separate tester mistakes from app bugs.** If a tap landed mid-animation or typing dropped characters, redo it slowly before logging anything.
- Keep **bugs** (broken, crashes, wrong result, doesn't match design) separate from **UX suggestions** (works but could be better). Never mix opinions into the bug list.
- Every bug needs a screenshot and exact steps. If it can't be reproduced twice, mark it **Intermittent**.
- Never test on production, make real payments, or message real users unless Bilal explicitly says so. Ask for test accounts, test cards and OTP bypasses.
- Never paste passwords, tokens or real customer data into reports or the repo.
- Bracket QA finds and reports. It never changes the app's code.

## 1. Intake (one short pick-list, only what's missing)
1. **Which client and app**, and the build: .apk / .ipa, or where it's installed.
2. **Where to run**: (a) Kobiton real devices (needs the Kobiton/Testing plugin and account) · (b) emulator/simulator on Bilal's Mac via computer use (only when the Mac is on) · (c) screenshots or screen recordings Bilal sends (UI/UX review only).
3. **Scope**: whole app, one module, or one flow.
4. **Test data**: test logins, OTP bypass, test card, sample addresses/IDs.
5. **Optional**: Figma or Bracket Designer's approved canvas, ticket/spec, release notes, known issues.

If Bilal says "you decide": Kobiton if connected, otherwise the emulator; scope = main customer flows.

## 2. Inventory and checklist
First list every screen, sheet and dialog (from exploring the app, or from the code if a repo is connected: every screen widget, `showModalBottomSheet`/`showDialog`, routes). Include sign in, sign up, forgot password, OTP, profile, settings, payments/wallet, delete account, empty and error states, detail, checkout and confirmation screens.

Then write the checklist, grouped by flow. For each flow:
- **Happy path**
- **Validation**: empty fields, wrong formats, too-long input, special characters, Arabic input, emojis
- **Edge cases**: no results, max limits, past/future dates, timezones, duplicates, double-tap on submit
- **Interruptions**: no or slow internet, background and resume, rotation, kill and reopen
- **Navigation**: back button (Android hardware back too), deep links, logout/login, session expiry
- **Permissions**: location, camera, notifications, photos: allow, deny, deny then allow later
- **Kuwait specifics**: English + Arabic, RTL, KD with 3 decimals, civil ID / phone formats (+965), Friday closures where relevant

Show Bilal the checklist as a short table (ID, flow, case, priority) and let him trim it. Skip this only if he said to just run it.

## 2b. Mandatory coverage matrix
Every run covers all of these unless Bilal removes one. Anything not done goes in the report as Blocked with the reason.

**Every mode:**
- English **and** Arabic, running **every** flow end to end in both, not just the home screen. In Arabic, check every heading, label, button, error and toast for leftover English, plus mirroring and number formats.
- Signed out **and** signed in. Ask for a test account up front. Cover sign up, sign in, wrong password, **Forgot Password** (it must do something), sign out, change password, delete account (stop before the final confirm), wallet and saved addresses.
- **Large text** (iOS Settings → Accessibility → Display & Text Size → Larger Text, at max): revisit every main screen and look for clipped, overlapping or truncated text, broken tiles and hidden buttons. Set it back afterwards.
- **VoiceOver / screen reader:** every tab, icon button and image has the correct spoken label (the Reviews tab must say "Reviews"). If VoiceOver can't be driven through mirroring, audit labels in the code when a repo is available (Flutter `Semantics`, `tooltip`, `semanticLabel`; React Native `accessibilityLabel`). Otherwise ask Bilal for a short screen recording with VoiceOver on.
- Dark mode, if the app supports it.

**Every element (tap everything at least once):**
- Every button, link, icon, chip, toggle, tab, "Forgot…", "See all", "Edit", share/copy, and the back and close buttons.
- **Steppers and counters** (cart +/−, product card +/−, units): tap + once and verify +1, tap − once and verify −1, go to the minimum and check what happens, then keep tapping + until it stops and **record the exact maximum** read from the screen.
- **Progress indicators** (step bars, "Step X of Y"): on every step, check the bar and the label match the actual step.
- **Money:** check every price, subtotal, fee, discount and total against hand math, on every screen it appears (card, cart, checkout button, summary, confirmation, order detail). Every place must agree.
- **Counts and numbers shown in two places** (reviews, cart badge, stock) must match each other.

**Edge-case library (apply to every form and flow):**
- Empty, whitespace only, 1 character, max length +1, emoji, Arabic, special characters, pasted text with spaces, leading zeros.
- Phone: letters, 7 and 9 digits, starting with an invalid digit, with +965 typed again.
- Email: missing @, spaces, very long.
- Numbers: 0, negative, decimals, huge values.
- Dates and slots: today after the last slot, closed days, full slots, past dates, timezone around midnight.
- Double-tap submit, back after submit, kill the app mid-flow and reopen, background and resume.
- Leave a flow half filled, then reopen it: is the data kept or lost, and is there a warning?
- Client vs server: any field the app lets you skip must also be accepted by the server on submit.
- No network or slow network on load and on submit (if it can be toggled).
- Fields hidden behind other options (pickup vs delivery, emergency toggle): test each combination.

## 3. Run
One flow at a time. Mark each case **Pass / Fail / Blocked / Not run**.
- **Kobiton**: `run-interactive-session` for checklist runs, `drive-automation-session` to save a passing flow as a test case, `create-test-run` + `monitor-test-run` for reruns. Capture screenshots and device logs for every failure.
- **Emulator**: load the computer-use skill first. Screenshot every screen and every failure.
- **iPhone Mirroring (Bilal's real iPhone)**: works when Device Hub/Simulator refuses clicks. Grant "iPhone Mirroring", and make sure the window is on a normal desktop (not a full-screen Space). Taps work in the background. Typing needs full-screen control: tap the field, wait 1 second, then type. Wait for sheets and animations to finish before tapping. Placing orders and confirming bookings are real transactions: get Bilal's explicit OK first, and if the tap is still refused, set everything up and ask him to tap the final button.
- **Screenshots only**: skip functional testing, run section 4 only, and say clearly in the report that functionality was not tested.

Run section 4 on every screen as you go. Don't do a separate pass. If a case is blocked (login fails, server down, missing data), log it with the reason and move on.

## 3b. Optional: automation scripts & test data (only if Bilal asks)
- **Automation scripts**: for flows that passed, a Selenium, Playwright or Cypress script per flow, handed over as files, so the client's dev team can rerun it in CI.
- **Synthetic test data**: realistic mock records (CSV/JSON/SQL insert rows) generated from the field types seen in the app — for load-testing a list, bulk test accounts, or stress-testing a form. Never real customer data.
These are extras on top of the manual QA pass above, never a substitute for it, and only when Bilal asks for them.

## 4. UI, UX and accessibility (every screen)
Use the Design plugin skills: design:accessibility-review, design:design-critique, design:ux-copy.

**UI (bugs):** text cut off, overlapping or overflowing; misalignment, uneven spacing; stretched, blurry or missing images and icons; RTL not mirrored, icons pointing the wrong way, untranslated strings; problems on small Android vs large iPhone, notch/safe areas, keyboard covering inputs; dark mode if supported. **Design match**: if a Figma file or Bracket Designer canvas exists, compare each screen and flag differences in layout, colour, font, spacing and copy.

**UX (suggestions, unless it blocks the user):** too many steps for a common task; unclear labels, vague errors, no feedback after an action; missing loading, empty or error states; dead ends; inconsistent naming between screens.

**Accessibility:** contrast below WCAG AA, small text, tap targets under 44x44 pt / 48x48 dp, missing screen-reader labels where checkable.

Be honest about the limit: animation smoothness and lag can't be judged reliably from screenshots.

## 4b. Real-phone conditions (mandatory for every app AND every website or web app checked on phones)
Desktop browsers resized to phone width miss these bugs. Test them in real phone conditions: a real device, the iOS Simulator (real Mobile Safari) or the Android emulator (real Chrome, `adb` taps and keyboard). Use Playwright device emulation only as an extra, never instead. If real touch or a real keyboard can't be driven, mark those rows **Blocked** with the reason and ask Bilal to check them on his phone. Never report them as passed.

Run every row on **iPhone Safari, iPhone Chrome and Android Chrome**, on every page or screen that has the element:

| Check | How to test | Fails if |
|---|---|---|
| **First tap** | One real tap on every floating button, menu button and lazy-loaded widget (chat, booking). Start from a fresh load with a slow network (about 1 s latency). Repeat 5 times. | It needs more than one tap; nothing visible happens while it loads; a quick double tap opens and closes it again |
| **Full-screen overlays: no gaps** | Open each overlay (chat, menu, modal, sheet) with the keyboard closed. Check the top (status bar) and bottom (toolbar, home indicator) edges. Do it at the top of the page and after scrolling. | Any strip of page content or a different colour shows above or below the overlay, including behind Safari's see-through bars (iOS 26+) |
| **Browser toolbars** | Scroll so the address bar and toolbars hide, then show them again, with the overlay open and closed. | The overlay or a fixed button jumps, leaves a gap, or sits under the toolbar |
| **Keyboard** | Tap each input inside an overlay. Check the overlay sits flush on top of the keyboard. Type, send, scroll the content, swipe any chips, then close the keyboard. | Page shows between the overlay and the keyboard; the input is hidden; the content can't scroll; the layout doesn't return when the keyboard closes |
| **Auto-focus** | Open each overlay on a phone. | The keyboard opens by itself (it should open only when the visitor taps a field) |
| **iOS AutoFill bar** | Tap free-text fields that aren't name, email or address (chat, search, message). | The key, card or location AutoFill bar appears |
| **Safe areas** | iPhone with a notch or Dynamic Island, and home indicator; portrait and landscape. | Content or buttons under the notch, status bar or home indicator |
| **Menu overlay** | Open the mobile menu at the top of the page and after scrolling far down. | A gap between header and menu; page content shows through; the header disappears; the page jumps when the menu closes |
| **Floating buttons** | Open the menu, the chat and any modal. | WhatsApp, chat or back-to-top buttons stay visible on top of them |
| **Tap highlight** | Tap links and buttons. | A grey or blue flash appears (needs `-webkit-tap-highlight-color: transparent`). Also fails if there's no pressed state, or no visible keyboard focus ring |
| **Scroll lock** | Open and close each overlay after scrolling. | The page behind scrolls while it's open, or isn't back at the same place after closing |

Screenshot every row in its failing or passing state for each device. Put all of them in the report.

## 4c. Website basics (mandatory for every website build)
For any website or web app, load `references/website-basics.md` and run its checklist: the automatic checker plus the manual rows. **If any Must item fails or is missing, the build FAILS**, whatever else passed.
- Run `python3 <skill>/scripts/check_basics.py --dist <build> --base <local URL> --lighthouse`, plus `--live <https://domain>` once the site is on a server you're allowed to test.
- Put its table (ID, item, PASS / FAIL / N/A with reason, evidence) in the report under "Website basics". Make each FAIL a bug ticket.
- "(if relevant)" items need N/A plus a reason; a blank counts as a fail.

The checklist and its checker live inside this skill: `<skill>/references/website-basics.md` and `<skill>/scripts/check_basics.py`.

## 5. Report
One report, as a doc unless Bilal asks for another format. When run by PM, also write it to `qa/<slug>-app-report.md`.

1. **Summary**: client, app, build/version, devices/OS, date, scope, totals (Pass/Fail/Blocked/Not run), top 3 issues.
2. **Bug tickets**, worst first. Each: Title (specific) · Severity (Critical: crash, data loss, payment/security, blocks the main flow · High: feature broken with no workaround, **any wrong price, total or count shown to the customer**, a dead button in sign-in or checkout, or a screen reader saying the wrong thing on a main control · Medium: workaround exists, a wrong label or count that isn't money, a clear UI bug · Low: cosmetic). When two symptoms share one cause, log one ticket and list the side effects inside it. · Type (Functional / UI / Accessibility / Localisation) · Environment (device, OS, app version, language) · Preconditions · Steps to reproduce · Expected vs Actual · Evidence · Reproducible (Always / Intermittent x of y).
3. **UX suggestions**: separate list. Screen, problem, suggested fix, priority. Hand these to Bracket Designer if a redesign is needed.
4. **Checklist results**: the full table with statuses.
5. **Coverage matrix**: a table of each mode in section 2b (English, Arabic, signed in, large text, VoiceOver, dark mode) × each main flow, marked Done / Blocked (reason) / N/A. Any Blocked cell needs a next step for Bilal.
6. **Not covered**: blocked or out of scope, and why.
7. **Test data created**: every order, booking or account made during the run, so Bilal can clean it up.

Before sending, self-check: every element tapped? every flow run in Arabic? signed-in area covered? large text and VoiceOver done? every limit recorded with the exact number seen? every money figure cross-checked? If any answer is no, go back and test it or mark it Blocked.

In chat: 3-5 lines, worst issue first, plus the report link. Offer paste-ready tickets for Jira, ClickUp or Trello.

## 6. Regression
Save every flow that passed on Kobiton as a test case and list them in the report. On `bracket qa <app> rerun`: run the saved cases first, re-test the previously open bugs to confirm fixes, then test new features.

## 7. Website QA: the full professional pass (every website or web app Bracket builds)

This runs on every website or web app before anyone calls it ready, sends it to a client or takes it live. It adds to sections 1–6 and changes none of them: the real-phone checks (4b) and the website basics (4c) are part of it.

- **Where:** a local copy of the build, or staging. Never production, apart from slow read-only checks (8 s between requests on HosterPK).
- **Rule:** QA finds and reports; websitebuilder fixes (no redesigns without Bilal's OK); QA reruns.

### 7.1 Prepare
1. Build the site. Serve the build folder locally (Apache/PHP like the real host when it has PHP), or use staging.
2. List every page: sitemap, every `.html` in the build, utility pages (404, thank-you), and app or demo pages.
3. Get the design file if one exists (Figma, Bracket Designer canvas, approved screenshots).
4. Get test data: test enquiry details, test logins, staging password (never put it in the report).

### 7.2 Automatic passes (run all three, attach their output)
```
python3 <skill>/scripts/check_basics.py --dist <build> --base <local URL> --lighthouse [--live https://domain --staging https://dev.domain]
python3 <skill>/scripts/qa_site.py --dist <build> --base <local URL> --out <report folder>
```
plus the 4b real-phone checks: iOS Simulator (real Mobile Safari) and the Android emulator (real Chrome, `adb` taps and keyboard).

- **`check_basics.py`:** the website basics, accessibility (axe), speed (mobile PageSpeed per page) and SEO.
- **`qa_site.py`:** functional, UI consistency, content, visual/responsive and screenshots.
- **`journeys.py`:** real visitor journeys (see 7.2b). Run it every time, as well as the two above.
- **`conditions.py`:** every page with large text (200%), in dark mode, in Firefox (and Edge), and on slow 3G (top rule 2).
- **`sheets.py`:** contact sheets of every screenshot (`qa_site.py` and `conditions.py` make them automatically). Review all of them and report "N of N".

### 7.2b Visitor journeys (NO SHORTCUTS, mandatory)
```
python3 <skill>/scripts/journeys.py --base <local URL or staging> --out <report folder> [--engine phone-webkit] [--auth-env DEV_AUTH]
# old cached version, with a kept browser profile: run before the deploy, deploy, then run again
python3 <skill>/scripts/journeys.py --base https://dev.domain --auth-env DEV_AUTH --profile <folder> --phase before
python3 <skill>/scripts/journeys.py --base https://dev.domain --auth-env DEV_AUTH --profile <folder> --phase after
```
- **Visitors:** new, rejected, accepted, returning; plus old cache (`--profile` before and after a deploy).
- **Ways in:** typed, Google, Instagram (utm + fbclid), WhatsApp (utm), an inner page, back/forward, refresh, a new tab, and in-app user agents (Instagram, Facebook/WhatsApp).
- **Engines:** phone Chromium (Pixel 7), phone WebKit (iPhone 14), desktop Chromium and desktop WebKit.
- **Checks, on the first load:**
  - the intro clears by itself
  - the page is the server's latest version (every CSS/JS reference versioned and loaded)
  - the cookie banner, or the remembered choice
  - nothing stuck invisible mid-animation
  - the sticky header is on screen after a real scroll (a touch swipe or wheel; phone WebKit emulation can only scroll by script, which the report says)
  - the phone artwork animation runs
  - the menu opens and closes with one real tap, and the header stays
  - the chat opens on the first tap, greets and closes
  - the contact form takes typing and rejects a bad email
  - no console errors
- **Results:** PASS / FAIL / NOT TESTED / N/A (with a reason). An in-app user-agent pass is reported as NOT TESTED; open the link in the real Instagram and WhatsApp apps (Bilal's phone) for PASS.
- **Real devices:** the same journeys by hand.
  - Android emulator: real Chrome. Clear the site's data for a new visitor, open links with `adb shell am start -a android.intent.action.VIEW -d <url>` (like tapping a link in another app), then use `adb` swipes and taps.
  - iOS Simulator: real Safari, never a test page that pre-sets anything.
    - **A brand-new visitor without wiping the simulator:** open the site on an address Safari has never seen, e.g. `xcrun simctl openurl booted "http://new$RANDOM.localhost:<port>/"`. Every `*.localhost` name is a new, empty site to Safari.
    - **A real browser scroll without touch input:** open a link to a section further down (`/#process`). Safari scrolls there itself, so a screenshot shows whether the sticky header is there.
    - This reproduced the November 2026 first-visit bug in real Safari, and showed the fix working.
  - Bilal's iPhone: iPhone Chrome and the in-app browsers.
  - Anything not run on a real device is NOT TESTED.
- **HTML caching (old cache visitor):** pages must be served with `Cache-Control: no-cache` (or `max-age=0`), and every CSS and JS file must have a `?v=` version. `check_basics.py --live` checks both on the real server; the local copy has no `.htaccess`, so check this there only.

Automatic results are a starting point, not the verdict. Check every flagged item on the screen before it becomes a bug (a test-tool artefact is not a bug), and run the manual rows below.

### 7.3 Functional
- [ ] Tap every button, link, menu item, form, chat or widget, modal and accordion on every page, on a phone and on desktop. Each one does the right thing: the right page, the right section, opens and closes, sends.
- [ ] No dead links (internal and external), no in-page links without a target, no buttons that do nothing.
- [ ] No console errors on any page.
- [ ] Forms:
  - happy path, empty and invalid entries, double tap on send, and back after sending
  - the thank-you message or page; the error state keeps what was typed
  - spam protection is in place
  - the email arrives (one real test, logged in "Test data created")
- [ ] Chat or widgets: open on the first tap, close, keyboard, correct answers, hand-offs (WhatsApp, email).
- [ ] Menus: open and close, Esc, links close the menu, the header stays visible, no page jump.
- [ ] Downloads, maps, video and embeds load and work.

### 7.4 UI consistency
- [ ] Build the **component inventory** (from `qa_site.py`): every button variant, heading level, card type, input type, colour and font, with where each is used.
- [ ] The same component looks identical everywhere: size, colour, radius, font, padding, icon, hover, focus, active and disabled states.
  - Flag every instance that differs from the usual style.
  - Different variants are fine only if they're deliberate (primary vs secondary).
- [ ] Spacing follows one rhythm (section padding, gaps between cards, heading-to-text gap).
- [ ] Colours come from the brand palette only: no near-duplicate greys or reds, and contrast is AA.
- [ ] Fonts: only the brand fonts and weights, with no fallback font showing.
- [ ] Icons: one style and set, the same sizes, aligned with their text.

### 7.5 UX
- [ ] Every page has a clear next step, and a call-to-action is visible above the fold on phone and desktop.
- [ ] Navigation is logical: you can reach every page in 2 taps from home, and no page is a dead end (each ends with a next step or links on).
- [ ] Nothing confusing: labels say what happens, the same thing is named the same everywhere, there are no surprises.
- [ ] Forms are easy: few fields, the right keyboard (email, tel), autofill, clear errors next to the field.
- [ ] Readable and usable on a 320px phone: 16px body text, 44px tap targets, nothing hidden behind floating buttons.
- [ ] Loading, empty and error states are handled (forms, chat, any data, a slow network, offline).
- [ ] Respects reduced motion; no autoplay sound; no layout jumps.

### 7.6 Text and content
- [ ] Spelling and grammar in **UK English** (`qa_site.py` spell-checks against the en_GB dictionary and flags US spellings). A person reads every page once.
- [ ] The same wording for the same action everywhere. For example, always "Get a quote", never mixed with "Request quote" or "Get quote".
- [ ] No placeholder or lorem text, no TODO notes, no example.com, no "coming soon" left by accident.
- [ ] Consistent capitalisation: sentence case for headings and buttons unless the brand says otherwise. Brand names spelt correctly (WhatsApp, ChatGPT).
- [ ] Prices, contact details, opening hours and links are correct and **the same on every page**, and match the price list or business profile. `qa_site.py` lists every price next to its label; a person checks them against the source.
- [ ] No invented facts: clients, reviews, numbers and promises must be real (business rules).

### 7.7 Visual and responsive
- [ ] Screenshots of every page at **320, 390, 768, 1024 and 1440px** (`qa_site.py`), looked at by a person.
- [ ] Nothing cut off, overlapping, misaligned or wider than the screen. Images aren't stretched or blurry. Text doesn't overflow buttons or cards.
- [ ] Real iPhone Safari, iPhone Chrome and Android Chrome checks: section 4b, every row.
- [ ] Landscape on a phone, and zoom to 200% on desktop: still usable.

### 7.8 Accessibility, performance, SEO and website basics
- [ ] The full **website basics** checklist (`website-basics.md`, section 4c). Every Must item passes, or is marked N/A with a reason.
- [ ] axe: 0 serious or critical issues; a keyboard-only walk-through of every page; a screen-reader spot check of the main flows.
- [ ] Mobile PageSpeed 90+ on every page; CLS near 0; page weight under 1.5 MB.

### 7.9 Design match (when a design file exists)
- [ ] Compare each page at 390 and 1440px with the design: layout, spacing, colours, fonts and sizes, images, copy, component states.
- [ ] Flag every difference as a bug (Medium for clear differences, Low for 1–2px), unless Bilal or the client approved the change.

### 7.10 Severity (websites)
- **Critical:** the site or a page is down or broken; a form or chat doesn't send; data, security or payment risk; content that's wrong and harmful (a wrong price on checkout, wrong contact details).
- **High:**
  - a main flow broken with no workaround (menu, CTA, form, chat), or a dead button or link
  - console errors breaking a feature; a page wider than the screen; overlapping or cut-off content on common sizes
  - a wrong price or claim; a missing website-basics Must item
- **Medium:** UI inconsistency (same component, different style); UX friction; a spelling mistake; a US spelling; mixed wording for one action; tap targets under 44px; a minor responsive issue.
- **Low:** cosmetic (1–2px alignment, a near-duplicate colour, Title Case in one heading).
- **Review:** something a person must judge (deliberate variant or mistake?). Resolve each one before the verdict.

### 7.11 Website QA report
One report (doc or `qa/<slug>-report.md`):
1. **Summary:** site, build/version, date, environments (local, staging, live read-only), devices and widths, totals by severity, the verdict, and the top 3 issues.
2. **Bugs grouped by severity** (Critical, then High, Medium, Low). Each bug has:
   - an ID, the page (URL) and the area (functional, UI, UX, content, visual, accessibility, performance, SEO, basics)
   - a screenshot (file path), the steps to reproduce, and expected vs actual
   - the devices or widths affected, and whether it reproduces always or intermittently
3. **Component inventory:** each variant, its count and the pages it's on, with inconsistencies marked.
4. **Website basics table** (ID, item, PASS / FAIL / N/A with reason, evidence).
5. **Coverage:** a pages × widths × devices matrix (Done / Blocked with reason).
5a. **Screenshots reviewed: N of N** (every contact sheet opened), with what was found on them.
5b. **Visitor journeys:** the `journeys.py` table (visitor × way in × engine: PASS / FAIL / NOT TESTED / N/A) and the real-device rows. Never write PASS for a row that was only emulated or skipped.
6. **Not covered,** and **test data created** (enquiries sent, accounts made).

**Verdict: PASS** only when there are 0 Critical, 0 High, 0 open Review items, 0 FAIL rows in the visitor journeys and conditions, every screenshot reviewed (N of N), and every website basics Must item passes. NOT TESTED rows are listed for Bilal with what he needs to check. Medium and Low must be fixed before launch, unless Bilal explicitly accepts them in writing.

### 7.12 Fix loop and handover
1. websitebuilder fixes the bugs: no redesigns, the same design system, smallest change.
2. QA reruns the failed checks, then all the automatic passes again, then the real-phone checks for anything visible on phones. (Since 30 Nov 2026, top rule 3 applies: during the fix loop re-check the fixed items and their pages; the final full QA runs on dev before go live; live gets quick real-visitor checks after the deploy.)
3. When the verdict is PASS, deploy to **dev/staging** (bracket-devops). Live only after Bilal types "go live".
4. After Bilal says "go live" and the live checks (top rule 3, step 6) pass, delete that run's screenshots, contact sheets and temp QA files. Keep `REPORT.md` and every `.json` file, so the next run can still compare (regression, section 6). If Bilal doesn't go live, keep the screenshots until he says so. Never delete website files, images, `dist/` folders, deploy backups or the repo.
