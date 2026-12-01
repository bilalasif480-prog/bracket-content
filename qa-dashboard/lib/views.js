// Server-rendered HTML. No inline scripts or styles (CSP: script-src/style-src 'self').
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: process.env.DISPLAY_TZ || 'Europe/London' });
const date = (iso) => iso ? fmt.format(new Date(iso)) : '';
const mins = (ms) => ms == null ? '' : ms < 60000 ? `${Math.max(1, Math.round(ms / 1000))} sec` : `${Math.round(ms / 60000)} min`;
const size = (b) => b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`;
const device = (p) => p === 'phone' ? 'On a phone' : 'On a computer';
const csrfField = (t) => `<input type="hidden" name="_csrf" value="${esc(t)}">`;

const TICK = '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" class="ico-pass"/><path d="M5.5 10.5l3 3 6-7" class="ico-line"/></svg>';
const CROSS = '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" class="ico-fail"/><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" class="ico-line"/></svg>';

function badge(run) {
  if (!run) return '<span class="badge badge-none">Not tested yet</span>';
  if (run.state === 'running') return '<span class="badge badge-running"><span class="spin" aria-hidden="true"></span>Running</span>';
  if (run.state === 'queued') return '<span class="badge badge-running">Queued</span>';
  if (run.state === 'stopped') return '<span class="badge badge-none">Stopped</span>';
  if (run.state !== 'done') return '<span class="badge badge-none">Couldn\'t finish</span>';
  return run.result.failed ? `<span class="badge badge-fail">${CROSS}Not working</span>` : `<span class="badge badge-pass">${TICK}Working</span>`;
}

function layout({ title, user, csrf, body, main = 'main' }) {
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Bracket tests</title><link rel="stylesheet" href="/static/app.css"><script src="/static/app.js" defer></script></head>
<body><a class="skip" href="#main">Skip to main content</a>
<div class="offline" id="offline" hidden>You're offline. Reload this page when you're back.</div>
<header class="top${main.includes('wide') ? ' top-wide' : ''}"><a class="logo" href="/"><span class="lb">[</span>&nbsp;BRACKET&nbsp;<span class="rb">]</span></a>
${user ? `<div class="who"><span class="who-name">${esc(user.name)}</span><form method="post" action="/logout">${csrfField(csrf)}<button class="link-btn">Sign out</button></form></div>` : ''}</header>
<main id="main" class="${main}">${body}</main></body></html>`;
}

function login({ pre, error, expired, name }) {
  return layout({ title: 'Sign in', main: 'main narrow', body: `
<div class="card login">
<h1>Sign in to your test dashboard</h1>
${expired ? '<p class="banner banner-info" role="status">You were signed out to keep your account safe. Please sign in again.</p>' : ''}
${error ? `<p class="banner banner-error" role="alert" id="login-err">${esc(error)}</p>` : ''}
<form method="post" action="/login" class="form">
<input type="hidden" name="_pre" value="${esc(pre)}">
<label for="name">Email</label><input id="name" name="name" autocomplete="username" required value="${esc(name || '')}" ${error ? 'aria-describedby="login-err" autofocus' : 'autofocus'}>
<label for="password">Password</label><div class="pw"><input id="password" name="password" type="password" autocomplete="current-password" required><button type="button" class="btn btn-outline btn-small" data-toggle-pw aria-controls="password">Show</button></div>
<button class="btn btn-primary">Sign in</button></form>
<p class="muted">No account yet? Ask Bilal to set one up for you.</p>
<p class="muted">Forgotten your password? Message Bilal and he'll reset it.</p></div>` });
}

