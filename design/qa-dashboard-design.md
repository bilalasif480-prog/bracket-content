# Client test dashboard (`qa-dashboard/`) — design spec

Owner: bracket-designer · 1 Dec 2026 · For: websitebuilder
Brief: `pm/briefs/qa-playwright-dashboard.md` · Brand: `business/bracket.md` (sections 4–5)
Audience: UK small-business owners who are not technical. They want one answer: "Is my website working?"

## 1. The look (one line)
Paper background, white cards with a thin ink border, one red action per screen, ink for everything else, green only for passed ticks. Calm, lots of space, no jargon.

### Tokens
| Token | Value | Use |
|---|---|---|
| `--ink` | `#201e1d` | text, borders, secondary buttons, live-view frame |
| `--paper` | `#f3f2f2` | page background |
| `--card` | `#ffffff` | cards |
| `--red` | `#ec3013` | the ONE main button per screen (large text only, see 7) |
| `--red-text` | `#c42810` | "Failed" text and error messages (5.1:1 on paper) |
| `--peach` | `#ff8360` | `]` in the logo, focus ring on dark panels |
| `--green` | `#1fa86b` | pass tick icons and progress fill only (never as text colour) |
| `--green-text` | `#178a57` | only beside a tick icon, bold 16px+ |
| `--muted` | `#5c5856` | secondary text, dates (6.3:1 on paper) |
| `--radius` | 12px cards, 10px buttons, 999px badges |
| `--space` | 4 / 8 / 16 / 24 / 32 / 48 |

Fonts: Archivo 800 for headings (H1 32px desktop / 26px phone, H2 22/20), Archivo 400/600 for body at 16px (never under 14px), JetBrains Mono 13px for small labels only (case IDs like `TC-04`, dates, run numbers). Line height 1.5 body, 1.2 headings.

Logo: `[ BRACKET ]` top left, red brackets on paper. Header right: the user's name + "Sign out".

## 2. Words
Plain English, British spelling, no tech words on client screens. Never show: Playwright, spec, CDP, trace, stack trace, exit code, JSON. Say "check" for a test case, "test run" for a run, "test pack" for the zip.
| Tech | Client sees |
|---|---|
| test case | check |
| passed / failed | Working / Not working (badge), "Passed" / "Failed" in detail |
| project desktop / phone | "On a computer" / "On a phone" |
| error (run crashed) | "The test run couldn't finish" |

## 3. Screens

### 3.1 Sign in
- Centre card, max 400px wide: logo, H1 "Sign in to your test dashboard", Email, Password (with "Show" toggle), red button "Sign in".
- Under the button, muted: "No account yet? Ask Bilal to set one up for you." (no sign-up page, per brief). No "forgot password" link; instead: "Forgotten your password? Message Bilal and he'll reset it."
- Wrong details: "That email or password isn't right. Please try again." (never say which one).
- Rate limited: "Too many tries. Please wait 15 minutes and try again." (use the real wait time from the server).
- Session expired (any screen): back to sign in with a note "You were signed out to keep your account safe. Please sign in again."

### 3.2 My sites
- H1 "Your websites". One card per site in a grid (3 across desktop, 1 on phone).
- Card: site name (H2), address in muted mono, status badge from the last run ("Working" green tick / "Not working" red cross / "Not tested yet" grey), "Last checked 1 Dec 2026, 14:05", button "Open" (ink outline). Whole card clickable, one tab stop.
- Admin (Bilal) sees the same page titled "All clients", grouped by client name (H2 per client), plus a search box "Find a client or site" and a filter: All / Not working / Running.
- Client with one site: skip this screen and go straight to the site page (keep "Your websites" in the header for consistency only if they have 2+).
- Empty: "No websites here yet. Bilal will add yours when your test pack is ready."

