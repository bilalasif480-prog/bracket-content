// Test runs: one per site at a time, a global cap on runs at once, caps on waiting runs,
// fixed command, timeout + kill, live events from the pack's fixture, report + video at the end.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawn } = require('child_process');
const { EventEmitter } = require('events');
const store = require('./store');
const egress = require('./egress');

const RUNS = path.join(store.DATA, 'runs');
const PACKS = process.env.QA_PACKS_DIR || path.join(__dirname, '..', '..', 'qa');
const NODE_MODULES = path.join(__dirname, '..', 'node_modules');
const CLI = path.join(NODE_MODULES, '@playwright', 'test', 'cli.js');
const TIMEOUT_MS = Number(process.env.RUN_TIMEOUT_MS || 10 * 60 * 1000);
const MAX_ACTIVE = Number(process.env.MAX_ACTIVE_RUNS || 2);          // runs at the same time, all sites
const MAX_OPEN_PER_CLIENT = Number(process.env.MAX_RUNS_PER_CLIENT || 2); // running + waiting, per client
const MAX_OPEN_TOTAL = Number(process.env.MAX_RUNS_TOTAL || 20);       // running + waiting, everyone
const KEEP_PER_SITE = Number(process.env.KEEP_RUNS_PER_SITE || 50);
const RUN_GAP_MS = Number(process.env.RUN_GAP_MS || 30000);             // one new run per user per 30 s
const lastStart = new Map(); // user name -> time of their last new run
const findBin = (name) => [process.env[name.toUpperCase()], `/usr/local/bin/${name}`, `/usr/bin/${name}`].find((p) => p && fs.existsSync(p));
const FFMPEG = findBin('ffmpeg'), FFPROBE = findBin('ffprobe');

const runs = new Map();      // id -> run (persisted as data/runs/<id>/run.json, without token)
let queue = [];              // waiting run ids, oldest first (shared by all sites)
const active = new Map();    // site slug -> { run, child, stopped, done }
const hub = new EventEmitter(); hub.setMaxListeners(0);
const lastFrame = new Map(); // id -> { data, url }

const isOpen = (r) => r.state === 'queued' || r.state === 'running';
const packDir = (pack) => /^[a-z0-9-]+-tests$/.test(pack || '') ? path.join(PACKS, pack) : null;
const packExists = (site) => { const d = packDir(site.pack); return !!d && fs.existsSync(path.join(d, 'playwright.config.ts')); };

function persist(run) {
  const { token, ...rest } = run;
  fs.writeFileSync(path.join(RUNS, run.id, 'run.json'), JSON.stringify(rest, null, 1));
}
function emit(run, type, data) { hub.emit(run.id, type, data); }
function emitQueue() { for (const q of queue) emit(runs.get(q), 'state', runs.get(q)); }
function setState(run, state, extra = {}) {
  Object.assign(run, { state }, extra);
  if (run.finished && run.started) run.duration = Date.parse(run.finished) - Date.parse(run.created);
  persist(run);
  emit(run, 'state', run);
  if (!isOpen(run)) emitQueue();
}

// What a viewer may see. Clients never get raw errors, admin errors or who started the run.
function publicRun(run, user) {
  const { token, adminError, by, ...rest } = run;
  const out = { ...rest, queuePosition: run.state === 'queued' ? queue.indexOf(run.id) + 1 : 0 };
  if (user && user.role === 'admin') return { ...out, adminError, by };
  out.checks = (run.checks || []).map(({ rawError, ...c }) => c);
  return out;
}