function sitesPage({ user, csrf, sites, lastRun }) {
  const card = (s) => {
    const r = lastRun(s);
    const state = !r ? 'none' : (r.state === 'running' || r.state === 'queued') ? 'running' : r.state === 'done' && r.result.failed ? 'fail' : 'ok';
    return `<li class="card site-card" data-search="${esc((s.client + ' ' + s.name + ' ' + s.url).toLowerCase())}" data-state="${state}">
<h2><a class="card-link" href="/sites/${esc(s.slug)}">${esc(s.name)}</a>${s.demo ? ' <span class="badge badge-none">Demo</span>' : ''}</h2>
<p class="mono muted">${esc(s.url)}</p><p>${badge(r)}</p>
<p class="muted">${r && r.finished ? `Last checked ${date(r.finished)}` : '&nbsp;'}</p><span class="btn btn-outline" aria-hidden="true">Open</span></li>`;
  };
  if (!sites.length) return layout({ title: 'Your websites', user, csrf, body: '<h1>Your websites</h1><p class="card">No websites here yet. Bilal will add yours when your test pack is ready.</p>' });
  if (user.role !== 'admin') return layout({ title: 'Your websites', user, csrf, body: `<h1>Your websites</h1><ul class="grid">${sites.map(card).join('')}</ul>` });
  const clients = [...new Set(sites.map((s) => s.client))].sort();
  const clientName = (c) => (sites.find((s) => s.client === c && s.clientName) || {}).clientName || c;
  return layout({ title: 'All clients', user, csrf, body: `<h1>All clients</h1>
<div class="filters"><label for="find">Find a client or site</label><input id="find" type="search" data-find>
<label for="show">Show</label><select id="show" data-filter><option value="">All</option><option value="fail">Not working</option><option value="running">Running</option></select></div>
<p id="no-match" class="card" hidden>No sites match.</p>
${clients.map((c) => `<section class="client-group"><h2>${esc(clientName(c))}</h2><ul class="grid">${sites.filter((s) => s.client === c).map(card).join('')}</ul></section>`).join('')}` });
}

