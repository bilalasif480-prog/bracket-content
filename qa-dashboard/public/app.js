// Dashboard front-end: small, no framework. Loaded with defer on every page.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Offline bar
  function net() { var b = $('offline'); if (b) b.hidden = navigator.onLine; }
  window.addEventListener('online', net); window.addEventListener('offline', net); net();

  // Password show / hide
  document.querySelectorAll('[data-toggle-pw]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = $(b.getAttribute('aria-controls')), show = i.type === 'password';
      i.type = show ? 'text' : 'password'; b.textContent = show ? 'Hide' : 'Show';
    });
  });

  // Admin: find + filter
  var find = document.querySelector('[data-find]'), filter = document.querySelector('[data-filter]');
  function applyFilter() {
    var q = (find.value || '').toLowerCase(), f = filter.value;
    document.querySelectorAll('.site-card').forEach(function (c) {
      c.hidden = (q && c.dataset.search.indexOf(q) < 0) || (f && c.dataset.state !== f);
    });
    document.querySelectorAll('.client-group').forEach(function (g) { g.hidden = !g.querySelector('.site-card:not([hidden])'); });
    $('no-match').hidden = !!document.querySelector('.client-group:not([hidden])');
  }
  if (find && filter) { find.addEventListener('input', applyFilter); filter.addEventListener('change', applyFilter); }

  // Report: video chapters
  var player = $('player');
  document.querySelectorAll('[data-jump]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!player) return;
      player.currentTime = parseFloat(b.dataset.jump); player.play();
      player.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });
  });
  document.querySelectorAll('[data-src]').forEach(function (b) {
    b.addEventListener('click', function () { player.src = b.dataset.src; $('video-dl').href = b.dataset.src; player.play(); });
  });

  // Report: screenshot viewer
  var viewer = $('viewer');
  if (viewer) {
    var shots = Array.prototype.slice.call(document.querySelectorAll('[data-viewer]')), at = 0;
    var show = function (i) {
      at = (i + shots.length) % shots.length;
      $('viewer-img').src = shots[at].href; $('viewer-img').alt = shots[at].dataset.caption; $('viewer-cap').textContent = shots[at].dataset.caption;
    };
    shots.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); show(i); viewer.showModal(); }); });
    $('viewer-prev').addEventListener('click', function () { show(at - 1); });
    $('viewer-next').addEventListener('click', function () { show(at + 1); });
    $('viewer-close').addEventListener('click', function () { viewer.close(); });
    viewer.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
  }

  // Live run
  var live = $('live');
  if (!live) return;
  var runId = live.dataset.run, checks = [], run = null, paused = false, userScrolled = false, lostTimer = null, finished = false;
  var list = $('check-list'), shot = $('shot'), note = $('screen-note');
  var device = function (p) { return p === 'phone' ? 'On a phone' : 'On a computer'; };

  $('pause-live').addEventListener('click', function () {
    paused = !paused; this.textContent = paused ? 'Resume live view' : 'Pause live view';
  });
  var stopForm = $('stop-form'), dlg = $('stop-dialog'), confirmed = false;
  stopForm.addEventListener('submit', function (e) { if (!confirmed) { e.preventDefault(); dlg.showModal(); } });
  $('stop-yes').addEventListener('click', function () { confirmed = true; dlg.close(); stopForm.submit(); });
  $('stop-no').addEventListener('click', function () { dlg.close(); });
  $('leave-queue').addEventListener('click', function () { confirmed = true; stopForm.submit(); });
  var autoScroll = false;
  list.addEventListener('scroll', function () { if (autoScroll) autoScroll = false; else userScrolled = true; });

  function icon(status) {
    if (status === 'passed') return '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" class="ico-pass"/><path d="M5.5 10.5l3 3 6-7" class="ico-line"/></svg>';
    if (status === 'failed') return '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" class="ico-fail"/><path d="M6.5 6.5l7 7M13.5 6.5l-7 7" class="ico-line"/></svg>';
    if (status === 'running' && !reduced) return '<span class="spin" aria-hidden="true"></span>';
    return '<span class="pending-ico" aria-hidden="true"></span>';
  }
  function stateText(s) {
    return s === 'passed' ? '<span class="state state-pass">Passed</span>' : s === 'failed' ? '<span class="state state-fail">Failed</span>'
      : s === 'running' ? '<span class="state">Checking now…</span>' : '';
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function renderList() {
    list.innerHTML = checks.map(function (c, i) {
      return '<li id="row-' + i + '" class="' + c.status + '">' + icon(c.status) + '<span class="mono">' + esc(c.caseId) + '</span><span>' + esc(c.name) +
        ' <span class="dev">· ' + device(c.project) + '</span></span>' + stateText(c.status) + '</li>';
    }).join('');
    var running = checks.find(function (c) { return c.status === 'running'; });
    if (running) { $('screen').classList.toggle('phone', running.project === 'phone'); $('device').textContent = device(running.project); }
    progress();
  }
  function updateRow(i) {
    var c = checks[i], li = $('row-' + i);
    li.className = c.status;
    li.innerHTML = icon(c.status) + '<span class="mono">' + esc(c.caseId) + '</span><span>' + esc(c.name) + ' <span class="dev">· ' + device(c.project) + '</span></span>' + stateText(c.status);
    if (c.status === 'running') {
      $('device').textContent = device(c.project);
      $('screen').classList.toggle('phone', c.project === 'phone');
      if (!userScrolled) { autoScroll = true; list.scrollTop = Math.max(0, li.offsetTop - 80); }
    }
  }
  function progress() {
    var done = checks.filter(function (c) { return c.status === 'passed' || c.status === 'failed'; }).length;
    var runningIdx = checks.findIndex(function (c) { return c.status === 'running'; });
    $('progress').max = checks.length || 1; $('progress').value = done;
    if (checks.length) $('count').textContent = 'Check ' + Math.min(runningIdx >= 0 ? runningIdx + 1 : done, checks.length) + ' of ' + checks.length;
  }
  setInterval(function () {
    if (!run || !run.started || finished) return;
    var s = Math.floor((Date.now() - Date.parse(run.started)) / 1000);
    $('elapsed').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }, 1000);

  function onState(r) {
    run = r;
    $('queued').hidden = r.state !== 'queued';
    if (r.state === 'queued') $('queued-text').textContent = 'Other test runs are going on right now. Yours is next in line (' + r.queuePosition + ' in the queue). You can stay on this page; it starts by itself.';
    if (r.checks && r.checks.length && r.checks.length !== checks.length) { checks = r.checks; renderList(); }
    if (r.state === 'done' || r.state === 'stopped') return finish(r);
    if (r.state === 'error') { finished = true; $('error').hidden = false; $('stop-form').hidden = true; note.textContent = 'The test run couldn\'t finish.'; es.close(); }
  }
  function finish(r) {
    finished = true; es.close();
    clearTimeout(lostTimer); lostTimer = null;
    $('live-controls').hidden = true; $('live-dot').hidden = true; $('queued').hidden = true;
    if (r.state === 'stopped' && !r.result) { window.location = '/runs/' + runId; return; }
    var res = r.result || { total: checks.length, failed: 0 };
    checks = r.checks; renderList();
    var title = r.state === 'stopped' ? 'This test run was stopped' : res.failed ? res.failed + ' of ' + res.total + ' checks failed' : 'All ' + res.total + ' checks passed';
    $('done-title').textContent = title;
    $('done-card').hidden = false; $('done-title').focus();
    $('announce').textContent = title;
  }

  var es;
  function connect() {
    if (finished) return;
    es = new EventSource('/runs/' + runId + '/events');
    bind();
  }
  function bind() {
  es.addEventListener('open', function () {
    clearTimeout(lostTimer); lostTimer = null;
    if (note.dataset.lost) { note.hidden = !shot.src; delete note.dataset.lost; }
  });
  es.addEventListener('error', function () {
    if (finished) return;
    if (!note.dataset.lost) { note.hidden = false; note.dataset.lost = '1'; note.textContent = 'Live view paused. Reconnecting…'; }
    if (!lostTimer) lostTimer = setTimeout(function () { note.textContent = 'The test is still running. You\'ll see the full video when it ends.'; }, 15000);
    // The browser gives up for good on a 404/429 (for example after being signed out): check and retry ourselves.
    if (es.readyState === EventSource.CLOSED) {
      fetch('/sites', { redirect: 'manual', credentials: 'same-origin' }).then(function (res) {
        if (res.type === 'opaqueredirect' || res.status === 303) window.location = '/login?expired=1';
        else setTimeout(connect, 5000);
      }).catch(function () { setTimeout(connect, 5000); });
    }
  });
  es.addEventListener('state', function (e) { onState(JSON.parse(e.data)); });
  es.addEventListener('check', function (e) {
    var d = JSON.parse(e.data);
    var i = checks.findIndex(function (c) { return c.key === d.key; });
    if (i < 0) return;
    checks[i].status = d.status; updateRow(i); progress();
    if (d.status !== 'running') $('announce').textContent = 'Check ' + (i + 1) + ', ' + checks[i].name + ': ' + d.status;
  });
  es.addEventListener('frame', function (e) {
    if (paused) return;
    var d = JSON.parse(e.data);
    shot.src = 'data:image/jpeg;base64,' + d.data; shot.hidden = false; note.hidden = true;
    if (d.url) $('addr').textContent = d.url;
  });
  }
  connect();
})();
