// WEEK-06 #1 · Mon 21 Dec · Plumber · missed calls while on a job (sheet rows 53, 54) · Comment REPLY
// Owner feels: stuck and panicking (both hands holding a burst pipe while his phone rings just out of reach), then gutted.
// Customer feels: water everywhere, needs someone NOW, so they ring the next plumber.
// Rebuilt 21 Dec 2026 (daily review), was built 12 Dec before Past mistakes 20–26:
//  - item 21: brand colours only (red, ink, paper, peach; green only for the booked reply). Was pale blue tiles, mint, teal, grey.
//  - item 20: the hook was a top headline + red "JOBS LOST" chip (like the last reels). Now: red tiled wall, his four job
//    tickets pinned along the top get a LOST stamp one by one, headline on the ink floor at the bottom; red end card from the side
//    (last three: ink, paper, peach).
//  - item 26 + 20 Dec lesson: he was small and lying flat, then left the screen at 3.3 s. Now he kneels big under the sink,
//    worried and sweating, eyes on the phone, and stays on screen in the story beat (inset) and the turn.
//  - item 23: the turn opened on an empty phone and the fix on an empty chat. Both now start with a row already there.
//  - motion/sound brief (17 Dec): wind-up + settle on tickets, staggered pops, one light spot and one slow camera per beat,
//    director sound kit (cues/r61-sfx.json), music hushed before the fix.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const D = require('./dmotion');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 14.0;
const STORY = 3.3, TURN = 6.1, COST = 8.2, FIX = 10.15;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', GREY = '#5f5a56', MUTE = '#9a948f', DKRED = '#b8240e';
const plumber = { hair: 'short', hairCol: HAIR.brown, skin: SKIN[1], acc: { beard: 1 }, blinkPh: .4 };
const RINGS = [0.0, 0.8, 1.6, 2.4];
const LOST = RINGS.map(a => a + .55);
const JOBS = [['Burst pipe', '9:00'], ['No heating', '11:00'], ['Blocked sink', '1:00'], ['Leaking boiler', '3:00']];

