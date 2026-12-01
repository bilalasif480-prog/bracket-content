# QA report: client test dashboard (`qa-dashboard/`) + `qa/demo-salon-tests/`

websiteqa · 1 Dec 2026 · build tested: commit `0550c50` (websitebuilder: qa-dashboard + demo-salon test pack)
Against: `pm/briefs/qa-playwright-dashboard.md`, `design/qa-dashboard-design.md`, `business/bracket.md`, launch-check (parts that fit a local, not-deployed web app).
Ran in the Claude cloud (`scripts/cloud-env.sh`: preinstalled Chromium headless shell + system ffmpeg), `COOKIE_SECURE=0`, own throwaway accounts and sites in a separate gitignored data folder (not committed, deleted after).
Read-only: no code changed.

**Verdict: FAIL (not ready for the client demo yet): 0 Critical, 2 High, 6 Medium, 15 Low.**
The core works end to end: sign-in, isolation, Run tests, live view, queue, stop, report, video, history and pack download all work, with 0 JavaScript errors. The two High issues are both on the **phone live view**. Fix those, plus the Medium items in section 1, then retest. bracket-hacker is still due after this (brief team order).

What was run: 6 full test runs (20 checks each, computer + phone): all pass, unreachable site, broken site (4 failures), missing pack (error), stopped mid-run, plus a queue-and-leave run. Also a server kill mid-run. Every frame of the live stream was recorded and measured (146 frames). axe-core 4 + target-size + focus-ring + sideways-scroll checks at 1440, 390 and 320 wide with reduced motion. The downloaded zip was unzipped to a clean temp folder, `npm i` + `npm test` run on its own.

---

## 1. Findings, ranked

### Critical
None.

### High

**H1. On a phone the live view is too small to see (about 100 × 214 px)**
- Proof: at 390×844 the live screen box is 342×214 px (measured `#screen` rect), and the box keeps a 16:10 shape for both devices. The phone-sized stream (390×844 portrait) is scaled into that 214 px height, so the "watched" browser is about 100 px wide. That's the main feature, and you can't read it. The spec (3.4) asks for the phone frame to fill ~60% of the screen height. `.screen.phone` is in the CSS but never set, and it has the same 16:10 ratio anyway. On a computer (1440) the phone stream is also only about 260×560 inside an 896×560 box. That's readable, but it isn't the "390×844 phone frame centred" in the spec.
- Fix (websitebuilder): in `app.js`, set the screen's shape from the current check's project: on `check` running events, toggle `#screen.classList.toggle('phone', c.project === 'phone')`. In CSS: `.screen.phone { aspect-ratio: 390 / 844; height: min(60vh, 844px); width: auto; margin: 0 auto; }`. On desktop, give the phone frame `max-height: 70vh`. Also, frames from the phone project arrive in two sizes (390×844 and 416×900, due to device scale factor 3), so size the img with `object-fit: contain` on a fixed box rather than its natural size.

**H2. The live run page scrolls sideways on a phone**
- Proof: at 390 wide, `scrollWidth − clientWidth` was 10 px while running and 2 px when done. `.frame-wrap`, `#frame` and `aside.checks` end at x=392 on a 390 viewport. Cause: `.live` is a 1-column grid (`1fr` = `minmax(auto, 1fr)`), and the address bar is `white-space: nowrap`, so its min-content width pushes the column wider. The longer the site URL, the worse it gets: real staging URLs are longer than `127.0.0.1:4100`. The spec and brief both say no sideways scroll.
- Fix: `.live { grid-template-columns: minmax(0, 1fr); }` (and `minmax(0, 2fr) minmax(0, 1fr)` on desktop), plus `.frame-wrap, .checks { min-width: 0; }`. Retest at 320, 390 and 1440 with a long URL (for example `https://staging.example-client-name.co.uk/services/booking`).

### Medium

