// Bracket client test dashboard. Plain Node http, no framework.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const store = require('./lib/store');
const runner = require('./lib/runner');
const views = require('./lib/views');
const { zipDir } = require('./lib/zip');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const SECURE = process.env.COOKIE_SECURE !== '0';         // set COOKIE_SECURE=0 only for plain-http localhost
const TRUST_PROXY = process.env.TRUST_PROXY === '1';      // behind Caddy: use X-Forwarded-For for the rate limit
const SESSION_MS = 8 * 60 * 60 * 1000;          // idle timeout
const SESSION_MAX_MS = 7 * 24 * 60 * 60 * 1000;  // absolute lifetime
const LOCK_MS = 15 * 60 * 1000, MAX_FAILS = 5, MAX_IP_FAILS = 20, ACCOUNT_DELAY_MS = 10000;
const SSE_PER_USER = Number(process.env.SSE_PER_USER || 3), SSE_TOTAL = Number(process.env.SSE_TOTAL || 200);
const SSE_SKIP_BYTES = 512 * 1024, SSE_DROP_BYTES = 4 * 1024 * 1024, SSE_SLOW_MS = 10000, SSE_MAX_MS = 30 * 60 * 1000;

const sessions = new Map(); // sid -> { name, pwv, csrf, exp, created }
const fails = new Map();    // 'pair:ip|name' / 'ip:ip' / 'acct:name' -> { count, first, last }
const sse = new Map();      // user name -> open live streams

// Known-device cookie: after a good sign-in the browser gets qa_dev = name + HMAC(name, password version).
// A sign-in from a known device skips the per-account slow-down, so an attacker spraying wrong passwords
// from many IPs can't keep the real owner out. A password change makes old device cookies worthless.
const DEV_KEY_FILE = path.join(store.DATA, 'device.key');
if (!fs.existsSync(DEV_KEY_FILE)) fs.writeFileSync(DEV_KEY_FILE, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
const DEV_KEY = fs.readFileSync(DEV_KEY_FILE, 'utf8').trim();
const devMac = (name, pwv) => crypto.createHmac('sha256', DEV_KEY).update(`${name}|${pwv}`).digest('base64url');
const devCookie = (user) => `${Buffer.from(user.name).toString('base64url')}.${devMac(user.name, user.pwVersion || 0)}`;
function knownDevice(req, name) {
  const [n, mac] = String(cookies(req).qa_dev || '').split('.');
  const user = n && Buffer.from(n, 'base64url').toString() === name && store.findUser(name);
  return !!user && same(mac, devMac(user.name, user.pwVersion || 0));
}
let sseTotal = 0;

// ---------- helpers ----------
const rand = (n = 32) => crypto.randomBytes(n).toString('hex');
const same = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((p) => p.length === 2));
}
function setCookie(res, name, value, maxAge) {
  const c = `${name}=${value}; Path=/; HttpOnly; SameSite=Strict${SECURE ? '; Secure' : ''}${maxAge != null ? `; Max-Age=${maxAge}` : ''}`;
  res.setHeader('Set-Cookie', [...[].concat(res.getHeader('Set-Cookie') || []), c]);
}
function headers(res) {
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; media-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (SECURE) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
}
function html(res, body, status = 200) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(body);
}
function redirect(res, to) { res.writeHead(303, { Location: to, 'Cache-Control': 'no-store' }); res.end(); }
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}
const form = async (req) => Object.fromEntries(new URLSearchParams(await readBody(req, 10 * 1024)));
const LOOPBACK = ['127.0.0.1', '::1', '::ffff:127.0.0.1'];
// Behind Caddy: trust X-Forwarded-For only from the local proxy, and take the hop Caddy added (the last one).
const clientIp = (req) => (TRUST_PROXY && LOOPBACK.includes(req.socket.remoteAddress) && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim()) || req.socket.remoteAddress;

function currentUser(req) {
  const sid = cookies(req).qa_sid;
  const s = sid && sessions.get(sid);
  if (!s || s.exp < Date.now() || s.created + SESSION_MAX_MS < Date.now()) { if (s) sessions.delete(sid); return { expired: !!sid }; }
  const user = store.findUser(s.name);           // removed users, and sessions from before a password change, lose access at once
  if (!user || (user.pwVersion || 0) !== s.pwv) { sessions.delete(sid); return { expired: true }; }
  s.exp = Date.now() + SESSION_MS;
  return { user, session: s, sid };
}