// his body: dungarees over a peach top, kneeling (centre x, shoulder y)
function torso(x, y, w, col = PEACH, rot = 0, h = 420) {
  return `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x - w} ${y + h} Q${x - w + 10} ${y + 40} ${x - w * .45} ${y} L${x + w * .45} ${y} Q${x + w - 10} ${y + 40} ${x + w} ${y + h} Z" fill="${col}" stroke="${INK}" stroke-width="7"/>` +
    `<path d="M${x - w * .5} ${y + 90} H${x + w * .5} V${y + h} H${x - w * .5} Z" fill="${INK}"/><path d="M${x - w * .5} ${y + 90} L${x - w * .32} ${y} M${x + w * .5} ${y + 90} L${x + w * .32} ${y}" stroke="${INK}" stroke-width="14"/><circle cx="${x - w * .34}" cy="${y + 112}" r="9" fill="${PEACH}"/><circle cx="${x + w * .34}" cy="${y + 112}" r="9" fill="${PEACH}"/></g>`;
}
function arm(p, col = PEACH) {
  const d = `M${f(p[0])} ${f(p[1])} Q${f(p[2])} ${f(p[3])} ${f(p[4])} ${f(p[5])}`;
  return `<path d="${d}" stroke="${INK}" stroke-width="72" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="58" fill="none" stroke-linecap="round"/>` +
    `<circle cx="${f(p[4])}" cy="${f(p[5])}" r="32" fill="${plumber.skin}" stroke="${INK}" stroke-width="6"/>`;
}
// the job ticket pinned on the wall; lost: LOST stamp, tilts and drops a little
function ticket(cx, cy, i, t, lostAt) {
  const lost = lostAt != null && t >= lostAt;
  const sw = lost ? 9 + D.settle(t, lostAt, 14, 1.8, 3) : 0, dy = lost ? 26 * eo(seg(t, lostAt, lostAt + .25)) : 0;
  const ring = !lost && RINGS[i] != null && t >= RINGS[i] && t < LOST[i];
  let g = `<rect x="-104" y="-80" width="208" height="166" rx="16" fill="#000" opacity=".18" transform="translate(8 10)"/>`;
  g += `<rect x="-104" y="-80" width="208" height="166" rx="16" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>`;
  g += `<rect x="-104" y="-80" width="208" height="50" rx="16" fill="${INK}"/><rect x="-104" y="-50" width="208" height="20" fill="${INK}"/>`;
  g += W.T('JOB ' + (i + 1) + ' · ' + JOBS[i][1], 0, -42, 26, PEACH, { ls: 0, w: 700 });
  const lines = JOBS[i][0].split(' ');
  g += W.T(lines[0], 0, 10, 36, lost ? MUTE : INK, { ls: -1, w: 800 }) + W.T(lines[1] || '', 0, 52, 36, lost ? MUTE : INK, { ls: -1, w: 800 });
  g += `<circle cx="0" cy="-92" r="14" fill="${PEACH}" stroke="${INK}" stroke-width="5"/>`;
  if (ring) g += `<rect x="-112" y="-88" width="224" height="182" rx="20" fill="none" stroke="#fff" stroke-width="6" opacity="${f(.5 + .5 * Math.sin(t * 20))}"/>`;
  let s = `<g transform="translate(${f(cx)} ${f(cy + dy)}) rotate(${f(sw)} 0 -92)">${g}</g>`;
  if (lost) s += Z.stamp(cx, cy + dy + 8, 'LOST', seg(t, lostAt, lostAt + .22), { size: 46, rot: -12, col: RED, fill: '#fff' });
  return s;
}
// the sink scene: red tiles, open cabinet with a spraying pipe, him kneeling with both hands on it, phone propped on the floor
function sinkScene(t, o = {}) {
  const ringing = (o.rings || []).some(a => t >= a && t < a + .55);
  const missed = o.missed || 0, label = o.label || '';
  let s = `<rect width="1080" height="1920" fill="${RED}"/>`;
  for (let x = 0; x <= 1080; x += 135) s += `<path d="M${x} 0 V1180" stroke="${DKRED}" stroke-width="5"/>`;
  for (let y = 0; y <= 1180; y += 135) s += `<path d="M0 ${y} H1080" stroke="${DKRED}" stroke-width="5"/>`;
  s += `<rect y="1180" width="1080" height="740" fill="${INK}"/><rect y="1180" width="1080" height="16" fill="#3a3735"/>`;
  // sink unit
  s += `<rect x="40" y="440" width="640" height="56" rx="12" fill="${PAPER}" stroke="${INK}" stroke-width="7"/>`;
  s += `<rect x="70" y="496" width="580" height="690" fill="${PAPER}" stroke="${INK}" stroke-width="7"/><rect x="100" y="526" width="520" height="640" fill="#2a2523"/>`;
  // pipe with a burst joint
  s += `<path d="M360 496 V650 Q360 740 450 740 Q540 740 540 650 V600 H640" stroke="${MUTE}" stroke-width="40" fill="none" stroke-linejoin="round"/><path d="M360 496 V650 Q360 740 450 740 Q540 740 540 650 V600 H640" stroke="#bdb7b1" stroke-width="12" fill="none" opacity=".6"/>`;
  s += `<rect x="330" y="625" width="60" height="34" rx="8" fill="#77736f" stroke="${INK}" stroke-width="5"/>`;
  for (let i = 0; i < 9; i++) { const p = (t * 2.2 + i / 9) % 1, a = (-150 + i * 22) * Math.PI / 180, r = 40 + p * 200;
    s += `<ellipse cx="${f(360 + Math.cos(a) * r)}" cy="${f(642 + Math.sin(a) * r * .8 + p * p * 160)}" rx="${f(11 - p * 4)}" ry="${f(15 - p * 5)}" fill="#fff" opacity="${f(.95 - p * .7)}"/>`; }
  s += `<ellipse cx="380" cy="1170" rx="${f(210 + 10 * Math.sin(t * 3))}" ry="20" fill="#fff" opacity=".55"/>`;
  // him: kneeling, both hands clamped on the joint, shaking with the effort
  const j = Math.sin(t * 38) * 3;
  s += torso(735, 930, 175, PEACH, -6, 262);
  s += arm([640, 960, 520 + j, 860, 380 + j, 650]) + arm([780, 950, 600 + j, 800, 410 + j, 690]);
  s += Ch.head(735, 800 + (o.headDy || 0), t, { ...plumber, mood: o.mood || 'sad', s: 1.3, look: o.look || [1, .7], dir: 1 });
  if (o.sweat !== false) for (let i = 0; i < 2; i++) { const p = (t * 1.3 + i * .5) % 1; s += `<path d="M${838 + i * 20} ${f(722 + p * 70)} q-12 22 0 30 q12 -8 0 -30 Z" fill="#fff" stroke="${INK}" stroke-width="3" opacity="${f(1 - p)}"/>`; }
  // phone propped against the wall, just out of reach
  const jx = ringing ? Math.sin(t * 90) * 7 : 0, rt = ringing ? Math.sin(t * 70) * 4 : 6;
  let ph = `<rect x="-95" y="-165" width="190" height="330" rx="30" fill="${INK}"/><rect x="-80" y="-140" width="160" height="285" rx="18" fill="${ringing ? '#fff' : PALE}"/>`;
  if (ringing) {
    ph += W.T('Calling…', 0, -95, 26, GREY, { ls: 0, w: 700 });
    const w2 = label.split(' ');
    ph += W.T(w2[0], 0, -30, 36, INK, { ls: -1, w: 800 }) + W.T(w2[1] || '', 0, 10, 36, INK, { ls: -1, w: 800 });
    ph += `<circle cx="-40" cy="95" r="30" fill="${RED}"/><circle cx="40" cy="95" r="30" fill="${C.green}"/>`;
  } else if (missed > 0) {
    ph += W.T('Missed', 0, -40, 36, RED, { ls: -1, w: 800 }) + W.T(missed > 1 ? 'calls' : 'call', 0, 4, 36, RED, { ls: -1, w: 800 });
    ph += W.T(String(missed), 0, 100, 76, INK, { ls: -2 });
  } else ph += W.T('12:04', 0, -10, 44, INK, { mono: 1, w: 700, ls: 0 });
  s += `<g transform="translate(${f(965 + jx)} 1015) rotate(${f(rt)})">${ph}</g>`;
  if (ringing) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s += `<path d="M${f(965 + sd * (120 + i * 22))} ${985 + i * 10} q${sd * 14} 18 0 36" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>`;
  if (missed > 0) s += Ch.notifBadge(1040, 850, String(missed), 1);
  return s;
}