// Load history. Anything that was mid-run when the server stopped is marked as an error,
// and its leftover test processes are killed.
function killLeftover(pidFile) {
  try {
    const pid = Number(fs.readFileSync(pidFile, 'utf8'));
    if (pid > 1 && fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').includes('cli.js')) process.kill(-pid, 'SIGKILL');
  } catch { /* already gone */ }
}
for (const id of fs.readdirSync(RUNS)) {
  try {
    const run = JSON.parse(fs.readFileSync(path.join(RUNS, id, 'run.json'), 'utf8'));
    if (isOpen(run)) {
      killLeftover(path.join(RUNS, id, 'pid'));
      run.state = 'error'; run.errorKind = 'restart'; persist(run);
    }
    runs.set(run.id, run);
  } catch { /* ignore broken folders */ }
}

// Runs of this site that belong to the site's current client (a reused slug never shows old history).
function runsForSite(site) {
  return [...runs.values()].filter((r) => r.site === site.slug && r.client === site.client).sort((a, b) => b.created.localeCompare(a.created));
}

// Returns { run } or { busy: 'rate' | 'client' | 'global' }.
function startRun(site, user) {
  if (Date.now() - (lastStart.get(user.name) || 0) < RUN_GAP_MS) return { busy: 'rate' };
  const open = [...runs.values()].filter(isOpen);
  if (open.length >= MAX_OPEN_TOTAL) return { busy: 'global' };
  if (open.filter((r) => r.client === site.client).length >= MAX_OPEN_PER_CLIENT) return { busy: 'client' };
  const id = crypto.randomBytes(8).toString('hex');
  fs.mkdirSync(path.join(RUNS, id, 'files'), { recursive: true });
  const run = { id, site: site.slug, client: site.client, by: user.name, created: new Date().toISOString(), state: 'queued', checks: [], token: crypto.randomBytes(24).toString('hex') };
  runs.set(id, run);
  persist(run);
  lastStart.set(user.name, Date.now());
  queue.push(id);
  setImmediate(pump);
  return { run };
}

// Stops a running run (keeps what it has so far), or removes a waiting run completely.
// Resolves once the run has settled (max ~10 s), so the next page shows the right state.
function stopRun(run) {
  if (queue.includes(run.id)) {
    queue = queue.filter((x) => x !== run.id);
    runs.delete(run.id);
    fs.rmSync(path.join(RUNS, run.id), { recursive: true, force: true });
    emit(run, 'end', {});
    emitQueue();
    return Promise.resolve({ removed: true });
  }
  const a = active.get(run.site);
  if (!a || a.run.id !== run.id) return Promise.resolve({});
  a.stopped = true;
  if (a.child) {
    signal(a.child, 'SIGINT'); // lets Playwright write its report, like Ctrl-C
    setTimeout(() => signal(a.child, 'SIGKILL'), 5000).unref();
  }
  return Promise.race([a.done, new Promise((ok) => setTimeout(ok, 10000))]).then(() => ({}));
}

function signal(child, sig) {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  try { process.kill(-child.pid, sig); } catch { try { child.kill(sig); } catch { /* gone */ } }
}

function pump() {
  for (const id of [...queue]) {
    if (active.size >= MAX_ACTIVE) break;
    const run = runs.get(id);
    if (!run || active.has(run.site)) continue;
    queue = queue.filter((x) => x !== id);
    const slot = { run, child: null, stopped: false };
    active.set(run.site, slot);
    slot.done = (async () => {
      try {
        const site = store.sites().find((s) => s.slug === run.site && s.client === run.client);
        if (!site) throw new Error('Site removed');
        await execute(run, site, slot);
      } catch (e) {
        run.adminError = String(e && e.stack || e);
        setState(run, 'error', { errorKind: 'crash', finished: new Date().toISOString() });
      } finally {
        active.delete(run.site);
        lastFrame.delete(run.id);
        delete run.token;
        fs.rmSync(path.join(RUNS, run.id, 'pid'), { force: true });
        emit(run, 'end', {});
        prune(run.site, run.client);
        pump();
      }
    })();
  }
  emitQueue();
}

// Keep the newest KEEP_PER_SITE finished runs per site.
function prune(slug, client) {
  const old = [...runs.values()].filter((r) => r.site === slug && r.client === client && !isOpen(r))
    .sort((a, b) => b.created.localeCompare(a.created)).slice(KEEP_PER_SITE);
  for (const r of old) { runs.delete(r.id); fs.rmSync(path.join(RUNS, r.id), { recursive: true, force: true }); }
}

// Wraps the pack's own config. The dashboard, not the pack, decides how the browser is launched:
// sandboxed (unless QA_CHROMIUM_SANDBOX=0), every request through the egress proxy, no WebRTC UDP leaks.
const WRAPPER = `import base from './playwright.config';
const lo = {
  executablePath: process.env.PW_CHROMIUM || undefined,
  chromiumSandbox: process.env.QA_CHROMIUM_SANDBOX !== '0',
  proxy: { server: process.env.QA_EGRESS_PROXY as string, bypass: '<-loopback>' },
  args: ['--force-webrtc-ip-handling-policy=disable_non_proxied_udp'],
};
const merge = (u: any = {}) => ({ ...u, proxy: undefined, launchOptions: { ...(u.launchOptions || {}), ...lo } });
export default { ...base, use: merge(base.use), projects: (base.projects || []).map((p: any) => ({ ...p, use: merge(p.use) })) };
`;

// The only command ever run: node <playwright cli> test --config .dashboard.config.ts [--list --reporter=json],
// in the run's own copy of the pack. No shell, no user input; the site URL comes from the admin's sites.json.
function playwright(run, site, slot, proxyUrl, args) {
  return new Promise((resolve) => {
    const env = {
      PATH: process.env.PATH, HOME: process.env.HOME, CI: '1',
      BASE_URL: site.url,
      QA_LIVE_URL: `http://127.0.0.1:${process.env.PORT || 3000}/internal/live/${run.id}`,
      QA_LIVE_TOKEN: run.token,
      QA_EGRESS_PROXY: proxyUrl,
      QA_CHROMIUM_SANDBOX: process.env.QA_CHROMIUM_SANDBOX === '0' ? '0' : '1',
    };
    for (const k of ['PW_CHROMIUM', 'PLAYWRIGHT_BROWSERS_PATH']) if (process.env[k]) env[k] = process.env[k];
    const child = spawn(process.execPath, [CLI, 'test', '--config', '.dashboard.config.ts', ...args], { cwd: path.join(RUNS, run.id, 'pack'), env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    slot.child = child;
    fs.writeFileSync(path.join(RUNS, run.id, 'pid'), String(child.pid));
    let out = '', log = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { log += d; });
    const timer = setTimeout(() => { slot.timedOut = true; signal(child, 'SIGINT'); setTimeout(() => signal(child, 'SIGKILL'), 5000).unref(); }, TIMEOUT_MS);
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, out, log }); });
  });
}