function sitePage({ user, csrf, site, runs, pack, canRun, busy, all }) {
  const last = runs.find((r) => r.state === 'done' || r.state === 'error' || r.state === 'stopped');
  const current = runs.find((r) => r.state === 'running' || r.state === 'queued');
  const lastLen = runs.find((r) => r.state === 'done' && r.duration);
  const shown = all ? runs : runs.slice(0, 10);
  const crumbs = `<nav class="crumbs" aria-label="Breadcrumb"><a href="/sites">Your websites</a> / ${esc(site.name)}</nav>`;
  const busyText = busy === 'rate' ? 'A test run was just started. Please wait half a minute before starting another one.'
    : busy === 'client' ? 'You already have test runs going or waiting. Please wait for them to finish, then try again.'
    : busy === 'global' ? 'The test server is busy right now. Please try again in a few minutes.' : '';
  const runPanel = !canRun
    ? '<button class="btn btn-ink btn-big" disabled>Run tests</button><p class="muted">Your test pack is being prepared. Bilal will let you know.</p>'
    : current
    ? `<button class="btn btn-ink" disabled>Test running…</button> <a href="/runs/${current.id}/live">Watch it live</a>`
    : `${busyText ? `<p class="banner banner-info" role="status">${busyText}</p>` : ''}<form method="post" action="/sites/${esc(site.slug)}/run">${csrfField(csrf)}<button class="btn btn-primary btn-big">Run tests</button></form>
${lastLen ? `<p class="muted">Takes about ${mins(lastLen.duration)}. You can watch it live.</p>` : ''}`;
  const lastCard = !last ? (canRun ? '<p>No test runs yet. Press Run tests to check your website.</p>' : '<p>No test runs yet.</p>')
    : last.state === 'error' ? `<p>${badge(last)}</p><p>The last test run couldn't finish. Please try again.</p><p class="muted">${date(last.created)}</p>`
    : last.state === 'stopped' ? `<p class="big-badge">${badge(last)}</p><p>${last.result ? `Stopped after ${last.result.passed + last.result.failed} of ${last.result.total} checks: ${last.result.passed} passed, ${last.result.failed} failed.` : 'Stopped before any checks ran.'}</p>
<p class="muted">${date(last.finished)}</p><div class="row"><a class="btn btn-ink" href="/runs/${last.id}">See report</a></div>`
    : `<p class="big-badge">${badge(last)}</p><p>${last.result.failed ? `${last.result.passed} of ${last.result.total} passed, ${last.result.failed} failed` : `${last.result.total} of ${last.result.total} checks passed`}</p>
<p class="muted">${date(last.finished)}</p><div class="row"><a class="btn btn-ink" href="/runs/${last.id}">See report</a>${last.video ? ` <a class="btn btn-outline" href="/runs/${last.id}#video">Watch video</a>` : ''}</div>`;
  const history = runs.length ? `<section class="card"><h2>History</h2><ul class="history">${shown.map((r) => `<li>
<span class="mono">${date(r.created)}</span> ${badge(r)} <span>${r.result && r.result.total ? `${r.result.passed}/${r.result.total} passed` : ''}</span> <span class="muted">${mins(r.duration)}</span>
<a href="/runs/${r.id}${r.state === 'running' || r.state === 'queued' ? '/live' : ''}">View</a></li>`).join('')}</ul>
${!all && runs.length > 10 ? `<a href="/sites/${esc(site.slug)}?all=1">Show older runs</a>` : ''}</section>` : '';
  return layout({ title: site.name, user, csrf, body: `${crumbs}<h1>${esc(site.name)}${site.demo ? ' <span class="badge badge-none">Demo</span>' : ''}</h1><p class="mono muted">${esc(site.url)}</p>
<section class="card hero">${runPanel}</section>
<section class="card"><h2>Last result</h2>${lastCard}</section>
${history}
<section class="card"><h2>Your test pack</h2><p>The same checks, to run on your own computer. Instructions are inside.</p>
${pack && canRun ? `<a class="btn btn-ink" href="/sites/${esc(site.slug)}/test-pack.zip" download>Download test pack (.zip, ${size(pack)})</a>` : '<button class="btn btn-ink" disabled>Download test pack (.zip)</button>'}</section>` });
}

function livePage({ user, csrf, site, run }) {
  return layout({ title: `Testing ${site.name}`, user, csrf, main: 'main wide', body: `
<div class="live-head"><div><nav class="crumbs" aria-label="Breadcrumb"><a href="/sites">Your websites</a> / <a href="/sites/${esc(site.slug)}">${esc(site.name)}</a></nav>
<h1>Testing ${esc(site.name)}</h1><p class="muted" id="device">&nbsp;</p></div>
<div class="row" id="live-controls"><button class="btn btn-outline" id="pause-live" type="button">Pause live view</button>
<form method="post" action="/runs/${run.id}/stop" id="stop-form">${csrfField(csrf)}<button class="btn btn-outline" id="stop-btn">Stop test run</button></form></div></div>
<dialog id="stop-dialog"><p>Stop this test run? The checks so far will be kept.</p><div class="row"><button class="btn btn-ink" id="stop-yes">Stop it</button><button class="btn btn-outline" id="stop-no">Keep going</button></div></dialog>
<div id="queued" class="card" hidden><p id="queued-text"></p><button class="btn btn-outline" id="leave-queue" type="button">Leave the queue</button></div>
<div id="error" class="banner banner-info" hidden><p>The test run couldn't finish. This is a problem on our side, not your website. Please try again in a few minutes.</p>
<form method="post" action="/sites/${esc(site.slug)}/run">${csrfField(csrf)}<button class="btn btn-ink">Try again</button></form></div>
<div class="live" id="live" data-run="${run.id}">
<div class="frame-wrap"><div class="frame" id="frame"><div class="bar"><span class="addr mono" id="addr">${esc(site.url)}</span><span class="live-dot mono" id="live-dot"><span class="dot" aria-hidden="true"></span>LIVE</span></div>
<div class="screen" id="screen"><img id="shot" alt="Live view of the test browser" hidden><p class="screen-note" id="screen-note">Starting the browser…</p></div>
<div class="done-card card" id="done-card" hidden tabindex="-1"><h2 id="done-title" tabindex="-1"></h2><a class="btn btn-primary" href="/runs/${run.id}">See the report</a></div></div></div>
<aside class="checks card"><label for="progress">Checks done</label><progress id="progress" max="1" value="0"></progress>
<p><strong id="count">Getting the checks ready…</strong> · <span id="elapsed" class="mono">0:00</span></p>
<ol id="check-list" class="check-list" tabindex="0" aria-label="Checks"></ol></aside></div>
<div class="sr-only" aria-live="polite" id="announce"></div>` });
}