// Hard lock per IP+account (5 tries) and per IP (20 tries, many accounts). Per account from anywhere
// there is only a slow-down (one try per 10 s after 5 fails), so nobody can lock Bilal or a client out.
function lockedFor(ip, name, known) {
  const now = Date.now();
  for (const k of [`pair:${ip}|${name}`, `ip:${ip}`, `acct:${name}`]) { const f = fails.get(k); if (f && now - f.first > LOCK_MS) fails.delete(k); }
  const pair = fails.get(`pair:${ip}|${name}`), ipf = fails.get(`ip:${ip}`), acct = fails.get(`acct:${name}`);
  let wait = 0;
  if (pair && pair.count >= MAX_FAILS) wait = Math.max(wait, pair.first + LOCK_MS - now);
  if (ipf && ipf.count >= MAX_IP_FAILS) wait = Math.max(wait, ipf.first + LOCK_MS - now);
  if (!known && acct && acct.count >= MAX_FAILS && now - acct.last < ACCOUNT_DELAY_MS) wait = Math.max(wait, acct.last + ACCOUNT_DELAY_MS - now);
  return wait;
}
function addFail(ip, name) {
  for (const k of [`pair:${ip}|${name}`, `ip:${ip}`, `acct:${name}`]) {
    const f = fails.get(k) || { count: 0, first: Date.now() }; f.count++; f.last = Date.now(); fails.set(k, f);
  }
}
const waitText = (ms) => ms >= 60000 ? `${Math.ceil(ms / 60000)} minute${Math.ceil(ms / 60000) > 1 ? 's' : ''}` : `${Math.ceil(ms / 1000)} seconds`;

const packCache = new Map(); // pack -> { mtime, buf }
function packZip(site) {
  const dir = runner.packDir(site.pack);
  if (!dir || !fs.existsSync(dir)) return null;
  const mtime = latestMtime(dir);
  const c = packCache.get(site.pack);
  if (c && c.mtime === mtime) return c.buf;
  const buf = zipDir(dir, site.pack);
  packCache.set(site.pack, { mtime, buf });
  return buf;
}
function latestMtime(dir) {
  let m = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'test-results', 'playwright-report'].includes(e.name)) continue;
    const p = path.join(dir, e.name);
    m = Math.max(m, e.isDirectory() ? latestMtime(p) : fs.statSync(p).mtimeMs);
  }
  return m;
}

// TEST-CASES.md table -> { 'TC-01': { steps, expected } }
function testCases(site) {
  const dir = runner.packDir(site.pack);
  const out = {};
  try {
    for (const line of fs.readFileSync(path.join(dir, 'TEST-CASES.md'), 'utf8').split('\n')) {
      const cells = line.split('|').map((c) => c.trim());
      if (/^TC-\d+$/.test(cells[1] || '')) out[cells[1]] = { page: cells[2], steps: cells[3], expected: cells[4] };
    }
  } catch { /* no cases file */ }
  return out;
}

const STATIC = {
  '/static/app.css': [path.join(__dirname, 'public', 'app.css'), 'text/css; charset=utf-8'],
  '/static/app.js': [path.join(__dirname, 'public', 'app.js'), 'text/javascript; charset=utf-8'],
};
const fontDir = (pkg) => path.join(__dirname, 'node_modules', '@fontsource', pkg, 'files');
for (const w of [400, 600, 800]) STATIC[`/static/fonts/archivo-${w}.woff2`] = [path.join(fontDir('archivo'), `archivo-latin-${w}-normal.woff2`), 'font/woff2'];
STATIC['/static/fonts/jetbrains-mono-400.woff2'] = [path.join(fontDir('jetbrains-mono'), 'jetbrains-mono-latin-400-normal.woff2'), 'font/woff2'];

const FILE_TYPES = { png: 'image/png', jpg: 'image/jpeg', mp4: 'video/mp4', webm: 'video/webm' };

// Serves a file with Range support (so the video can seek).
function sendFile(req, res, file, type, extra = {}) {
  const stat = fs.statSync(file);
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', ...extra };
  if (range && (range[1] || range[2])) {
    let start = range[1] ? +range[1] : stat.size - +range[2];
    let end = range[1] && range[2] ? +range[2] : stat.size - 1;
    if (start < 0) start = 0;
    if (start >= stat.size || end < start) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return res.end(); }
    end = Math.min(end, stat.size - 1);
    res.writeHead(206, { ...base, 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1 });
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...base, 'Content-Length': stat.size });
  fs.createReadStream(file).pipe(res);
}