function copyPack(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (['node_modules', 'test-results', 'playwright-report', '.dashboard.config.ts'].includes(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dest, e.name);
    if (e.isDirectory()) copyPack(s, d); else if (e.isFile()) fs.copyFileSync(s, d);
  }
}

// Flattens Playwright's JSON report into [{ title, project, result }], in run order.
function flatten(report) {
  const out = [];
  const walk = (suite) => {
    for (const spec of suite.specs || []) for (const t of spec.tests || []) out.push({ title: spec.title, project: t.projectName, result: (t.results || []).at(-1) });
    for (const s of suite.suites || []) walk(s);
  };
  for (const s of report.suites || []) walk(s);
  const order = (report.config && report.config.projects || []).map((p) => p.name);
  return out.sort((a, b) => order.indexOf(a.project) - order.indexOf(b.project));
}

const splitTitle = (title) => { const m = /^(TC-\d+)\s+(.*)$/.exec(title); return m ? { caseId: m[1], name: m[2] } : { caseId: '', name: title }; };

async function execute(run, site, slot) {
  if (!packExists(site)) throw new Error(`Test pack not found: ${site.pack}`);
  const dir = path.join(RUNS, run.id);
  copyPack(packDir(site.pack), path.join(dir, 'pack'));
  fs.writeFileSync(path.join(dir, 'pack', '.dashboard.config.ts'), WRAPPER);
  fs.symlinkSync(NODE_MODULES, path.join(dir, 'pack', 'node_modules'), 'dir');
  const target = new URL(site.url);
  // Only a site added with --allow-local (the local demo) may be on a private address; every other site is checked on every connection.
  const proxy = await egress.start(site.allowLocal ? [{ host: target.hostname.replace(/^\[|\]$/g, '').toLowerCase(), port: target.port || (target.protocol === 'https:' ? 443 : 80) }] : []);
  try {
    setState(run, 'running', { started: new Date().toISOString() });
    if (slot.stopped) return setState(run, 'stopped', { finished: new Date().toISOString(), result: tally(run) });
    const list = await playwright(run, site, slot, proxy.url, ['--list', '--reporter=json']);
    if (slot.stopped) return setState(run, 'stopped', { finished: new Date().toISOString(), result: tally(run) });
    let listed;
    try { listed = flatten(JSON.parse(list.out)); } catch { run.adminError = list.log.slice(-4000); throw new Error('Could not list the checks'); }
    run.checks = listed.map((c) => ({ key: `${c.project}|${c.title}`, project: c.project, title: c.title, ...splitTitle(c.title), status: 'pending' }));
    setState(run, 'running');

    const res = await playwright(run, site, slot, proxy.url, []);
    fs.writeFileSync(path.join(dir, 'log.txt'), res.log.slice(-200000));
    const now = () => new Date().toISOString(); // stamped after the video is joined, so "Takes about" is the real wait
    const ok = finalize(run, dir);
    if (slot.stopped || slot.timedOut) {
      if (!ok) fromLive(run);
      await buildVideo(run, dir);
      if (slot.timedOut) run.adminError = 'Run timed out and was stopped.';
      return setState(run, slot.stopped ? 'stopped' : 'error', { errorKind: slot.timedOut ? 'timeout' : undefined, finished: now() });
    }
    if (!ok) { run.adminError = res.log.slice(-4000); return setState(run, 'error', { errorKind: 'crash', finished: now() }); }
    await buildVideo(run, dir);
    setState(run, 'done', { finished: now() });
  } finally { proxy.close(); }
}

