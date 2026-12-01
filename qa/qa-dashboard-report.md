# QA report: client test dashboard (`qa-dashboard/`) + `qa/demo-salon-tests/`

## Retest 2, 1 Dec (commit `bb99da2`, "qa-dashboard fixes round 3")

**Verdict: PASS: R1, L1, L8 and N1 all pass, the full-flow regression passes on desktop and phone, and the downloaded pack runs on its own. No new findings.** The only open item is L15 (optional console status lines, Low, unchanged).
QA has nothing blocking. bracket-hacker's last retest (`384aad8`) was on the round-2 build, so it should confirm round 3 (egress/IPv6 changes) before bracket-devops, and then only with Bilal's yes.

| ID | Result | Proof |
|---|---|---|
| R1 offline site | **PASS** | `http://127.0.0.1:4999` (nothing listening): finished in **30.7 s** (was 374 s). Banner "We couldn't open your website. Is it online? Check the address … in your browser." **0 passed**, 20 × "We couldn't open the website. It may be offline." `unreachable: true`. Raw error `net::ERR_EMPTY_RESPONSE` (a real network error, no proxy page). Site page: "Not working · 0 of 20 passed, 20 failed". |
| L1 white frame at check start | **PASS** | Full desktop + phone run: **131 frames, 0 white** (was 6, round 1: 20). Every check still shows frames (3–12 each). "about:blank" in the address bar: 0. |
| L8 "Takes about" | **PASS** | run.json duration **27.4 s**. The done event reached the viewer 27.3 s after Run tests. The site page and History both say "27 sec" (the next run "22 sec"). It now matches the real wait. |
| N1 no-pack page contradicts itself | **PASS** | No Pack Yet: disabled "Run tests" + "Your test pack is being prepared. Bilal will let you know." (once). "Last result: No test runs yet." (no "Press Run tests"). Download button disabled with no repeated line. A forced POST → 303 back, no run. |