**M1. After "Stop it", the site page still says "Test running…"**
- Proof: clicked Stop test run → Stop it. I landed on `/sites/client-b` showing "Test running… · Watch it live", with history row "Running". The kill is asynchronous and the redirect happens before the run's state is saved. A client will think it didn't stop.
- Fix: in `server.js` `/runs/:id/stop`, wait for the run to settle before redirecting (have `runner.stopRun` return a promise that resolves on the child's `close`, with a 5 s cap). Or set the state to `stopped` straight away in `stopRun`, and let `execute` keep it.

**M2. Stopping a run loses everything the dialog promised to keep; a stopped run is shown as "Couldn't finish"**
- Proof: the stop dialog says "The checks so far will be kept." The stopped run (4 checks passed) has `result: null`, 0 screenshots, no video. `results.json` is never written because the process group gets SIGKILL. The report shows only "This test run was stopped" with no counts. TC-05 is left as `running` in run.json. On My sites and in History, the stopped run's badge says **"Couldn't finish"** (`badge()` treats every state other than done as an error). Leaving the queue also creates a "stopped" run: you land on a report saying "This test run was stopped" with nothing in it, and it appears in History.
- Fix: (a) stop with SIGTERM to the Playwright CLI first and wait up to ~5 s so reporters flush, then SIGKILL the group. (b) In `finalize` (or for stopped runs), turn leftover `running` checks into `not-run`, and work out passed/failed from the live statuses when there's no report. (c) Add a "Stopped" badge (grey, plain text). (d) "Leave the queue" should delete the queued run (no run.json, not in History) and redirect to the site page.

**M3. "Live view lost" never moves on to its second message, and gets stuck after a restart**
- Proof: I killed the server mid-run. The viewer showed "Live view paused. Reconnecting…" (correct). But 16.5 s later it still said "Reconnecting…": EventSource retries every ~3 s and fires `error` each time, and the handler does `clearTimeout(lostTimer)` and starts a new 15 s timer, so it never fires. After the server came back, the session was gone (in-memory sessions). The events stream returned 404 and the page stayed on "Reconnecting…" with no sign-in prompt.
- Fix (`public/app.js`): start the 15 s timer only if one isn't already running (`if (!lostTimer) lostTimer = setTimeout(…)`), and clear it to `null` on `open`. When `es.readyState === EventSource.CLOSED` (a 404/401 closes it for good), check `fetch('/sites', {redirect:'manual'})` and send the user to `/login?expired=1` if they've been signed out.

**M4. Green text fails contrast: "Working" / "Passed" badges and the "Passed" row text**
- Proof: axe `color-contrast` (serious) on every page that shows a pass. `--green-text #178a57` on white is **4.37:1**, used at 14px semibold (`.badge`) and 14px bold (`.check-list .state`), and AA needs 4.5:1. The spec allows `--green-text` only at bold 16px+ beside a tick.
- Fix: darken the green text token to `#147a4c` (about 5.3:1 on white, 4.8:1 on paper), or make those labels 16px bold and check again with axe. Icons and fills can stay `#1fa86b`.

**M5. The downloaded test pack only passes if the demo site is already running on the client's computer**
- Proof: unzipped `salon-a-test-pack.zip` (7 files, 5.8 KB) into a clean folder, `npm i` (3 packages, 0 vulnerabilities), `npm test` → **20/20 passed in 13.2 s**, with videos, screenshots and the HTML report. But that only works because the demo site was running on `127.0.0.1:4100`. `playwright.config.ts` falls back to `http://127.0.0.1:4100`, the demo site isn't in the zip, and the README never says to start it or which address is tested. A prospect following the README gets 20 "couldn't open the website" failures. For real client packs the same pattern means `npm test` with no `BASE_URL` tests localhost.
- Fix: (a) for real packs, set the default `baseURL` to the client's public site in `playwright.config.ts`. That's allowed, since only staging passwords are banned, not URLs. Say it in the README too: "By default this checks https://… ". (b) For the demo pack, either default to a hosted demo URL once there is one, or ship the demo site in the zip with `npm run demo-site` and a README line "Step 2b: in a second terminal run `npm run demo-site`".
- Also in the README (Low): Mac "New Terminal at Folder" first has to be switched on in System Settings → Keyboard → Keyboard Shortcuts → Services, so say that, or say "open Terminal, type `cd ` and drag the folder in". `npx playwright install chromium` could be a `postinstall` script so it's 2 commands, not 3. `npm run test:watch` (headed) couldn't be tested here (no display).

**M6. "Run tests" is offered for a site whose test pack doesn't exist, and fails as "a problem on our side"**
- Proof: a site with `--pack nopack-tests` (admin.js only warns) correctly shows the "Your test pack is being prepared" state for the download. But the red Run tests button is still there, and pressing it gives "The test run couldn't finish. This is a problem on our side…", which then shows as "Couldn't finish" on My sites.
- Fix: in `sitePage`, when `packDir(site.pack)` doesn't exist, swap the run panel for a disabled "Run tests" button plus the "Your test pack is being prepared. Bilal will let you know." line, and refuse `POST /sites/:slug/run` for it.

### Low

**L1. Known issue (check 7, book.html white frame): explained. The stream does not go blank between navigations.**
- Proof: all 146 frames of a full run were recorded, with timestamps, from the events stream and measured (pixel stddev). Exactly **20 frames were pure white (stddev 0)**: one per check, and always **the first frame of each check** (frame #0, 20–148 ms after the check starts). That's the brand-new test page painting `about:blank` before its first `goto`. Each one stays on screen **65–125 ms** (median ~85 ms) until the next frame replaces it. **Within** a check there are **0 white frames**, even across navigations (TC-02 clicks through 4 pages and TC-09/TC-10 each open 4 pages). Chromium keeps the old page painted until the new one paints, so between navigations the stream just holds the last frame. The "check 7 on book.html" frame is TC-07's first frame: the address bar shows `book.html` only because the fixture sends `page.url()` at send time, not at capture time. On 13 of the 20 white frames the fake address bar flashes "about:blank" to the client. The run video has the same short flashes (12 periods, 0.88 s in total out of 31 s).
- Fix (`qa/<pack>/tests/live.ts`; it's a shared fixture, so change it in every pack): don't forward frames until the page has made its first real navigation. For example, set `let ready = false; page.once('framenavigated', f => { if (f === page.mainFrame()) ready = true; });` and skip frames while `!ready || page.url() === 'about:blank'`. That way the viewer keeps the previous check's last frame instead of flashing white.

**L2. The admin list is grouped by client slug, not client name.** It shows `client-b`, `one`, `salon-a`. The spec (3.2) says client name. Fix: add an optional `clientName` to sites (admin.js `--client-name`) and use it in the H2.

**L3. The admin filter with no matches leaves a blank page.** For example "Running" when nothing is running. Fix: show "No sites match." when every group is hidden.

**L4. When one run is running and one is queued, the admin card says "Queued".** `lastRun` = the newest run. Fix: on My sites, prefer a running run, then queued, then the newest finished.

**L5. Report "Download video" button (top) is a link to `#video`, not a download.** Fix: make it the real `download` link (same as the one under the player), or rename it "Watch video".

**L6. "20 passed checks (show)" never changes to "(hide)".** The spec asks for "Show passed checks" / "Hide passed checks". Fix: switch the label on the `toggle` event.

**L7. Each check has two identical end screenshots.** For example TC-01: "Home page" + "End of the check". That's because the pack's `snap()` and `screenshot: 'on'` do the same thing. Fix: in `finalize`, drop the automatic `screenshot` attachment when the check already has a named one, or set `screenshot: 'only-on-failure'` in the pack.

**L8. "Takes about 17 sec" understates the wait.** It uses Playwright's `stats.duration`. The wall clock from Run tests to the report was 25–28 s, because of the check listing, browser start and video join. Fix: use `finished − started` from run.json.

**L9. Targets under 44 px.** "View" links in History are 34×44. Breadcrumb links are 17 px tall. The admin-only "Technical details" summary is 24 px tall. Site-card title links measure 24 px, but the whole card is the target, so that one is fine. Fix: `min-width: 44px` on History links, and `padding: 12px 0; display: inline-block` on breadcrumb links and `.tech summary`.

**L10. The checks list scroll area isn't keyboard-reachable (desktop), and the heading order skips.** axe flags `scrollable-region-focusable` on `#check-list` and `heading-order` (h3 in check cards with no h2). Fix: `tabindex="0"` + `aria-label="Checks"` on the list; make the check card summary text an `<h2>` (or the "What we checked" headings `<p class="label">`).

**L11. Peach focus ring on the white "All 20 checks passed" card is about 2.4:1.** `.frame :focus-visible { outline-color: peach }` also applies to the white done card inside the dark frame. Fix: `.done-card :focus-visible { outline-color: var(--ink); }`.

**L12. After the run ends, the red "LIVE" dot and "Pause live view" button stay.** Fix: hide both in `finish()`, or change the label to "Finished".

**L13. Visual details against the spec.** On the live page the header is capped at 1200 px while the content is 1440 px, so the logo sits ~120 px in from the content edge. The logo's `]` is red, but the token table says peach `]`. Fix: `.wide` pages also widen `.top`; set `.rb { color: var(--peach) }` if Bilal wants the spec version.

**L14. Server crash leaves the test running.** The test process is `detached`, so killing the server left the Playwright process and its Chromium running (still there 9.5 s later). On restart the run is correctly marked as an error. In production, systemd `KillMode=control-group` (already in the README) cleans this up, so this only matters for dev and the cloud demo. Fix (optional): on startup, kill any leftover process groups recorded in a pid file per active run.

**L15. Console output: 0 JS errors or warnings on every page, but Chrome logs 2 resource errors.** "401 (Unauthorized)" after a wrong sign-in and "404 (Not Found)" on the no-access page. Both come from the HTTP status, not from the app's code. The 404 for "not yours" and "doesn't exist" is a deliberate (good) choice over the spec's 403. Fix only if Bilal wants a clean console: answer the wrong-sign-in page with 200 (keep the 429 for lockout). Also, the offline bar says "We'll update this page when you're back", but nothing refreshes. Fix: on `online`, `location.reload()` for site/report pages, or change the text to "Reload this page when you're back."

For bracket-hacker (not a defect yet): the login lock is per IP **and** per account name, so anyone who knows a client's email can lock that client out for 15 minutes, and one office behind one IP locks everyone after 5 typos. That's a standard trade-off, so it's worth deciding on purpose.

---

## 2. What passed (with proof)

| Area | Result | Proof |
|---|---|---|
| Sign in page | PASS | Title "Sign in · Bracket tests". Copy matches spec 3.1 word for word. Show/Hide toggles type + label. No sign-up page. |
| Wrong details | PASS | "That email or password isn't right. Please try again." (no hint which). Email kept. 401. |
| Rate limit | PASS | 5 wrong → 6th and 7th get 429 "Too many tries. Please wait 15 minutes…". Right password while locked → 429. Spoofed `X-Forwarded-For` ignored with `TRUST_PROXY` off. |
| Session expired | PASS | Bad/old cookie → `/login?expired=1` with "You were signed out to keep your account safe…". Removed user → signed out on next request. |
| Cookie | PASS | `qa_sid` HttpOnly, SameSite=Strict, session cookie (Secure off only because of `COOKIE_SECURE=0` locally). New session id at sign-in. Sign out ends the session. |
| CSRF / cross-site | PASS | Wrong `_csrf` → 403. `Sec-Fetch-Site: cross-site` → 403. |
| Headers | PASS | CSP `default-src 'self'` with no inline, XFO DENY, nosniff, Referrer-Policy no-referrer, COOP/CORP, Permissions-Policy. HSTS when Secure. |
| Isolation (client B vs A) | PASS | Other client's site, zip, run report, `/live`, `/events`, video, screenshot and `POST /run` + `/stop` → all 404, same page as "doesn't exist". Path tricks on `/files/` → 404. `/internal/live` with a forwarded header → 404. |
| Site list, client | PASS | 2 sites → "Your websites" grid. 1 site → straight to the site page. 0 sites → "No websites here yet. Bilal will add yours…". Demo label shown. |
| Site list, admin | PASS (see L2–L4) | "All clients", groups, find box and filter work. Running badge with spinner. |
| Run tests | PASS | 20 checks (10 × computer + phone), ~25 s wall. Double-press by the same user reuses the run. |
| Live view | PASS on desktop (see H1/H2/L1 for phone and white frame) | ~11 frames/s, real page and address shown. Checks tick green with "Passed". "Check N of 20", elapsed time, device label, auto-scroll. |
| Queue | PASS | A second run on a busy site → "Another test run is going on this site. Yours is next in line (1 in the queue)…" + "Leave the queue" (see M2 for what leaving does). Site page shows "Test running… · Watch it live". |
| Stop | PASS with M1/M2 | Confirm dialog text + "Stop it"/"Keep going" as spec. Focus goes into the dialog. Keep going continues. Stop kills Playwright and Chromium (0 left). |
| Finished | PASS | Overlay "All 20 checks passed" + "See the report", focus moves to the heading, live region announces it. |
| Screen reader | PASS | `aria-live="polite"` announces only finished checks ("Check 1, Home page opens: passed") + the final result (21 announcements, no frames). Stream alt "Live view of the test browser". `<ol>` list. `<progress>` labelled "Checks done". One H1 per page. Skip link. |
| Reduced motion | PASS | 0 spinners visible, static "Checking now…". Auto-scroll instant. Smooth scroll off. Stream still plays + "Pause live view". |
| Report, passed | PASS | "Your website is working. All 20 checks passed.", date, length, "On a computer and on a phone", Run tests again. Steps/expected from TEST-CASES.md. Screenshot viewer: Previous/Next, arrow keys, Esc, focus returns to the thumbnail. |
| Report, failed | PASS | "4 checks need fixing. 16 of 20 passed." + "Send this report to Bilal…". Failed first, open. Plain errors: "The page showed "POA", which isn't what we expected.", "The "Book now" link wasn't on the page." Admin sees raw "Technical details", client doesn't. |
| Report, unreachable | PASS | "We couldn't open your website. Is it online? Check the address … in your browser." |
| Report, error | PASS | Ink (not red) banner "The test run couldn't finish. This is a problem on our side, not your website…" + Try again. No raw error to clients. |
| Video | PASS | One H.264 mp4, 1280×800, 31 s, 485 KB. Byte-range 206 works. 20 chapters with start times. Download `test-run-<id>.mp4` matches the file size. (Headless Chromium can't play H.264, which is a known limit. Real browsers do.) |
| History | PASS (see M2 badge) | Newest first, badge, "20/20 passed", length, View. "Show older runs" after 10 (code read; fewer than 10 runs here). |
| Pack download | PASS | `salon-a-test-pack.zip` 5.8 KB with size on the button. No node_modules/results inside. "Being prepared" disabled state when there's no pack. |
| Pack on its own | PASS with M5 | Clean folder: `npm i` OK. `npm test` 20/20 passed, 13.2 s. `test-results/` + `playwright-report/` made. Config matches the brief (video on, screenshot on, trace retain-on-failure, JSON+HTML, desktop + 390×844). |
| Layout 1440 / 390 / 320 | PASS except the live page at 390 (H2) | 0 px sideways scroll on sign-in, lists, site, report, no-access at all three widths. |
| Focus visible | PASS | Tabbed 25 stops on every page: every stop had a visible outline (3px ink). Card focus ring drawn on the whole card. |
| Wording | PASS | British English, en-GB dates ("1 Dec 2026, 07:51", 24-hour). No Playwright/spec/CDP/trace/JSON on client screens. "check", "test run", "test pack" used as the spec says. Only slip: "about:blank" in the address bar (L1). |
| Console | PASS | 0 JS errors/warnings across all pages and states (2 status lines, see L15). |
| Dependencies | PASS | `npm audit` 0 vulnerabilities (dashboard and pack). Playwright pinned 1.64.1. `qa-dashboard/data/` gitignored and never in git history. |

### Launch-check (parts that fit)
- 1A attack test: IDOR (site/run/file/zip/events/stop) blocked. Admin-only details hidden from clients. No sign-up (no bot sign-up surface). Brute force locked after 5. Payments, mass assignment and money rules don't apply. Deeper attacks (command injection via packs/site URL, SSE abuse, zip path tricks) are for bracket-hacker next.
- 1B: scrypt hashes, 12+ character passwords (admin.js rejects shorter), timing-safe dummy hash, session cookie flags, CSRF, headers, minimal child env, run files name-allow-listed. Not yet: two-factor for the admin, alerts/monitoring, backups tested. Those are deploy-time items for bracket-devops.
- 3 privacy: no real client data in the repo. The demo is labelled on every page. Test accounts are not committed.
- 4 readiness: README covers run/deploy/systemd/Caddy. No automated tests for the dashboard itself, no error tracking yet. That's fine for a demo, so note it before real clients.

## 3. Retest list for websitebuilder
H1, H2, M1–M6 first. Then rerun: a phone live run at 390 and 320 (stream at least 60% of the screen height, 0 px sideways scroll with a long URL), stop mid-run (site page shows Stopped with counts and screenshots), the server-kill test (message changes after 15 s), axe colour-contrast on the reports, and the pack from a clean folder following only the README.