// ---------- 0–3.3 HOOK: his four job tickets get LOST one by one while he holds the burst pipe ----------
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  const r = RINGS.filter(a => t >= a).length - 1;
  let sc = sinkScene(t, { rings: RINGS, missed: n, label: r >= 0 ? JOBS[r][0] : '', look: [1, .7], headDy: last == null ? 0 : D.settle(t, last, 10, 2.2, 4) });
  JOBS.forEach((_, i) => sc += ticket(150 + i * 260, 250, i, t, LOST[i]));
  sc += D.light(735, 800, 600, .22);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.05, 600, 800);
  s += S.head(t, -2, 'He lost *four* *jobs* *today.* | Both hands | under a sink.', { col: '#fff', acc: PEACH, size: 80, y: 1265 });
  return s;
}

// ---------- 3.3–6.1 STORY: four customers ring (top); below, he's still stuck under the sink, the phone stacking missed calls ----------
const IX = 189, IY = 757, IS = .65; // inset placement of the sink scene
const CALLS = [3.45, 3.95, 4.45, 4.95];
const CUST = [
  { female: true, hair: 'long', hairCol: HAIR.ginger, skin: SKIN[0], icon: 'drip' },
  { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], icon: 'cold' },
  { female: true, hair: 'bun', hairCol: HAIR.dark, skin: SKIN[2], icon: 'sink' },
  { hair: 'buzz', hairCol: HAIR.grey, skin: SKIN[1], icon: 'drip' },
];
function icon(kind, x, y, t) {
  if (kind === 'drip') { let s = `<path d="M${x - 46} ${y} h92" stroke="${MUTE}" stroke-width="20" stroke-linecap="round"/>`; for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; s += `<ellipse cx="${x - 16 + i * 16}" cy="${f(y + 18 + p * 46)}" rx="7" ry="10" fill="${RED}" opacity="${f(1 - p)}"/>`; } return s; }
  if (kind === 'cold') { let s = `<rect x="${x - 52}" y="${y - 24}" width="104" height="58" rx="10" fill="${PALE}" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 4; i++) s += `<path d="M${x - 33 + i * 22} ${y - 18} v46" stroke="${MUTE}" stroke-width="5"/>`; return s + `<path d="M${x + 60} ${y - 40} v40 M${x + 43} ${y - 30} l34 20 M${x + 43} ${y - 10} l34 -20" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`; }
  return `<path d="M${x - 54} ${y - 8} h108 l-16 42 h-76 z" fill="${PALE}" stroke="${INK}" stroke-width="5"/><ellipse cx="${x}" cy="${y - 8}" rx="46" ry="10" fill="${GREY}"/>`;
}
function story(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  const [n] = Z.count(t, CALLS.map(a => a + .45));
  const r = CALLS.filter(a => t >= a).length - 1;
  // inset: his sink scene (he stays on screen), framed in ink
  const inner = sinkScene(t, { rings: CALLS, missed: n, label: r >= 0 ? JOBS[r][0] : '', look: [1, .5] });
  sc += `<rect x="60" y="1010" width="960" height="540" rx="40" fill="${INK}"/><clipPath id="ins"><rect x="76" y="1026" width="928" height="508" rx="30"/></clipPath>`;
  sc += `<g clip-path="url(#ins)"><rect x="76" y="1026" width="928" height="508" fill="${RED}"/><g transform="translate(${IX} ${IY}) scale(${IS})">${inner}</g></g>`;
  // callers: dashed line to his phone, "Calling…" then "No answer", faces turn cross
  CUST.forEach((c, i) => {
    const a = CALLS[i]; if (t < a - .05) return;
    const cx = i % 2 ? 790 : 290, cy = i < 2 ? 520 : 810, k = eb(seg(t, a - .05, a + .22)), noAns = t > a + .45;
    if (!noAns) sc += `<path d="M${cx} ${cy + 120} L${f(IX + 965 * IS)} ${f(IY + 900 * IS)}" stroke="${RED}" stroke-width="6" stroke-dasharray="14 10" opacity=".8"/>`;
    let g = `<rect x="${cx - 225}" y="${cy - 125}" width="450" height="250" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
    g += Ch.head(cx - 130, cy - 10, t, { ...c, mood: noAns ? 'angry' : 'shock', s: .7 });
    g += `<rect x="${cx - 70}" y="${cy - 55}" width="34" height="62" rx="8" fill="${INK}"/><rect x="${cx - 65}" y="${cy - 48}" width="24" height="46" rx="4" fill="${noAns ? PALE : '#fff'}"/>`;
    g += icon(c.icon, cx + 120, cy - 60, t);
    g += W.T(JOBS[i][0], cx + 85, cy + 30, 34, INK, { ls: -1, w: 800 });
    g += noAns ? W.T('No answer', cx + 85, cy + 82, 40, RED, { ls: -1, w: 800 }) : W.T('Calling…', cx + 85, cy + 82, 36, GREY, { ls: 0, w: 700 });
    sc += W.pop(cx, cy, k, g);
  });
  sc += D.light(540, 1280, 700, .12);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 540, 1000);
  s += S.head(t, STORY + .05, 'Burst pipe. Cold boiler. | *Nobody* *answered.*', { col: INK, acc: RED, size: 80, y: 175 });
  return s;
}