// ---------- routes ----------
async function handle(req, res) {
  headers(res);
  const url = new URL(req.url, 'http://local');
  const p = url.pathname;
  const m = (re) => re.exec(p);
  let mm;

  if (req.method === 'GET' && STATIC[p]) {
    const [file, type] = STATIC[p];
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=3600' });
    return fs.createReadStream(file).pipe(res);
  }

  // Live events from the test pack's fixture (child process on this machine). Token per run.
  if (req.method === 'POST' && (mm = m(/^\/internal\/live\/([a-f0-9]{16})$/))) {
    const local = LOOPBACK.includes(req.socket.remoteAddress) && !req.headers['x-forwarded-for'];
    let ok = false;
    if (local) { try { ok = runner.liveEvent(mm[1], req.headers['x-live-token'], JSON.parse(await readBody(req, 3 * 1024 * 1024))); } catch { ok = false; } }
    res.writeHead(ok ? 204 : 404); return res.end();
  }

  // Cross-site POSTs are refused outright (SameSite=Strict + this + CSRF tokens).
  if (req.method === 'POST' && req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site'])) {
    res.writeHead(403); return res.end('Forbidden');
  }

  if (p === '/login') {
    if (req.method === 'GET') {
      const pre = rand(16); setCookie(res, 'qa_pre', pre, 3600);
      return html(res, views.login({ pre, expired: url.searchParams.has('expired') }));
    }
    if (req.method === 'POST') {
      const f = await form(req);
      const pre = rand(16); setCookie(res, 'qa_pre', pre, 3600);
      if (!same(f._pre, cookies(req).qa_pre)) return html(res, views.login({ pre, error: 'Your sign-in page had expired. Please try again.' }), 400);
      const name = String(f.name || '').trim().toLowerCase().slice(0, 200);
      const ip = clientIp(req);
      const wait = lockedFor(ip, name, knownDevice(req, name));
      if (wait) return html(res, views.login({ pre, name, error: `Too many tries. Please wait ${waitText(wait)} and try again.` }), 429);
      const user = store.checkLogin(name, String(f.password || '').slice(0, 1000));
      if (!user) { addFail(ip, name); return html(res, views.login({ pre, name, error: "That email or password isn't right. Please try again." }), 401); }
      fails.delete(`pair:${ip}|${name}`); fails.delete(`acct:${name}`);
      const sid = rand(32);
      sessions.set(sid, { name: user.name, pwv: user.pwVersion || 0, csrf: rand(32), exp: Date.now() + SESSION_MS, created: Date.now() });
      setCookie(res, 'qa_sid', sid);
      setCookie(res, 'qa_dev', devCookie(user), 180 * 24 * 3600);
      return redirect(res, '/sites');
    }
  }

  const { user, session, sid, expired } = currentUser(req);
  if (!user) {
    if (p.startsWith('/runs/') && p.endsWith('/events')) { res.writeHead(404); return res.end(); }
    return redirect(res, expired ? '/login?expired=1' : '/login');
  }
  const csrf = session.csrf;
  const nf = () => html(res, views.notFound(user, csrf), 404);
  // A run is visible only through one of the user's own sites, and only if it belongs to that site's current client.
  const runFor = (id) => {
    const run = runner.runs.get(id);
    const site = run && store.siteFor(user, run.site);
    return site && run.client === site.client ? { run, site } : {};
  };

  if (req.method === 'POST') {
    const f = await form(req).catch(() => ({}));
    if (!same(f._csrf, csrf)) { res.writeHead(403); return res.end('Forbidden'); }
    if (p === '/logout') { sessions.delete(sid); setCookie(res, 'qa_sid', '', 0); return redirect(res, '/login'); }
    if ((mm = m(/^\/sites\/([a-z0-9-]{1,40})\/run$/))) {
      const site = store.siteFor(user, mm[1]);
      if (!site) return nf();
      if (!runner.packExists(site)) return redirect(res, `/sites/${site.slug}`);
      const current = runner.runsForSite(site).find((r) => runner.isOpen(r) && r.by === user.name); // no duplicates from double clicks
      if (current) return redirect(res, `/runs/${current.id}/live`);
      const { run, busy } = runner.startRun(site, user);
      return redirect(res, busy ? `/sites/${site.slug}?busy=${busy}` : `/runs/${run.id}/live`);
    }
    if ((mm = m(/^\/runs\/([a-f0-9]{16})\/stop$/))) {
      const { run, site } = runFor(mm[1]);
      if (!site) return nf();
      await runner.stopRun(run);
      return redirect(res, `/sites/${site.slug}`);
    }
    return nf();
  }

  if (req.method !== 'GET') { res.writeHead(405); return res.end(); }
  if (p === '/') return redirect(res, '/sites');

  if (p === '/sites') {
    const sites = store.sitesFor(user);
    if (user.role !== 'admin' && sites.length === 1) return redirect(res, `/sites/${sites[0].slug}`);
    // Card status: a running run first, then a waiting one, then the newest finished one.
    const lastRun = (site) => { const rs = runner.runsForSite(site); return rs.find((r) => r.state === 'running') || rs.find((r) => r.state === 'queued') || rs[0]; };
    return html(res, views.sitesPage({ user, csrf, sites, lastRun }));
  }

  if ((mm = m(/^\/sites\/([a-z0-9-]{1,40})$/))) {
    const site = store.siteFor(user, mm[1]);
    if (!site) return nf();
    const zip = packZip(site);
    return html(res, views.sitePage({ user, csrf, site, runs: runner.runsForSite(site), pack: zip && zip.length, canRun: runner.packExists(site), busy: url.searchParams.get('busy'), all: url.searchParams.has('all') }));
  }

  if ((mm = m(/^\/sites\/([a-z0-9-]{1,40})\/test-pack\.zip$/))) {
    const site = store.siteFor(user, mm[1]);
    const zip = site && packZip(site);
    if (!zip) return nf();
    res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': zip.length, 'Content-Disposition': `attachment; filename="${site.slug}-test-pack.zip"`, 'Cache-Control': 'no-store' });
    return res.end(zip);
  }

  if ((mm = m(/^\/runs\/([a-f0-9]{16})(\/live|\/events|\/files\/([a-z0-9-]+\.(png|jpg|mp4|webm)))?$/))) {
    const { run, site } = runFor(mm[1]);
    if (!site) return nf();
    if (mm[2] === '/live') return html(res, views.livePage({ user, csrf, site, run }));
    if (mm[2] === '/events') return events(req, res, run, user);
    if (mm[3]) {
      const file = path.join(store.DATA, 'runs', run.id, 'files', mm[3]);
      if (!fs.existsSync(file)) return nf();
      return sendFile(req, res, file, FILE_TYPES[mm[4]]);
    }
    if (runner.isOpen(run)) return redirect(res, `/runs/${run.id}/live`);
    return html(res, views.reportPage({ user, csrf, site, run, cases: testCases(site) }));
  }

  return nf();
}

