// Test runs: one per site at a time (others queue), fixed command, timeout + kill,
// live events from the pack's fixture, and a report + video when it ends.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawn } = require('child_process');
const { EventEmitter } = require('events');
const { DATA } = require('./store');

const RUNS = path.join(DATA, 'runs');
const PACKS = process.env.QA_PACKS_DIR || path.join(__dirname, '..', '..', 'qa');
const NODE_MODULES = path.join(__dirname, '..', 'node_modules');
const CLI = path.join(NODE_MODULES, '@playwright', 'test', 'cli.js');
const TIMEOUT_MS = Number(process.env.RUN_TIMEOUT_MS || 10 * 60 * 1000);
const findBin = (name) => [process.env[name.toUpperCase()], `/usr/local/bin/${name}`, `/usr/bin/${name}`].find((p) => p && fs.existsSync(p));
const FFMPEG = findBin('ffmpeg'), FFPROBE = findBin('ffprobe');

const runs = new Map();      // id -> run (persisted as data/runs/<id>/run.json, without token)
const queues = new Map();    // site slug -> [run ids]
const active = new Map();    // site slug -> { run, child, stopped }
const hub = new EventEmitter(); hub.setMaxListeners(0);
const lastFrame = new Map(); // id -> { data, url }

const isRunId = (id) => /^[a-f0-9]{16}$/.test(id || '');
const packDir = (pack) => /^[a-z0-9-]+-tests$/.test(pack || '') ? path.join(PACKS, pack) : null;

function persist(run) {
  const { token, ...rest } = run;
  fs.writeFileSync(path.join(RUNS, run.id, 'run.json'), JSON.stringify(rest, null, 1));
}
function emit(run, type, data) { hub.emit(run.id, type, data); }
function setState(run, state, extra = {}) {
  Object.assign(run, { state }, extra);
  persist(run);
  emit(run, 'state', publicRun(run));
  if (['done', 'error', 'stopped'].includes(state)) for (const q of queues.get(run.site) || []) emit(runs.get(q), 'state', publicRun(runs.get(q)));
}
function publicRun(run) {
  const { token, ...rest } = run;
  return { ...rest, queuePosition: run.state === 'queued' ? (queues.get(run.site) || []).indexOf(run.id) + 1 : 0 };
}

// Load history; anything that was mid-run when the server stopped is marked as an error.
for (const id of fs.readdirSync(RUNS)) {
  try {
    const run = JSON.parse(fs.readFileSync(path.join(RUNS, id, 'run.json'), 'utf8'));
    if (run.state === 'queued' || run.state === 'running') { run.state = 'error'; run.errorKind = 'restart'; persist(run); }
    runs.set(run.id, run);
  } catch { /* ignore broken folders */ }
}

function runsForSite(slug) {
  return [...runs.values()].filter((r) => r.site === slug).sort((a, b) => b.created.localeCompare(a.created));
}

function startRun(site, user) {
  const id = crypto.randomBytes(8).toString('hex');
  fs.mkdirSync(path.join(RUNS, id, 'files'), { recursive: true });
  const run = { id, site: site.slug, client: site.client, by: user.name, created: new Date().toISOString(), state: 'queued', checks: [], token: crypto.randomBytes(24).toString('hex') };
  runs.set(id, run);
  persist(run);
  queues.set(site.slug, [...(queues.get(site.slug) || []), id]);
  setImmediate(() => pump(site));
  return run;
}

// Stops a running run, or takes a queued run out of the queue.
function stopRun(run) {
  const q = queues.get(run.site) || [];
  if (q.includes(run.id)) {
    queues.set(run.site, q.filter((x) => x !== run.id));
    return setState(run, 'stopped', { finished: new Date().toISOString() });
  }
  const a = active.get(run.site);
  if (a && a.run.id === run.id) { a.stopped = true; kill(a.child); }
}

function kill(child) {
  if (!child || child.exitCode !== null) return;
  try { process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch { /* gone */ } }
}

async function pump(site) {
  if (active.has(site.slug)) return;
  const q = queues.get(site.slug) || [];
  const id = q.shift();
  queues.set(site.slug, q);
  if (!id) return;
  const run = runs.get(id);
  const slot = { run, child: null, stopped: false };
  active.set(site.slug, slot);
  try { await execute(run, site, slot); } catch (e) {
    run.adminError = String(e && e.stack || e);
    setState(run, 'error', { errorKind: 'crash', finished: new Date().toISOString() });
  } finally {
    active.delete(site.slug);
    lastFrame.delete(run.id);
    delete run.token;
    pump(site);
  }
}