// ---------- 6.1–8.2 TURN: he finally picks up the phone: four missed calls, and the texts land ----------
const TXT = [[6.3, 'Sorted now, booked|someone else.', '10:14'], [6.65, 'Found another|plumber, thanks.', '10:31'], [7.0, 'No worries, got|someone in.', '11:02'], [7.35, 'Booked someone else.', '11:40']];
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  const py = 260 * (1 - eo(seg(t, TURN - .05, TURN + .3)));
  let inner = `<rect x="262" y="580" width="736" height="96" fill="${RED}"/>` + W.T('Messages', 298, 642, 38, '#fff', { a: 'start' });
  inner += `<rect x="300" y="700" width="660" height="70" rx="20" fill="${PALE}"/>` + W.T('4 missed calls', 630, 748, 34, RED, { ls: 0, w: 800 });
  let y = 800;
  TXT.forEach(([a, txt, tm]) => { if (t < a) return; const r = Z.chatRow(300, y, 640, txt, 'in', { size: 40, time: tm }); inner += W.pop(480, y + r.h / 2, eb(seg(t, a, a + .22)), r.svg); y += r.h + 24; });
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(240, 520, 780, 1000, inner, { demo: false }) + `</g>`;
  // him, holding it, shocked then gutted; head drops as each text lands
  const [n, last] = Z.count(t, TXT.map(x => x[0]));
  sc += torso(200, 1490, 150, PEACH);
  sc += arm([290, 1560, 330, 1460, 300, 1350]);
  sc += Ch.head(200, 1360 + (last == null ? 0 : D.settle(t, last, 9, 2, 4)), t, { ...plumber, mood: n >= 2 ? 'sad' : 'shock', s: 1.15, look: [1, -.4] });
  sc += D.light(560, 1000, 640, .2);
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.05, 600, 1000);
  s += S.head(t, TURN + .05, 'By then, *all* *four* | had booked | *someone* *else.*', { col: '#fff', acc: PEACH, size: 80, y: 150 });
  return s;
}