function tally(run) {
  const passed = run.checks.filter((c) => c.status === 'passed').length, failed = run.checks.filter((c) => c.status === 'failed').length;
  return { total: run.checks.length, passed, failed, unreachable: run.checks.some((c) => c.problem && c.problem.unreachable) };
}
// No report (killed hard): keep the live ticks, anything unfinished becomes "not run".
function fromLive(run) {
  for (const c of run.checks) if (c.status !== 'passed' && c.status !== 'failed') c.status = 'not-run';
  run.result = tally(run);
}

// Reads the JSON report into the run: status, plain-English error, screenshots, video parts.
function finalize(run, dir) {
  let report;
  try { report = JSON.parse(fs.readFileSync(path.join(dir, 'pack', 'test-results', 'results.json'), 'utf8')); } catch { return false; }
  const byKey = new Map(flatten(report).map((c) => [`${c.project}|${c.title}`, c]));
  run.checks.forEach((check, i) => {
    const r = (byKey.get(check.key) || {}).result;
    if (!r) { check.status = 'not-run'; return; }
    check.status = r.status === 'passed' ? 'passed' : (r.status === 'failed' || r.status === 'timedOut') ? 'failed' : 'not-run';
    check.duration = r.duration;
    const raw = (r.errors || []).map((e) => stripAnsi(e.message || '')).join('\n\n');
    if (check.status === 'failed') { check.problem = plainError(raw); check.rawError = raw.slice(0, 4000); }
    check.shots = []; check.videoPart = null;
    const named = (r.attachments || []).some((a) => a.contentType === 'image/png' && a.name !== 'screenshot');
    let n = 0;
    for (const a of r.attachments || []) {
      const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'video/webm': 'webm' }[a.contentType];
      if (!ext) continue;
      if (a.name === 'screenshot' && named && check.status === 'passed') continue; // same picture as the last named step
      const file = `c${i}-${n++}.${ext}`;
      const out = path.join(dir, 'files', file);
      try {
        if (a.body) fs.writeFileSync(out, Buffer.from(a.body, 'base64'));
        else if (a.path && a.path.startsWith(path.join(dir, 'pack') + path.sep)) fs.copyFileSync(a.path, out);
        else continue;
      } catch { continue; }
      if (ext === 'webm') check.videoPart = file;
      else check.shots.push({ file, caption: a.name === 'screenshot' ? 'End of the check' : a.name });
    }
  });
  run.result = tally(run);
  return true;
}