// The only command ever run: node <playwright cli> test [--list --reporter=json], in the run's own copy of the pack.
// No shell, no user input: the arguments are fixed and the site URL comes from the admin's sites.json.
function playwright(run, site, slot, args) {
  return new Promise((resolve) => {
    const env = {
      PATH: process.env.PATH, HOME: process.env.HOME, CI: '1',
      BASE_URL: site.url,
      QA_LIVE_URL: `http://127.0.0.1:${process.env.PORT || 3000}/internal/live/${run.id}`,
      QA_LIVE_TOKEN: run.token,
    };
    for (const k of ['PW_CHROMIUM', 'PLAYWRIGHT_BROWSERS_PATH']) if (process.env[k]) env[k] = process.env[k];
    const child = spawn(process.execPath, [CLI, 'test', ...args], { cwd: path.join(RUNS, run.id, 'pack'), env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    slot.child = child;
    let out = '', log = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { log += d; });
    const timer = setTimeout(() => { slot.timedOut = true; kill(child); }, TIMEOUT_MS);
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, out, log }); });
  });
}

function copyPack(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (['node_modules', 'test-results', 'playwright-report'].includes(e.name)) continue;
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
  const src = packDir(site.pack);
  if (!src || !fs.existsSync(src)) throw new Error(`Test pack not found: ${site.pack}`);
  const dir = path.join(RUNS, run.id);
  copyPack(src, path.join(dir, 'pack'));
  fs.symlinkSync(NODE_MODULES, path.join(dir, 'pack', 'node_modules'), 'dir');
  setState(run, 'running', { started: new Date().toISOString() });

  const list = await playwright(run, site, slot, ['--list', '--reporter=json']);
  if (slot.stopped) return setState(run, 'stopped', { finished: new Date().toISOString() });
  let listed;
  try { listed = flatten(JSON.parse(list.out)); } catch { run.adminError = list.log.slice(-4000); throw new Error('Could not list the checks'); }
  run.checks = listed.map((c) => ({ key: `${c.project}|${c.title}`, project: c.project, title: c.title, ...splitTitle(c.title), status: 'pending' }));
  setState(run, 'running');

  const res = await playwright(run, site, slot, []);
  fs.writeFileSync(path.join(dir, 'log.txt'), res.log.slice(-200000));
  const finished = new Date().toISOString();
  if (slot.stopped) { finalize(run, dir); return setState(run, 'stopped', { finished }); }
  if (slot.timedOut) { run.adminError = 'Run timed out and was stopped.'; finalize(run, dir); return setState(run, 'error', { errorKind: 'timeout', finished }); }
  if (!finalize(run, dir)) { run.adminError = res.log.slice(-4000); return setState(run, 'error', { errorKind: 'crash', finished }); }
  await buildVideo(run, dir);
  setState(run, 'done', { finished });
}

// Reads the JSON report into the run: status, plain-English error, screenshots, video parts.
function finalize(run, dir) {
  let report;
  try { report = JSON.parse(fs.readFileSync(path.join(dir, 'pack', 'test-results', 'results.json'), 'utf8')); } catch { return false; }
  const byKey = new Map(flatten(report).map((c) => [`${c.project}|${c.title}`, c]));
  run.checks.forEach((check, i) => {
    const r = (byKey.get(check.key) || {}).result;
    if (!r) { check.status = check.status === 'passed' ? 'passed' : 'not-run'; return; }
    check.status = r.status === 'passed' ? 'passed' : r.status === 'skipped' ? 'not-run' : 'failed';
    check.duration = r.duration;
    const raw = (r.errors || []).map((e) => stripAnsi(e.message || '')).join('\n\n');
    if (check.status === 'failed') { check.problem = plainError(raw); check.rawError = raw.slice(0, 4000); }
    check.shots = []; check.videoPart = null;
    let n = 0;
    for (const a of r.attachments || []) {
      const ext = { 'image/png': 'png', 'image/jpeg': 'jpg', 'video/webm': 'webm' }[a.contentType];
      if (!ext) continue;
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
  const failed = run.checks.filter((c) => c.status === 'failed').length;
  const passed = run.checks.filter((c) => c.status === 'passed').length;
  run.result = { total: run.checks.length, passed, failed, unreachable: run.checks.some((c) => c.problem && c.problem.unreachable) };
  run.duration = report.stats ? Math.round(report.stats.duration) : null;
  return true;
}

function stripAnsi(s) { return s.replace(/\u001b\[[0-9;]*m/g, ''); }

// Maps common Playwright errors to words a site owner understands.
function plainError(msg) {
  if (/net::ERR_|ECONNREFUSED|ENOTFOUND|Could not resolve host/i.test(msg)) return { text: "We couldn't open the website. It may be offline.", unreachable: true };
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

module.exports = { runs, hub, lastFrame, isRunId, packDir, runsForSite, startRun, stopRun, publicRun, liveEvent, FFMPEG };