function reportPage({ user, csrf, site, run, cases }) {
  const isAdmin = user.role === 'admin';
  const r = run.result;
  let banner;
  if (run.state === 'stopped') banner = `<div class="banner banner-info"><h1>This test run was stopped</h1>${r ? `<p>${r.passed} checks passed and ${r.failed} failed before it stopped.</p>` : ''}</div>`;
  else if (run.state === 'error' || !r) banner = `<div class="banner banner-info"><h1>The test run couldn't finish</h1><p>This is a problem on our side, not your website. Please try again in a few minutes.</p></div>`;
  else if (r.unreachable) banner = `<div class="banner banner-fail">${CROSS}<div><h1>We couldn't open your website</h1><p>Is it online? Check the address ${esc(site.url)} in your browser.</p></div></div>`;
  else if (r.failed) banner = `<div class="banner banner-fail">${CROSS}<div><h1>${r.failed} check${r.failed > 1 ? 's' : ''} need${r.failed > 1 ? '' : 's'} fixing. ${r.passed} of ${r.total} passed.</h1><p>Send this report to Bilal and he'll look at it.</p></div></div>`;
  else banner = `<div class="banner banner-pass">${TICK}<div><h1>Your website is working. All ${r.total} checks passed.</h1></div></div>`;
  const devices = [...new Set(run.checks.map((c) => device(c.project)))].join(' and ').replace(' and On', ' and on');
  const card = (c) => {
    const tc = cases[c.caseId] || {};
    return `<details class="card check-card" ${c.status === 'failed' ? 'open' : ''} id="check-${esc(c.caseId)}-${esc(c.project)}">
<summary><h2 class="check-title"><span class="mono">${esc(c.caseId)}</span> ${esc(c.name)}</h2> <span class="muted">${device(c.project)}</span>
${c.status === 'passed' ? `<span class="badge badge-pass">${TICK}Passed</span>` : c.status === 'failed' ? `<span class="badge badge-fail">${CROSS}Failed</span>` : '<span class="badge badge-none">Not run</span>'}</summary>
${tc.steps ? `<h3>What we checked</h3><p>${esc(tc.steps)}</p>` : ''}${tc.expected ? `<h3>What should happen</h3><p>${esc(tc.expected)}</p>` : ''}
${c.problem ? `<h3>What happened instead</h3><p class="fail-text">${esc(c.problem.text)}</p>` : ''}
${(c.shots || []).length ? `<ul class="thumbs">${c.shots.map((s) => `<li><a href="/runs/${run.id}/files/${esc(s.file)}" data-viewer data-caption="${esc(s.caption)}"><img src="/runs/${run.id}/files/${esc(s.file)}" alt="${esc(s.caption)}" loading="lazy"></a><span>${esc(s.caption)}</span></li>`).join('')}</ul>` : ''}
${c.videoStart != null ? `<p><button type="button" class="link-btn" data-jump="${c.videoStart}">Watch this check in the video</button></p>` : ''}
${isAdmin && c.rawError ? `<details class="tech"><summary>Technical details</summary><pre>${esc(c.rawError)}</pre></details>` : ''}</details>`;
  };
  const failed = run.checks.filter((c) => c.status !== 'passed'), passed = run.checks.filter((c) => c.status === 'passed');
  let video = '';
  if (run.video && run.video.file) {
    video = `<section class="card" id="video"><h2>Video of the test run</h2><div class="video-wrap"><video controls preload="metadata" id="player" src="/runs/${run.id}/files/video.mp4"></video>
<ol class="chapters">${run.checks.filter((c) => c.videoStart != null).map((c) => `<li><button type="button" class="link-btn" data-jump="${c.videoStart}"><span class="mono">${esc(c.caseId)}</span> ${esc(c.name)} <span class="muted">(${c.project === 'phone' ? 'phone' : 'computer'})</span></button></li>`).join('')}</ol></div>
<a class="btn btn-ink" href="/runs/${run.id}/files/video.mp4" download="test-run-${run.id}.mp4">Download video (.mp4, ${size(run.video.size)})</a></section>`;
  } else if (run.video && run.video.parts) {
    const parts = run.checks.filter((c) => c.videoPart);
    video = `<section class="card" id="video"><h2>Video of the test run</h2><div class="video-wrap"><video controls preload="metadata" id="player" src="/runs/${run.id}/files/${esc(parts[0].videoPart)}"></video>
<ol class="chapters">${parts.map((c) => `<li><button type="button" class="link-btn" data-src="/runs/${run.id}/files/${esc(c.videoPart)}"><span class="mono">${esc(c.caseId)}</span> ${esc(c.name)}</button></li>`).join('')}</ol></div>
<a class="btn btn-ink" id="video-dl" href="/runs/${run.id}/files/${esc(parts[0].videoPart)}" download>Download video (.webm)</a></section>`;
  }
  return layout({ title: `Report ${date(run.created)} · ${site.name}`, user, csrf, body: `
<nav class="crumbs" aria-label="Breadcrumb"><a href="/sites">Your websites</a> / <a href="/sites/${esc(site.slug)}">${esc(site.name)}</a> / Report</nav>
${banner}<p class="muted">${date(run.created)}${run.duration ? ` · ${mins(run.duration)}` : ''}${devices ? ` · ${devices}` : ''}</p>
<div class="row actions">${run.video && run.video.file ? `<a class="btn btn-ink" href="/runs/${run.id}/files/video.mp4" download="test-run-${run.id}.mp4">Download video</a>` : run.video ? '<a class="btn btn-ink" href="#video">Watch video</a>' : ''}
<form method="post" action="/sites/${esc(site.slug)}/run">${csrfField(csrf)}<button class="btn btn-primary">Run tests again</button></form></div>
${failed.map(card).join('')}
${passed.length ? `<details class="passed-group" id="passed-group"${failed.length ? '' : ' open'}><summary><span data-closed>Show passed checks (${passed.length})</span><span data-open>Hide passed checks (${passed.length})</span></summary>${passed.map(card).join('')}</details>` : ''}
${video}
${isAdmin && run.adminError ? `<details class="card tech"><summary>Technical details (run)</summary><pre>${esc(run.adminError)}</pre></details>` : ''}
<dialog id="viewer" class="viewer"><figure><img id="viewer-img" alt=""><figcaption id="viewer-cap"></figcaption></figure>
<div class="row"><button class="btn btn-outline" id="viewer-prev">Previous</button><button class="btn btn-outline" id="viewer-next">Next</button><button class="btn btn-ink" id="viewer-close">Close</button></div></dialog>` });
}

function notFound(user, csrf) {
  return layout({ title: 'No access', user, csrf, body: '<div class="card"><h1>You don\'t have access to this page.</h1><a class="btn btn-ink" href="/sites">Back to your websites</a></div>' });
}

module.exports = { esc, login, sitesPage, sitePage, livePage, reportPage, notFound };
