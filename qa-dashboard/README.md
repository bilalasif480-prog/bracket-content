# Bracket client test dashboard (`qa-dashboard/`)

One small Node app. Each client signs in, sees only their own website(s), presses **Run tests**, watches the real browser live, and gets a pass/fail report, a video and a history. Bilal (admin) sees every client.
Brief: `pm/briefs/qa-playwright-dashboard.md` · Design: `design/qa-dashboard-design.md`. Not deployed.

## How it works

- `server.js` — plain Node `http`, no framework. Server-rendered pages, `public/app.js` + `public/app.css` (no inline JS/CSS; strict CSP).
- `lib/store.js` — users and sites in `data/users.json` / `data/sites.json` (gitignored). scrypt password hashes.
- `lib/runner.js` — runs a site's test pack from `qa/<pack>/`: copies the pack into `data/runs/<id>/pack`, links this folder's `node_modules` (Playwright **1.64.1**), writes a fixed wrapper config `.dashboard.config.ts` and runs the fixed command `node node_modules/@playwright/test/cli.js test --config .dashboard.config.ts` (no shell, no user input; the site URL comes from `sites.json`). The wrapper, not the pack, sets how Chromium starts: sandboxed, all traffic through the egress proxy, no WebRTC UDP.
- Limits: one new run per user every `RUN_GAP_MS` (30 s); one run per site at a time; `MAX_ACTIVE_RUNS` (2) runs at once across all sites, the rest wait in one queue; `MAX_RUNS_PER_CLIENT` (2) running + waiting per client; `MAX_RUNS_TOTAL` (20) for everyone; the newest `KEEP_RUNS_PER_SITE` (50) runs are kept. Timeout (`RUN_TIMEOUT_MS`, 10 min) and Stop send Ctrl-C (so the report and video so far are kept), then kill the process group after 5 s. "Leave the queue" deletes the waiting run.
- `lib/egress.js` — **SSRF guard.** A per-run HTTP/CONNECT proxy on 127.0.0.1 that every request of the test browser goes through (including loopback, via `<-loopback>`). It resolves DNS itself, refuses private, loopback, link-local, carrier-grade NAT, multicast and metadata addresses (IPv4 and IPv6, incl. mapped, IPv4-compatible, 6to4 and Teredo forms), and connects to the exact IP it checked, so redirects and DNS rebinding can't get round it. The site's own host is checked the same way on every connection; only a site added with `--allow-local` (the local demo) may be private. A site that is down or doesn't resolve gets a real network error (connection closed), so the report says "We couldn't open your website" within seconds; only a policy block gets a plain 403 page. The pack fixture `tests/live.ts` also aborts requests to internal IP literals as a second layer.
- **Live view:** each pack has a shared fixture `tests/live.ts`. When the dashboard runs the pack it sets `QA_LIVE_URL` + a per-run random `QA_LIVE_TOKEN`; the fixture opens a CDP session on the test page, calls `Page.startScreencast` (JPEG), and POSTs each frame (dropping frames while one is in flight) plus "check started / finished" to `/internal/live/<run>` on 127.0.0.1. The server forwards them to the viewer over Server-Sent Events (`/runs/<id>/events`, auth-checked). Run on its own (client's computer), the fixture does nothing.
- **After the run:** the JSON report gives each check's result, screenshots and error (mapped to plain English; raw error only for the admin). Each check's Playwright video is scaled onto 1280×800 and joined into one mp4 with chapters (ffmpeg). Without ffmpeg the per-check `.webm` files are kept and played one by one.
- **Test pack download:** zip of `qa/<pack>/` without `node_modules`, `test-results`, `playwright-report`.
- Demo site: "Demo Salon", a made-up business (labelled on every page). It lives inside its test pack, `qa/demo-salon-tests/demo-site/`, so the downloaded pack works on its own (`npm run demo-site`). From here: `npm run demo-site` (127.0.0.1:4100).

### Security
- Sign-in only (no sign-up). scrypt hashes; a dummy hash is checked for unknown names, so timing doesn't reveal accounts.
- Session cookie `HttpOnly; SameSite=Strict; Secure` (set `COOKIE_SECURE=0` only for plain-http localhost). Sessions are in memory (a restart signs everyone out), end after 8 h idle or 7 days at most, and are cut at once when `set-password` is used.
- CSRF: a token per session on every POST, a pre-login token on the sign-in form, and cross-site POSTs (`Sec-Fetch-Site`) are refused.
- Login rate limit: 5 wrong tries for one account from one IP → that IP is locked for that account for 15 minutes; 20 wrong tries from one IP → that IP is locked. Per account from anywhere there is only a slow-down (one try per 10 s after 5 fails). A browser that has signed in before carries a known-device cookie (`qa_dev`, HMAC of the name and password version, key in `data/device.key`) and skips that slow-down, so an attacker spraying wrong passwords from many IPs can't keep the owner out on their usual device. A password change makes old device cookies worthless. With `TRUST_PROXY=1`, `X-Forwarded-For` is only read from the local proxy, last hop.
- Live view (SSE): at most `SSE_PER_USER` (3) streams per user and `SSE_TOTAL` (200) in total; frames are skipped for a viewer more than 512 KB behind, and a viewer stuck behind for 10 s (or 4 MB) is dropped; heartbeat every 15 s, 30 min maximum, closed when the run ends. Clients never get raw errors over it.
- Isolation: every site, run, file, live stream, zip and action is looked up through the signed-in user's own sites. Another client's item and an item that doesn't exist get the same 404 page.
- Run files are only served through `/runs/<id>/files/<name>` after that check, with `Cache-Control: no-store`; names must match `[a-z0-9-]+.(png|jpg|mp4|webm)`. A run is shown only if it belongs to the site's current client, so a reused slug never shows the old client's history.
- `admin.js add-site` only takes `https://` addresses that resolve, and only to public addresses (it refuses when DNS fails); it warns on a port other than 443 unless `--allow-port`. `--allow-local` (demo only) allows `http://` and local addresses and is saved with the site (`allowLocal`). The test-pack zip uses an allowlist: `.gitignore`, `*.md`, `package*.json`, `playwright.config.ts`, `tests/**/*.ts`, `demo-site/**/*.{html,css,js,svg}`; nothing else is ever zipped.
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
Add `--demo` to `add-site` to show a "Demo" label, `--allow-port` for a site on a port other than 443, `--client-name "Client Ltd"` for the name shown to the admin, and `--allow-local` only for the local demo site.

## Run it locally / in the Claude cloud

```
cd qa-dashboard
npm ci
source scripts/cloud-env.sh            # Claude cloud only: preinstalled Chromium + system ffmpeg for video
npm run demo-site &                    # demo site on 127.0.0.1:4100
node admin.js add-user admin@demo.test --admin
node admin.js add-user owner@demo-salon.test --client demo-salon
node admin.js add-site demo-salon --client demo-salon --name "Demo Salon" --url http://127.0.0.1:4100 --pack demo-salon-tests --demo --allow-local
COOKIE_SECURE=0 node server.js         # http://127.0.0.1:3000
```
`scripts/demo-walkthrough.js` signs in, presses Run tests and records the dashboard (`QA_USER`, `QA_PASS`, `OUT` env vars).

Environment variables: `PORT` (3000), `HOST` (127.0.0.1), `COOKIE_SECURE` (1), `TRUST_PROXY` (0; set 1 behind Caddy), `QA_CHROMIUM_SANDBOX` (1; `scripts/cloud-env.sh` sets 0 because the Claude cloud runs as root, where Chromium's sandbox can't start; never set 0 on the server), `RUN_TIMEOUT_MS`, `RUN_GAP_MS`, `MAX_ACTIVE_RUNS`, `MAX_RUNS_PER_CLIENT`, `MAX_RUNS_TOTAL`, `KEEP_RUNS_PER_SITE`, `SSE_PER_USER`, `SSE_TOTAL`, `QA_DATA_DIR` (`./data`), `QA_PACKS_DIR` (`../qa`), `DISPLAY_TZ` (Europe/London), `PW_CHROMIUM` (path to Chromium, optional), `PLAYWRIGHT_BROWSERS_PATH`, `FFMPEG` / `FFPROBE`.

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
   **Chromium sandbox (on by default, keep it on).** Ubuntu 24.04 blocks the unprivileged user namespaces Chromium's sandbox needs. Allow them for Playwright's Chromium only, with an AppArmor profile, `/etc/apparmor.d/playwright-chromium`:
   ```
   abi <abi/4.0>,
   include <tunables/global>
   profile playwright-chromium /srv/qa/pw-browsers/chromium*/chrome-*/{chrome,chrome-headless-shell} flags=(unconfined) {
     userns,
     include if exists <local/playwright-chromium>
   }
   ```
   `sudo apparmor_parser -r /etc/apparmor.d/playwright-chromium`. Check: a test run works with the service's default `QA_CHROMIUM_SANDBOX=1`.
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
   MemoryMax=2G
   CPUQuota=150%
   TasksMax=512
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
   Extra layer against SSRF (the app's egress proxy is the main one): block the cloud metadata address for the service user, `sudo iptables -A OUTPUT -d 169.254.169.254 -m owner --uid-owner qa -j REJECT` (save with `iptables-persistent`), and keep secrets out of cloud-init user-data. For more isolation, run the test browser as a separate `qa-runner` user with an owner-match rule that blocks private ranges; that also stops other services reading the live token from the run's environment.
7. Updates: `git pull`, `npm ci`, `sudo systemctl restart qa-dashboard` (signs everyone out).

Backups: copy `/srv/qa/bracket-content/qa-dashboard/data/` (users, sites, run history and videos). Old runs can be deleted from `data/runs/` by hand.

## Known limits
- No PDF report and no trace download yet; Playwright traces stay in the run folder for the admin.
- Clients' browsers play the mp4 (H.264). Chromium "headless shell" can't, which only matters for automated screenshots.