// Server-sent events: run state, each check's start/end, and live browser frames (JPEG, base64).
// Capped per user and in total; slow readers get frames skipped and are dropped if they stay behind.
function events(req, res, run, user) {
  const mine = sse.get(user.name) || 0;
  if (mine >= SSE_PER_USER || sseTotal >= SSE_TOTAL) { res.writeHead(429, { 'Retry-After': '10' }); return res.end(); }
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
  const send = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
  send('state', runner.publicRun(run, user));
  if (!runner.isOpen(run)) return res.end(); // finished: one state event is all the page needs
  sse.set(user.name, mine + 1); sseTotal++;
  let slowSince = 0, closed = false;
  const close = () => { if (!closed) { closed = true; res.end(); res.destroy(); } };
  const on = (type, data) => {
    const behind = res.writableLength;
    if (behind > SSE_DROP_BYTES || (slowSince && Date.now() - slowSince > SSE_SLOW_MS)) return close();
    if (behind > SSE_SKIP_BYTES) { slowSince = slowSince || Date.now(); if (type === 'frame') return; } else slowSince = 0;
    if (type === 'end') { send('state', runner.publicRun(run, user)); return close(); }
    send(type, type === 'state' ? runner.publicRun(data, user) : data);
  };
  const f = runner.lastFrame.get(run.id);
  if (f) send('frame', f);
  runner.hub.on(run.id, on);
  // Heartbeat; also drops a reader that has been stuck behind for too long even when no frames arrive.
  const ping = setInterval(() => {
    if (res.writableLength > SSE_SKIP_BYTES && slowSince && Date.now() - slowSince > SSE_SLOW_MS) return close();
    if (!closed) res.write(': ping\n\n');
  }, 15000);
  const life = setTimeout(close, SSE_MAX_MS);
  res.on('close', () => {
    closed = true;
    runner.hub.off(run.id, on); clearInterval(ping); clearTimeout(life);
    const n = (sse.get(user.name) || 1) - 1; if (n > 0) sse.set(user.name, n); else sse.delete(user.name);
    sseTotal--;
  });
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((e) => {
    console.error(e);
    if (!res.headersSent) { res.writeHead(500, { 'Content-Type': 'text/plain' }); res.end('Something went wrong.'); }
  });
});
server.listen(PORT, HOST, () => console.log(`Test dashboard on http://${HOST}:${PORT} (ffmpeg: ${runner.FFMPEG || 'not found, videos stay .webm'})`));

// Forget expired sessions and old lockouts.
setInterval(() => {
  const now = Date.now();
  for (const [k, s] of sessions) if (s.exp < now) sessions.delete(k);
  for (const [k, f] of fails) if (now - f.first > LOCK_MS) fails.delete(k);
}, 60000).unref();