// ---------- 8.2–10.15 COST: the day's diary, crossed out by lunch; he sits on his toolbox, gutted ----------
const SLOTS = ['9:00', '11:00', '1:00', '3:00'];
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  sc += `<g transform="rotate(-3 420 1000)"><rect x="70" y="560" width="660" height="860" rx="24" fill="#fff" stroke="${INK}" stroke-width="8"/>`;
  sc += `<rect x="70" y="560" width="660" height="120" rx="24" fill="${INK}"/><rect x="70" y="640" width="660" height="40" fill="${INK}"/>` + W.T('TODAY', 400, 642, 56, PEACH, { ls: 4 });
  for (let i = 0; i < 8; i++) sc += `<circle cx="${120 + i * 80}" cy="558" r="14" fill="${RED}" stroke="${INK}" stroke-width="4"/>`;
  SLOTS.forEach((tm, i) => {
    const y = 770 + i * 165, a = D.stagger(COST + .2, i, .3);
    sc += W.T(tm, 110, y + 20, 46, INK, { a: 'start', mono: 1, w: 700, ls: 0 }) + `<path d="M270 ${y + 40} H690" stroke="#d9d4cf" stroke-width="4"/>`;
    sc += W.T(JOBS[i][0], 285, y + 20, 42, GREY, { a: 'start', w: 800, ls: -1 });
    const k = clamp((t - a) / .22);
    if (k > 0) sc += `<path d="M280 ${y + 6} H${f(280 + 400 * eo(k))}" stroke="${RED}" stroke-width="12" stroke-linecap="round"/>` + Z.stamp(610, y + 4, 'GONE', k, { size: 40 });
  });
  sc += `</g>`;
  // clock: 12:00, lunch
  sc += `<circle cx="900" cy="640" r="110" fill="#fff" stroke="${INK}" stroke-width="9"/><path d="M900 640 V560 M900 640 V575" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><circle cx="900" cy="640" r="11" fill="${INK}"/>` + W.T('12:00', 900, 800, 50, INK, { mono: 1, w: 700, ls: 0 });
  // him: big, gutted, slumped, a wrench hanging from his hand
  sc += torso(880, 1330, 160, PALE, 4);
  sc += `<g transform="rotate(${f(20 + D.settle(t, COST + .3, 8, 1.4, 2))} 790 1470)"><rect x="772" y="1470" width="34" height="150" rx="10" fill="${MUTE}" stroke="${INK}" stroke-width="5"/><path d="M760 1620 h58 v40 h-18 v-20 h-22 v20 h-18 Z" fill="${MUTE}" stroke="${INK}" stroke-width="5"/></g>`;
  sc += Ch.head(890, 1200 + 10 * eo(seg(t, COST, COST + 1)), t, { ...plumber, mood: 'sad', s: 1.1, look: [-1, .6] });
  sc += D.light(420, 1000, 620, .16);
  let s = D.cam(sc, t, COST, FIX, 1.04, 1.0, 540, 1000);
  s += S.head(t, COST + .05, 'Four jobs. | *Gone* *by* *lunch.*', { col: INK, acc: RED, size: 96, y: 180 });
  return s;
}

