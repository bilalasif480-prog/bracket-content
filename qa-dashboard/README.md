# Bracket client test dashboard (`qa-dashboard/`)

One small Node app. Each client signs in, sees only their own website(s), presses **Run tests**, watches the real browser live, and gets a pass/fail report, a video and a history. Bilal (admin) sees every client.
Brief: `pm/briefs/qa-playwright-dashboard.md` · Design: `design/qa-dashboard-design.md`. Not deployed.

## How it works

- `server.js` — plain Node `http`, no framework. Server-rendered pages, `public/app.js` + `public/app.css` (no inline JS/CSS; strict CSP).
- `lib/store.js` — users and sites in `data/users.json` / `data/sites.json` (gitignored). scrypt password hashes.
- `lib/runner.js` — runs a site's test pack from `qa/<pack>/`: copies the pack into `data/runs/<id>/pack`, links this folder's `node_modules` (Playwright **1.64.1**), then runs the fixed command `node node_modules/@playwright/test/cli.js test` (no shell, no user input; the site URL comes from `sites.json`). One run per site at a time, the rest queue. Timeout (`RUN_TIMEOUT_MS`, default 10 min) and Stop both kill the whole process group.
- **Live view:** each pack has a shared fixture `tests/live.ts`. When the dashboard runs the pack it sets `QA_LIVE_URL` + a per-run random `QA_LIVE_TOKEN`; the fixture opens a CDP session on the test page, calls `Page.startScreencast` (JPEG), and POSTs each frame (dropping frames while one is in flight) plus "check started / finished" to `/internal/live/<run>` on 127.0.0.1. The server forwards them to the viewer over Server-Sent Events (`/runs/<id>/events`, auth-checked). Run on its own (client's computer), the fixture does nothing.
- **After the run:** the JSON report gives each check's result, screenshots and error (mapped to plain English; raw error only for the admin). Each check's Playwright video is scaled onto 1280×800 and joined into one mp4 with chapters (ffmpeg). Without ffmpeg the per-check `.webm` files are kept and played one by one.
- **Test pack download:** zip of `qa/<pack>/` without `node_modules`, `test-results`, `playwright-report`.
- `demo-site/` — "Demo Salon", a made-up business (labelled on every page). `node demo-site/serve.js` serves it on 127.0.0.1:4100.

### Security
- Sign-in only (no sign-up). scrypt hashes; a dummy hash is checked for unknown names, so timing doesn't reveal accounts.
- Session cookie `HttpOnly; SameSite=Strict; Secure` (set `COOKIE_SECURE=0` only for plain-http localhost). Sessions are in memory: a restart signs everyone out.
- CSRF: a token per session on every POST, a pre-login token on the sign-in form, and cross-site POSTs (`Sec-Fetch-Site`) are refused.
- Login rate limit: 5 wrong tries per IP or per account → locked for 15 minutes.
- Isolation: every site, run, file, live stream, zip and action is looked up through the signed-in user's own sites. Another client's item and an item that doesn't exist get the same 404 page.
- Run files are only served through `/runs/<id>/files/<name>` after that check; names must match `[a-z0-9-]+.(png|jpg|mp4|webm)`.
- Headers: CSP (`default-src 'self'`, no inline script), `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer`, COOP/CORP, HSTS when Secure.
- The test child process gets a minimal environment (PATH, HOME, BASE_URL, live URL/token, browser paths), never the server's other secrets.
- Test packs are code that runs on the server: only add packs Bracket wrote and reviewed.

## Admin CLI

```
node admin.js add-user owner@client.co.uk --client client-slug   # asks for the password (12+ characters)
node admin.js add-user bilal@example.com --admin
node admin.js set-password owner@client.co.uk
node admin.js remove-user owner@client.co.uk
node admin.js add-site client-slug --client client-slug --name "Client Ltd" --url https://staging.client.co.uk --pack client-slug-tests
node admin.js remove-site client-slug
node admin.js list
```
Add `--demo` to `add-site` to show a "Demo" label.

## Run it locally / in the Claude cloud

```
cd qa-dashboard
npm ci
source scripts/cloud-env.sh            # Claude cloud only: preinstalled Chromium + system ffmpeg for video
node demo-site/serve.js &              # demo site on 127.0.0.1:4100
node admin.js add-user admin@demo.test --admin
node admin.js add-user owner@demo-salon.test --client demo-salon
node admin.js add-site demo-salon --client demo-salon --name "Demo Salon" --url http://127.0.0.1:4100 --pack demo-salon-tests --demo
COOKIE_SECURE=0 node server.js         # http://127.0.0.1:3000
```
`scripts/demo-walkthrough.js` signs in, presses Run tests and records the dashboard (`QA_USER`, `QA_PASS`, `OUT` env vars).

Environment variables: `PORT` (3000), `HOST` (127.0.0.1), `COOKIE_SECURE` (1), `TRUST_PROXY` (0; set 1 behind Caddy), `RUN_TIMEOUT_MS`, `QA_DATA_DIR` (`./data`), `QA_PACKS_DIR` (`../qa`), `DISPLAY_TZ` (Europe/London), `PW_CHROMIUM` (path to Chromium, optional), `PLAYWRIGHT_BROWSERS_PATH`, `FFMPEG` / `FFPROBE`.

## Server setup (Ubuntu 24.04, Hetzner CX23/CX33) — for bracket-devops, after Bilal says yes

1. Base:
   ```
   sudo apt update && sudo apt install -y git ffmpeg debian-keyring debian-archive-keyring apt-transport-https curl
   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
   sudo adduser --system --group --home /srv/qa qa
   ```
2. Code (as `qa`): `sudo -u qa git clone https://github.com/<owner>/bracket-content /srv/qa/bracket-content`, then
   ```
   cd /srv/qa/bracket-content/qa-dashboard
   sudo -u qa npm ci
   sudo npx playwright install-deps chromium
   sudo -u qa PLAYWRIGHT_BROWSERS_PATH=/srv/qa/pw-browsers npx playwright install chromium ffmpeg
   ```
3. Accounts and sites: `sudo -u qa node admin.js add-user … ` (see above). `data/` is created with 0700 permissions.
4. systemd — `/etc/systemd/system/qa-dashboard.service`:
   ```ini
   [Unit]
   Description=Bracket client test dashboard
   After=network.target

   [Service]
   User=qa
   Group=qa
   WorkingDirectory=/srv/qa/bracket-content/qa-dashboard
   ExecStart=/usr/bin/node server.js
   Environment=PORT=3000 HOST=127.0.0.1 TRUST_PROXY=1 PLAYWRIGHT_BROWSERS_PATH=/srv/qa/pw-browsers
   Restart=on-failure
   NoNewPrivileges=true
   PrivateTmp=true
   ProtectSystem=strict
   ProtectHome=true
   ReadWritePaths=/srv/qa
   KillMode=control-group

   [Install]
   WantedBy=multi-user.target
   ```
   `sudo systemctl daemon-reload && sudo systemctl enable --now qa-dashboard`
5. Caddy for HTTPS (install from the Caddy apt repo), `/etc/caddy/Caddyfile`:
   ```
   tests.DOMAIN {
       respond /internal/* 404
       reverse_proxy 127.0.0.1:3000 {
           flush_interval -1
       }
   }
   ```
   `flush_interval -1` keeps the live view streaming. `sudo systemctl reload caddy`.
6. Firewall: `sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw enable`. Port 3000 stays local.
7. Updates: `git pull`, `npm ci`, `sudo systemctl restart qa-dashboard` (signs everyone out).

Backups: copy `/srv/qa/bracket-content/qa-dashboard/data/` (users, sites, run history and videos). Old runs can be deleted from `data/runs/` by hand.

## Known limits
- No cap on runs across different sites at the same time: on a CX23 keep it to a few sites running at once.
- No PDF report and no trace download yet; Playwright traces stay in the run folder for the admin.
- Clients' browsers play the mp4 (H.264). Chromium "headless shell" can't, which only matters for automated screenshots.