**Public-style runs (IPv4/IPv6 rules changed).** Sites added **without** `--allow-local`: `https://93.184.215.14/` (public IPv4) and `https://[2606:4700:4700::1111]/` (public IPv6), accepted by admin.js. The cloud has no direct internet, so neither site can load here. What matters is that the egress proxy let them through rather than blocking them:
- Public IPv4 run: raw error `net::ERR_CERT_AUTHORITY_INVALID`. A TLS connection was actually made through the proxy (the sandbox's own interception answered), so it was **not** policy-blocked. Report: "We couldn't open your website", 40 s, 0 passed.
- Public IPv6 run: `net::ERR_EMPTY_RESPONSE` (connection attempted, no IPv6 route here, not a 403). 32 s, same correct banner.
- Direct probe of `lib/egress.js` (CONNECT via curl). `93.184.215.14:443` → **200**, `8.8.8.8:443` → **200**, `[2606:4700:4700::1111]:443` → attempted (dropped, no route). `127.0.0.1`, `169.254.169.254`, `10.0.0.1`, `[::1]`, `[::ffff:7f00:1]`, `[::ffff:a9fe:a9fe]` → **403** blocked.
- `isPrivate()`: public for 93.184.215.14, 8.8.8.8, 1.1.1.1, 2606:4700:4700::1111, 2a00:1450:…, ::ffff:93.184.215.14, ::ffff:5db8:d70e. Private for 127/8, 10/8, 172.16/12, 192.168/16, 169.254.169.254, 100.64/10, 0.0.0.0, ::, ::1, fe80::, fd00::, ::ffff:127.0.0.1, ::ffff:7f00:1, ::ffff:169.254.169.254, 64:ff9b::7f00:1, 2002:7f00:1::.
- admin.js refuses `https://169.254.169.254/` (private) and `https://does-not-resolve.example/` (DNS failed).
- The local demo (added with `--allow-local`) still runs: 20/20.

**Full-flow regression: PASS**
- Desktop 1440: sign-in, wrong details, expired note. Isolation: another client's site, zip, run, events, run/stop POST all 404. Bad CSRF / cross-site 403. Sign out. 1-site redirect, empty state, admin "All clients" + "No sites match.".
- Run tests → live view, 20/20 ticks, 21 announcements, finish card with focus. Queue ("Other test runs are going on right now… 1 in the queue") + leave queue → back to the site page, no run kept. Admin card "Running".
- Report: banner, "Hide passed checks (20)", 28 thumbnails, viewer keys/Esc, mp4 (range 206, 20 chapters), top "Download video" is a real download, pack zip 12.5 KB. Broken site: "4 checks need fixing. 16 of 20 passed." with plain reasons.
- Stop: lands on "Stopped after 3 of 20 checks: 3 passed, 0 failed", stopped report keeps counts.
- New 30 s rule: a second Run tests within 30 s → site page with "A test run was just started. Please wait half a minute before starting another one." 0 px sideways scroll at 390.
- Phone 390: live screen `phone` 234×506 (60% height), desktop checks 342×214. Phone 320: 177×384. Sideways scroll **0 px** while running, with a 98-character URL, and when done. Controls and LIVE dot hidden at the end.
- 0 JS console errors (the only lines are the known L15 401/404 status lines).

**Downloaded pack, clean folder, README only: PASS.** Zip = 15 files (README, TEST-CASES, config, spec, live.ts, package.json, .gitignore, demo-site ×8; nothing else). `npm install` (0 vulnerabilities; the browser download is blocked in the cloud, so the cloud's Chromium was used). `npm run demo-site` → "Demo site on http://127.0.0.1:4100". Second terminal `npm test` → **20 passed (14.3 s)**, `playwright-report/` + `test-results/` made.

---

## Retest 1 Dec (commit `cf97edf`, "qa-dashboard fixes round 2")

**Verdict: FAIL: 1 new High regression (R1). Of the 23 round-1 findings, 20 PASS, 1 partial (L1) and 2 FAIL (L8, L15, both Low). One new Low (N1).**
Every High and Medium from round 1 is fixed. The blocker is new: the egress proxy added in this round breaks the "site is offline" case (R1).
The demo site's move to `qa/demo-salon-tests/demo-site/` is approved by the PM and is not a finding.

How it was run: fresh throwaway accounts and sites in the gitignored data folder (deleted after). Sites were added with `--allow-local`. I ran 9 full runs and 1 queued-then-left run: passing site at desktop 1440 (with queue + leave), phone 390 and 320 live runs, a broken site, an offline site, a stop mid-run, and two server-kill runs. Every live frame was recorded and measured again. axe + target-size + focus + sideways-scroll checks ran at 1440/390/320 with reduced motion. The downloaded zip was run in a clean folder following only its README.

### New finding

**R1 (High, regression). An offline website now takes ~6 minutes, is reported as "18 checks need fixing", and 2 checks falsely pass.**
- Proof: site `http://127.0.0.1:4999` (nothing listening). Round 1: 25 s, banner "We couldn't open your website. Is it online?", all 20 failed. Now: 374 s (6 min). `unreachable: false`. Banner "18 checks need fixing. 2 of 20 passed." TC-10 "Pages fit the screen" **passed** on computer and phone. The reasons given are wrong ("The "Demo Salon" link wasn't on the page."). Every screenshot is a plain page reading **"Blocked by the test server: upstream error"**, which is tech wording shown to a client.
- Cause: `lib/egress.js` answers a failed upstream connection (refused, DNS failure, timeout) with an HTTP **403 page** (`deny(res, 'upstream error')`), and the CONNECT path just drops the socket. Chromium therefore loads a normal page instead of getting `net::ERR_…`. `plainError()` never sees an unreachable error, and each check waits its full 30 s timeout.
- Fix (websitebuilder): for upstream connect/DNS errors, don't send an HTTP page. Destroy the client socket (`res.socket.destroy()` / `sock.destroy()`), or answer **502** with `Connection: close` and no body. That way Chromium raises `net::ERR_TUNNEL_CONNECTION_FAILED` / `ERR_EMPTY_RESPONSE`. Then add `ERR_TUNNEL_CONNECTION_FAILED|ERR_EMPTY_RESPONSE|ERR_PROXY_CONNECTION_FAILED` to the unreachable regex in `plainError()`. Keep the 403 "blocked" page only for real policy blocks (private address), and word it plainly if a client can ever see it. Retest: an offline site must finish in under a minute with the "We couldn't open your website" banner and 0 passes.

**N1 (Low, new). The site page for a site with no pack contradicts itself.** The Run panel shows a disabled "Run tests" with "Your test pack is being prepared…". Right below, "Last result" says "Press Run tests to check your website.", and the "being prepared" line appears a second time in the test pack card. Fix: when `!canRun`, have "Last result" say "No test runs yet." only, and show the "being prepared" line once.

### Round 1 findings

| ID | Result | Proof (this retest) |
|---|---|---|
| H1 phone live view too small | **PASS** | At 390×844 the screen gets class `phone` during phone checks and measures **234×506** (60% of the height), picture 234×506. At 320×640 it's 177×384. At 1440 the phone frame is 291×630. Shows "On a phone". Desktop checks keep 16:10 (342×214 at 390). |
| H2 live page sideways scroll at 390 | **PASS** | `scrollWidth − clientWidth` = **0** at 390 and 320, while running and when done, also with a 98-character staging URL forced into the address bar. No element past the right edge. |
| M1 Stop lands on "Test running…" | **PASS** | After "Stop it" I landed on the site page showing "Last result: **Stopped**. Stopped after 3 of 20 checks: 3 passed, 0 failed." History: "Stopped · 3/20 passed · 5 sec". |
| M2 stopped run loses results / "Couldn't finish" / leave queue | **PASS** | Stopped run: `result {passed 3, failed 0}`, screenshots kept (TC-01 1, TC-02 4, TC-03 1), per-check videos + a 93 KB mp4. The unfinished check is "Not run". Badge "Stopped" on My sites and History. Report: "3 checks passed and 0 failed before it stopped." Leaving the queue goes back to the site page and leaves no run record (6 run folders = 6 real runs). |
| M3 live view lost | **PASS** | Killed the server mid-run. t+1.5 s: "Live view paused. Reconnecting…". t+16.5 s: "The test is still running. You'll see the full video when it ends." After the restart (sessions gone) the page went by itself to `/login?expired=1`. |
| M4 green text contrast | **PASS** | `--green-text` is now `#147a4c`. axe colour-contrast: 0 violations on all pages at 1440/390/320 (was serious ×20 on reports). |
| M5 pack only works with demo site running | **PASS** | Clean folder, README only. `npm install` (3 packages, 0 vulnerabilities; the postinstall browser download is blocked in the cloud, which is expected, so the cloud's Chromium was used), `npm run demo-site` → "Demo site on http://127.0.0.1:4100" (served from the zip's own `demo-site/`), second terminal `npm test` → **20 passed (13.7 s)**, report + results made. README now says which site is checked, explains the two terminals, and has an easier Mac terminal step. |
| M6 Run tests offered with no pack | **PASS** (see N1) | "Run tests" disabled + "Your test pack is being prepared. Bilal will let you know." A forced `POST /sites/client-b-nopack/run` → 303 back to the site page, no run created. |
| L1 white frame at check start | **PARTIAL (Low, open)** | White frames down from 20 to **6 per run** (desktop TC-02, 04, 05, 08, 09, 10; phone 0), each still the check's first frame, shown **69–96 ms**. "about:blank" in the address bar: 0 (was 13). Cause: `framenavigated` fires on commit, before the new page's first paint. Fix in `tests/live.ts`: set `ready` on the main frame's first `load` (`page.once('load', …)`) or `domcontentloaded`, not on `framenavigated`. Belt and braces: skip a frame that is the same bytes as a blank frame (all 6 were the identical 6,283-byte JPEG). |
| L2 admin grouped by slug | **PASS** | Headings "Client B Ltd", "Salon A Ltd" (`--client-name`). A site without a name falls back to the slug ("one"). |
| L3 empty filter blank page | **PASS** | "No sites match." shown when nothing matches. |
| L4 admin card "Queued" while running | **PASS** | Card shows "Running" while one run is running and one waiting. |
| L5 "Download video" was an anchor | **PASS** | Top button now `href=/runs/<id>/files/video.mp4`, `download=test-run-<id>.mp4`. |
| L6 "(show)" never changes | **PASS** | Summary reads "Hide passed checks (20)" when open, "Show passed checks (N)" when closed. |
| L7 duplicate end screenshot | **PASS** | 28 thumbnails on a passing run (was 48). No "End of the check" next to a named step on passed checks. Failed checks keep it. |
| L8 "Takes about" understates | **FAIL (Low)** | Still "Takes about 17 sec". run.json `finished − started` = 16.96 s, but the page got `done` **23 s** after Run tests was pressed. `finished` is stamped before `buildVideo` (ffmpeg join ~6 s). Fix: in `execute()`, take `finished` after `await buildVideo(...)`, or show "about N" from `created` to the done event. |
| L9 small targets | **PASS** | 0 targets under 44 px on site, report, live and admin report pages (History "View", breadcrumbs, "Technical details" fixed). Only site-card title links measure 24 px, and the whole card is the target. |
| L10 scroll region / heading order | **PASS** | axe: 0 `scrollable-region-focusable` (`#check-list` has `tabindex=0`, `aria-label="Checks"`), 0 `heading-order` (check titles are h2). |
| L11 peach focus ring on white card | **PASS** | Focused `#done-title`: `3px solid rgb(32,30,29)` (ink). |
| L12 LIVE dot / Pause stay after the end | **PASS** | When done, `#live-controls` and `#live-dot` are hidden (390, 320, 1440). |
| L13 header misaligned / logo `]` | **PASS** | Live page: logo x=24 = content x=24 (was 144 vs 24). `]` is peach `rgb(255,131,96)`. |
| L14 test keeps running after a server crash | **PASS** | Killed the server mid-run and restarted it 0.8 s later: 0 leftover test processes for my runs, and the run was marked error/restart. |
| L15 console status lines / offline text | **FAIL (Low, optional)** | Offline bar now says "You're offline. Reload this page when you're back." (fixed). Chrome still logs "401 (Unauthorized)" after a wrong sign-in and "404 (Not Found)" on the no-access page. Still 0 JS errors anywhere. Optional, as in round 1. |

### Regression run (desktop 1440 + phone 390): PASS apart from R1
Sign-in copy, Show/Hide, wrong-details message, expired note, rate limit (unchanged screens). Isolation: another client's site, zip, run, events, files, run/stop POSTs all 404. CSRF and cross-site 403. Sign out. 1-site redirect, empty state, 2-site grid, admin "All clients" + find + filter. Run tests → live view at ~11 frames/s, ticks, "Check N of 20", announcements (21, finished checks only), finish card with focus. Queue message: "Other test runs are going on right now. Yours is next in line (1 in the queue)…". Report: pass and fail banners, plain errors ("The page showed "POA"…", "The "Book now" link wasn't on the page."), viewer keys, video (H.264 1280×800, range 206, chapters), downloads. Reduced motion: 0 spinners. 0 px sideways scroll on every page at 1440/390/320. 0 JS console errors.

Next: websitebuilder fixes R1 (plus L1, L8, N1 if quick), then retest R1 only. After that, ready for Bilal's demo.

---

## Round 1 (commit `0550c50`)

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