// ---------- 10.15–14 FIX: the missed call gets a reply by itself and the job books; he keeps working, happy ----------
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  let inner = `<rect x="212" y="560" width="656" height="96" fill="${RED}"/>` + W.T('Your Plumbing · auto reply', 244, 620, 32, '#fff', { a: 'start' });
  const R = [[FIX + .05, 'Missed call · 2:14 PM', 'sys'], [10.5, 'Hi! I’m on a job right|now. What’s the problem|and your postcode?', 'out'], [11.15, 'Leaking tap, M14', 'in'], [11.75, 'I can come today at|4 pm. Shall I book it?', 'out'], [12.35, 'Yes please!', 'in']];
  let y = 690;
  R.forEach(([a, txt, side]) => {
    if (t < a) return; const k = eb(seg(t, a, a + .22));
    if (side === 'sys') { inner += W.pop(540, y + 24, k, `<rect x="330" y="${y}" width="420" height="54" rx="27" fill="${PALE}"/>` + W.T(txt, 540, y + 37, 26, RED, { mono: 1, w: 700, ls: 0 })); y += 74; return; }
    const r = Z.chatRow(236, y, 608, txt, side, { size: 34, col: C.green }); inner += W.pop(540, y + r.h / 2, k, r.svg); y += r.h + 20;
  });
  if (t > 12.9) inner += W.pop(540, y + 50, eb(seg(t, 12.9, 13.15)), `<rect x="300" y="${y}" width="480" height="100" rx="24" fill="${C.green}"/>` + W.T('BOOKED ✓ 4 PM', 540, y + 66, 48, '#fff'));
  const py = 240 * (1 - eo(seg(t, FIX, FIX + .35)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(190, 500, 700, 960, inner, { demo: false }) + `</g>`;
  // him, bottom right, back at work and smiling, wrench up (clear of the chat bubbles)
  sc += torso(975, 1460, 110, PEACH);
  sc += arm([905, 1520, 850, 1450, 865, 1360]) + `<g transform="rotate(${f(18 + 6 * Math.sin(t * 5))} 865 1360)"><rect x="850" y="1230" width="30" height="130" rx="9" fill="${MUTE}" stroke="${INK}" stroke-width="5"/><path d="M837 1232 h56 v-36 h-16 v18 h-24 v-18 h-16 Z" fill="${MUTE}" stroke="${INK}" stroke-width="5"/></g>`;
  sc += Ch.head(980, 1365, t, { ...plumber, mood: 'happy', s: .85, dir: -1 });
  if (t > 12.9) sc += confetti(540, 1300, 12.9, t, 22);
  sc += D.light(540, 1000, 640, .14);
  let s = D.cam(sc, t, FIX, END, 1.03, 1.0, 540, 1000);
  s += S.head(t, FIX + .1, 'Now missed calls | get a reply. | *By* *themselves.*', { col: INK, acc: RED, size: 76, y: 130 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PAPER, 0.4) + S.wipe(t, TURN, INK, 0.4) + S.wipe(t, COST, PEACH, 0.4) + S.wipe(t, FIX, PALE, 0.45);
    s += V.endCard(t, END, 'red', 'Comment REPLY', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