### 3.3 Site page
Top to bottom:
1. Breadcrumb "Your websites / Salon Demo" + H1 site name + address.
2. **Run panel** (the hero card): the big red button **"Run tests"** (min 56px tall, full width on phone, 280px on desktop). Next to it, muted: "Takes about [N] minutes. You can watch it live." (N from the last run's length; hide the line if no history.)
3. **Last result** card: big badge "Working" or "Not working", "12 of 12 checks passed" (or "10 of 12 passed, 2 failed"), date, buttons "See report" (ink) and "Watch video" (ink outline).
4. **History** list: newest first, 10 then "Show older runs". Row = date + time, result badge, "11/12 passed", length ("3 min"), "View" link. On phone each row is a stacked card.
5. **Test pack** card: "Your test pack" + one line "The same checks, to run on your own computer. Instructions are inside." + button "Download test pack (.zip)" with file size.

### 3.4 Live run
Desktop (≥1024px): two columns.
- Left, ~66%: **live browser view**, ink frame with a fake address bar showing the page being tested, a small red dot + "LIVE" label (mono) top right of the frame. The stream keeps its own aspect ratio (16:10 for "On a computer", 390×844 phone frame centred for "On a phone").
- Right, ~34%, sticky: progress bar (green fill) + "Check 5 of 12" + time elapsed; then the **checks list**: each row = status icon, `TC-05` mono, plain name ("Booking form sends"), and on the running one a spinner and "Checking now…". Done rows: green tick + "Passed" or red cross + "Failed". The list auto-scrolls to the running row unless the user has scrolled it.
- Above both: H1 "Testing Salon Demo" + device label + ink outline button "Stop test run" (asks to confirm: "Stop this test run? The checks so far will be kept." Buttons "Stop it" / "Keep going").
Phone (390px): live view on top at full width (phone frame scaled to fit ~60% of screen height), progress bar sticky under it, checks list below.
When finished: the view freezes on the last frame with an overlay card: "All 12 checks passed" (or "2 of 12 checks failed") + red button "See the report". Move focus to that card's heading.
Screen-reader: an `aria-live="polite"` region announces only each finished check ("Check 5, Booking form sends: passed"), not every frame. The video stream gets `aria-label="Live view of the test browser"`.

### 3.5 Report
1. **Summary banner** at the top, full width: big icon + "Your website is working. All 12 checks passed." or "2 checks need fixing. 10 of 12 passed." Then date, length, device(s). Buttons: "Download video" (ink), "Download report (PDF)" only if built, "Run tests again" (red).
2. **Failed first:** the failed checks are listed before the passed ones, open by default; passed ones collapsed under "10 passed checks (show)".
3. **Check card:** `TC-07` mono + name + Passed/Failed badge; "What we checked" (the plain steps from TEST-CASES.md), "What should happen", and for failures "What happened instead" in plain words (websitebuilder maps common errors: element not found → "The [button name] wasn't on the page"; timeout → "The page took too long to load"; else "Something on this page didn't work as expected"). Screenshots as a row of thumbnails (2 across phone, 4 desktop) with step captions; tap opens a full-size viewer with Previous/Next and Esc to close.
4. **Video player:** native `<video controls>` (keyboard friendly), 16:9 desktop / full width phone, with chapter list beside it on desktop (below on phone): each check name jumps to its start time. Button "Download video (.webm, 18 MB)".
5. Admin only: a collapsed "Technical details" section (raw error, trace download). Clients never see it.

## 4. States and messages
| State | Where | What the user sees |
|---|---|---|
| Empty (never run) | Site page | Last result card: "No test runs yet. Press Run tests to check your website." History hidden. |
| Running | Site page | Red button becomes a disabled ink button "Test running…" + link "Watch it live". Card badge on My sites: "Running" with spinner. |
| Queued | Site page / Live run | "Another test run is going on this site. Yours is next in line ([position] in the queue). You can stay on this page; it starts by itself." Button "Leave the queue". |
| Passed | Report | Green tick banner: "Your website is working. All [N] checks passed." |
| Failed (site problem) | Report, badges | Red cross banner: "[X] checks need fixing." + under it: "We've told Bilal. You don't need to do anything." (only if the app really notifies him; else "Send this report to Bilal and he'll look at it.") |
| Error (run couldn't finish) | Live run / Report | Ink banner, not red: "The test run couldn't finish. This is a problem on our side, not your website. Please try again in a few minutes." Button "Try again". Never show raw errors to clients. |
| Live view lost | Live run | Over the frame: "Live view paused. Reconnecting…" then after 15 s "The test is still running. You'll see the full video when it ends." Checks list keeps updating. |
| Site unreachable | Report | "We couldn't open your website. Is it online? Check the address [URL] in your browser." |
| No permission | Any URL of another client's site | Plain page, 403, no site name leaked: "You don't have access to this page." Button "Back to your websites". Same page for "not found" so IDs can't be guessed. |
| Download not ready | Test pack | Disabled button + "Your test pack is being prepared. Bilal will let you know." |
| Loading | Lists | Grey skeleton cards (no shimmer when reduced motion is on). |
| Offline | Any | Top bar: "You're offline. We'll update this page when you're back." |

## 5. Microcopy (all buttons and labels)
- Sign in: "Sign in" · "Show" / "Hide" (password) · "Sign out"
- My sites: "Open" · "Find a client or site" (admin) · "Not tested yet" · "Running"
- Site page: "Run tests" · "See report" · "Watch video" · "Show older runs" · "View" · "Download test pack (.zip)"
- Live run: "Stop test run" · "Stop it" / "Keep going" · "Checking now…" · "Check 5 of 12" · "See the report" · "Leave the queue"
- Report: "Run tests again" · "Download video" · "Show passed checks" / "Hide passed checks" · "Previous" / "Next" / "Close" (viewer)
- Errors: "Try again" · "Back to your websites"
- Page titles (`<title>`): "Sign in · Bracket tests", "Your websites · Bracket tests", "[Site] · Bracket tests", "Testing [Site] · Bracket tests", "Report [date] · [Site] · Bracket tests".
- Dates in UK format: "1 Dec 2026, 14:05" in the viewer's local time (UK clients), 24-hour.

## 6. Layout and breakpoints
- Max content width 1200px, 24px side padding desktop, 16px phone.
- Breakpoints: phone < 640px, tablet 640–1023px (single column, live view on top like phone), desktop ≥ 1024px.
- Header 64px; on phone the user name hides, "Sign out" stays.
- Test at 390×844 and 1440×900. No horizontal scroll at 320px.
- Sticky elements on phone: only the progress bar on the live run screen.

## 7. Accessibility (WCAG 2.1 AA)
- **Contrast** (checked): ink on paper 14.9:1; muted on paper 6.3:1; `--red-text` on paper 5.1:1. White on `--red` is 4.2:1, so red buttons use **bold 19px+ text** (large text, passes 3:1) — "Run tests" is 20px bold. Any small red button uses `--red-text` background instead (white text 5.7:1). Green `#1fa86b` is 2.7:1 on paper: icons and fills only, always paired with a word ("Passed"); a pass/fail is never shown by colour alone (tick vs cross shape + text).
- **Focus:** visible on everything: 3px ink outline + 2px offset on paper, 3px peach outline on the dark live-view frame. Never `outline: none` without a replacement. Logical tab order; skip link "Skip to main content".
- **Targets:** every button, link row, thumbnail and toggle at least 44×44px; 8px gap between targets.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, no auto-scroll animation, no spinners (use static "Checking now…" text), no skeleton shimmer, progress bar jumps instead of easing. The live stream itself still plays (it is content the user asked for), but add a "Pause live view" button for everyone.
- **Screen readers:** one H1 per page; badges have text, not just icons; the checks list is a `<ol>`; progress is a real `<progress>` with label "Checks done"; live region as in 3.4; screenshots have alt "Step 2: booking form filled in" from the step caption; video has a visible title.
- **Forms:** labels above fields, errors under the field in `--red-text` with an icon, linked by `aria-describedby`, focus moves to the first error.
- Text resizes to 200% without loss; no text in images.

## 8. Notes for websitebuilder
- Keep it one small app; plain HTML/CSS with a little JS is fine. Fonts self-hosted (`@fontsource`), no external CDNs.
- One component set: Button (primary red / secondary ink / outline / disabled), Badge (Working, Not working, Not tested yet, Running, Queued), Card, Check row, Screenshot viewer, Banner (pass / fail / error / info).
- Demo site in `qa-dashboard/demo-site/` shows a visible "DEMO — made-up business" label on every page; the dashboard shows "Demo" beside its name.
- No real client names, emails or screenshots of real customer data in the repo.
- Unknowns in [BRACKETS] above (run length, queue position, file sizes) come from real data at runtime; never hard-code them.
