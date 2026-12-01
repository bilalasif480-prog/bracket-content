# Brief: QA test packs + client test dashboard (Bilal, 1 Dec 2026 10:19)

> "pm QA agent: for every client site, make test cases and a Playwright script, and build one dashboard with a separate login per client and a Run tests button that shows the browser live, plus a video and a pass/fail report."

## Part 1 — standing rule for websiteqa (and bracket-qa for web parts)
Every time websiteqa tests a client site (including Bracket's own), it ALSO writes a **test pack** in `qa/<slug>-tests/`:
- `TEST-CASES.md` — numbered test cases (ID, page, steps, expected result, priority), plain English a client can read.
- `tests/<slug>.spec.ts` — a Playwright (1.64.1) script that runs those cases, one `test()` per case, case ID in the title. Base URL from `BASE_URL` env, never hard-coded staging passwords.
- `playwright.config.ts` — video `on`, screenshot `on`, trace `retain-on-failure`, JSON + HTML reporters, desktop + phone (390x844) projects.
- `README.md` — run in 3 steps for a non-technical client (install Node, `npm i`, `npm test`), and how to watch it (`npm run test:watch` = headed).
- `package.json` with `test` and `test:watch` scripts.
- The PM zips it as `<slug>-test-pack.zip` for Bilal to send. The zip is not committed.
Rules: no passwords, tokens, client customer data or real form submissions to live inboxes (forms are tested on staging or with the submit request mocked). Public repo.

## Part 2 — the dashboard (`qa-dashboard/`)
One app, one deploy, many clients.
- **Logins:** admin (Bilal) sees all clients; each client account sees only its own site(s). Passwords hashed (scrypt/bcrypt), httpOnly + Secure + SameSite session cookie, login rate limit, no sign-up page (admin creates accounts by CLI). The users file is outside git (`.gitignore`).
- **Run tests button:** runs that site's test pack. One run at a time per site, queued.
- **Live view:** the client watches the real browser click, type and open pages while it runs (Chromium CDP screencast streamed to the page, or noVNC; whichever is simpler and works headless on a Linux server). Show which test case is running and tick each green/red as it finishes.
- **After a run:** pass/fail report (per case, with screenshot on each step/failure), the full video to play and download, and a history of past runs.
- **Download:** the client can download their test pack zip.
- **Runs on:** a small Linux server (Hetzner CX23/CX33, not bought yet). Must also run in the Claude cloud for the demo (`PW_CHROMIUM`).
- **Brand:** Bracket profile (`business/bracket.md`): English, British spelling, calm and simple for non-technical owners.
- **Demo:** prove it end to end on a small fictional demo site shipped inside `qa-dashboard/demo-site/` (clearly labelled demo, made-up business, not a real client) with its test pack in `qa/demo-salon-tests/`.

## Team order (PM rule)
bracket-designer (short design spec) → websitebuilder (build) → websiteqa (QA incl. launch-check) → bracket-hacker (login/isolation/upload/command-injection attacks, since the app runs scripts) → fixes → retest. Not deployed until Bilal buys the server and says yes (bracket-devops).