function stripAnsi(s) { return s.replace(/\u001b\[[0-9;]*m/g, ''); }

// Maps common Playwright errors to words a site owner understands.
function plainError(msg) {
  if (/net::ERR_(?!BLOCKED_BY_CLIENT)|ERR_TUNNEL_CONNECTION_FAILED|ERR_EMPTY_RESPONSE|ERR_PROXY_CONNECTION_FAILED|ECONNREFUSED|ENOTFOUND|Could not resolve host/i.test(msg)) return { text: "We couldn't open the website. It may be offline.", unreachable: true };
  const loc = /getBy(Role|Label|Text|TestId)\('([^']*)'(?:,\s*\{\s*name:\s*'([^']+)')?/.exec(msg);
  const thing = !loc ? 'item' : loc[3] ? `“${loc[3]}” ${loc[2]}` : loc[1] === 'Role' ? loc[2] : `“${loc[2]}”`;
  if (/element\(s\) not found|waiting for (locator|getBy)/i.test(msg) && !/Received/.test(msg)) return { text: `The ${thing} wasn't on the page.` };
  const exp = /Expected(?: string| pattern| substring)?:\s*(.+)/.exec(msg), rec = /Received(?: string)?:\s*(.+)/.exec(msg);
  if (exp && rec) return { text: /^\/.*\/[a-z]*$/.test(exp[1].trim()) ? `The page showed ${rec[1].trim()}, which isn't what we expected.` : `We expected to see ${exp[1].trim()} but found ${rec[1].trim()}.` };
  const custom = /^Error:\s*(?!expect\()([^\n]+)\n\s*\n\s*expect\(/.exec(msg);
  if (custom) return { text: `Problem found: ${custom[1].trim()}.` };
  if (/Timeout|timed out|exceeded/i.test(msg)) return { text: 'The page took too long to load or to respond.' };
  return { text: "Something on this page didn't work as expected." };
}

function sh(cmd, args) {
  return new Promise((resolve) => {
    const c = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = ''; c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', () => {});
    c.on('close', (code) => resolve({ code, out })); c.on('error', () => resolve({ code: 1, out }));
  });
}

// One video for the whole run: each check's video scaled onto a 1280x800 frame, joined, mp4.
// Without ffmpeg the per-check .webm files are kept and played one by one.
async function buildVideo(run, dir) {
  const parts = run.checks.map((c, i) => ({ c, i })).filter((p) => p.c.videoPart);
  if (!parts.length) return;
  if (!FFMPEG || !FFPROBE) { run.video = { parts: true }; return; }
  const files = path.join(dir, 'files'), tmp = path.join(dir, 'tmp');
  fs.mkdirSync(tmp, { recursive: true });
  let start = 0; const list = [];
  for (const { c, i } of parts) {
    const out = path.join(tmp, `p${i}.mp4`);
    const r = await sh(FFMPEG, ['-y', '-loglevel', 'error', '-i', path.join(files, c.videoPart), '-vf',
      'scale=1280:800:force_original_aspect_ratio=decrease,pad=1280:800:(ow-iw)/2:(oh-ih)/2:color=0x201e1d,fps=25,format=yuv420p',
      '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', out]);
    if (r.code !== 0) { run.video = { parts: true }; return; }
    const d = await sh(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]);
    c.videoStart = Math.round(start * 10) / 10;
    start += parseFloat(d.out) || 0;
    list.push(`file '${out}'`);
  }
  fs.writeFileSync(path.join(tmp, 'list.txt'), list.join('\n'));
  const r = await sh(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', '-movflags', '+faststart', path.join(files, 'video.mp4')]);
  fs.rmSync(tmp, { recursive: true, force: true });
  run.video = r.code === 0 ? { file: 'video.mp4', size: fs.statSync(path.join(files, 'video.mp4')).size } : { parts: true };
}

// Events posted by the pack's live fixture (tests/live.ts).
function liveEvent(id, token, body) {
  const run = runs.get(id);
  if (!run || run.state !== 'running' || !run.token || typeof token !== 'string' || token.length !== run.token.length
    || !crypto.timingSafeEqual(Buffer.from(token), Buffer.from(run.token))) return false;
  if (body.type === 'frame' && typeof body.data === 'string') {
    const f = { data: body.data, url: String(body.url || '').slice(0, 300) };
    lastFrame.set(id, f);
    emit(run, 'frame', f);
  } else if (body.type === 'start' || body.type === 'end') {
    const check = run.checks.find((c) => c.key === `${body.project}|${body.title}`);
    if (!check) return true;
    check.status = body.type === 'start' ? 'running' : body.status === 'passed' ? 'passed' : 'failed';
    emit(run, 'check', { key: check.key, status: check.status });
  }
  return true;
}

module.exports = { runs, hub, lastFrame, packExists, packDir, runsForSite, startRun, stopRun, publicRun, liveEvent, isOpen, FFMPEG };
