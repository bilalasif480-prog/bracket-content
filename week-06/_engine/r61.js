// WEEK-06 #1 · Tue 15 Dec · Plumber · missed calls while on a job (sheet rows 53, 54) · Comment REPLY
// Owner feels: stuck, can't stop mid-job, then gutted. Customer feels: water everywhere, needs someone NOW.
// Beats: under the sink, phone buzzing, jobs lost 1→4 → four customers ring, no answer → by then all four
// booked someone else (their texts land) → four jobs gone by lunch (diary) → missed calls get a reply + booking by themselves.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 14.0;
const STORY = 3.3, TURN = 6.1, COST = 8.2, FIX = 10.15;
const FL = 1440;

const plumber = { hair: 'short', hairCol: HAIR.brown, skin: SKIN[1], top: '#2f5fa8', bottom: '#1f3d6e', acc: { beard: 1 }, blinkPh: .4 };
const BUZZ = [0.0, 0.8, 1.6, 2.4];

// ---------- bathroom with a sink cabinet; plumber lying, head inside ----------
function bathroom(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="#dcecf2"/><g transform="translate(-40 -400) scale(1.3)">`;
  for (let x = 0; x <= 900; x += 120) s += `<path d="M${x} 300 V${FL}" stroke="#c4dbe4" stroke-width="4"/>`;
  for (let y = 300; y <= FL; y += 120) s += `<path d="M0 ${y} H900" stroke="#c4dbe4" stroke-width="4"/>`;
  s += `<rect y="${FL}" width="900" height="${1920 - FL}" fill="#9fb0bb"/><rect y="${FL}" width="900" height="14" fill="#8a9aa5"/>`;
  // mirror + tap
  s += `<rect x="110" y="640" width="300" height="260" rx="20" fill="#eaf6fb" stroke="#9fb0bb" stroke-width="10"/><path d="M150 700 l60 -40 M170 760 l100 -70" stroke="#fff" stroke-width="12" stroke-linecap="round"/>`;
  // the plumber lying on his back (rotated), feet to the right
  const lie = Ch.person(0, 0, t, { ...plumber, pose: 'flat', mood: o.mood || 'tired', sweat: o.sweat, s: 1.0 });
  s += `<g transform="translate(820 ${FL - 52}) rotate(-90)">${lie}</g>`;
  // cabinet: only his hands are inside it, his face stays visible
  s += `<rect x="10" y="1000" width="240" height="${FL - 1000 + 4}" fill="#f7f3ec" stroke="${INK}" stroke-width="8"/>`;
  s += `<rect x="-10" y="975" width="280" height="40" rx="10" fill="#fff" stroke="${INK}" stroke-width="8"/><path d="M130 975 v-60 q0 -30 40 -30 h40" stroke="#9aa3ad" stroke-width="18" fill="none" stroke-linecap="round"/>`;
  s += `<rect x="30" y="1040" width="200" height="340" rx="8" fill="#2a2523"/>`;
  s += `<path d="M150 1040 v120 q0 30 30 30 h40" stroke="#9aa3ad" stroke-width="22" fill="none"/>`;
  for (let i = 0; i < 3; i++) { const p = (t * 1.4 + i / 3) % 1; s += `<ellipse cx="${200 + i * 8}" cy="${f(1200 + p * 170)}" rx="9" ry="13" fill="#5fb3e8" opacity="${f(1 - p * .6)}"/>`; }
  s += `<ellipse cx="300" cy="${FL + 14}" rx="120" ry="16" fill="#5fb3e8" opacity=".7"/>`;
  return s + `</g>`;
}
function floorPhone(t, n, rings) {
  const b = rings.some(a => t >= a && t < a + .5);
  const jx = b ? Math.sin(t * 90) * 8 : 0, PX = 760, PY = 1500;
  let s = `<g transform="translate(${f(PX + jx)} ${PY}) rotate(${f(b ? Math.sin(t * 70) * 5 : -4)})"><rect x="-90" y="-34" width="180" height="64" rx="14" fill="${INK}"/><rect x="-78" y="-24" width="156" height="44" rx="8" fill="${b ? '#bfe3f2' : '#5a6470'}"/></g>`;
  if (b) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s += `<path d="M${f(PX + sd * (120 + i * 24))} ${PY - 30 + i * 10} q${sd * 14} 16 0 32" stroke="${C.red}" stroke-width="7" fill="none" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>`;
  if (n > 0) s += Ch.notifBadge(PX + 90, PY - 50, String(n), 1);
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = bathroom(t, { sweat: t > 1.5 });
  const [n, last] = Z.count(t, BUZZ);
  s += floorPhone(t, n, BUZZ);
  BUZZ.forEach(a => s += Ch.impact(760, 1330, seg(t, a, a + .5), 'RING', { r: 70, fill: '#fff', stroke: INK, col: C.red }));
  s += Z.chip(770, 600, 'JOBS LOST', n, last, t, { w: 460 });
  if (t > 1.9) s += Ch.bubble(700, 900, 'Can’t let go now!', seg(t, 1.9, 2.1), { tail: 40, size: 40 });
  s += S.head(t, -2, 'He lost *four* *jobs* | today. Both hands | under a sink.', { col: INK, acc: C.red, size: 84, y: 190 });
  return s;
}

// ---------- 3.3–6.1 STORY: four customers ring, nobody answers ----------
const CALLS = [3.5, 4.05, 4.6, 5.15];
const CUST = [
  { p: { female: true, hair: 'long', hairCol: HAIR.ginger, skin: SKIN[0], top: '#8e7cc3' }, prob: 'leak', label: 'Burst pipe' },
  { p: { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], top: '#3f9a5c' }, prob: 'cold', label: 'No heating' },
  { p: { female: true, hair: 'bun', hairCol: HAIR.dark, skin: SKIN[2], top: C.gold }, prob: 'sink', label: 'Blocked sink' },
  { p: { hair: 'buzz', hairCol: HAIR.grey, skin: SKIN[1], top: '#e07b39' }, prob: 'drip', label: 'Leaking boiler' },
];
function probIcon(kind, x, y, t) {
  if (kind === 'leak' || kind === 'drip') { let s = `<path d="M${x - 60} ${y} h120" stroke="#9aa3ad" stroke-width="22" stroke-linecap="round"/>`; for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; s += `<ellipse cx="${x - 20 + i * 20}" cy="${f(y + 20 + p * 60)}" rx="8" ry="12" fill="#5fb3e8" opacity="${f(1 - p)}"/>`; } return s; }
  if (kind === 'cold') { let s = `<rect x="${x - 70}" y="${y - 30}" width="140" height="70" rx="10" fill="#e6e1dc" stroke="${INK}" stroke-width="5"/>`; for (let i = 0; i < 4; i++) s += `<path d="M${x - 45 + i * 30} ${y - 25} v60" stroke="#c9c3bd" stroke-width="6"/>`; return s + W.T('❄', x + 70, y - 30, 50, '#3a7bd5'); }
  return `<path d="M${x - 70} ${y - 10} h140 l-20 50 h-100 z" fill="#d9e4ea" stroke="${INK}" stroke-width="5"/><ellipse cx="${x}" cy="${y - 10}" rx="60" ry="12" fill="#8a7a5a"/>`;
}
function story(t) {
  let s = `<rect width="1080" height="1920" fill="#cfe8e2"/>`;
  CUST.forEach((c, i) => {
    const a = CALLS[i]; if (t < a - .05) return;
    const cx = i % 2 ? 790 : 290, cy = i < 2 ? 820 : 1270, k = eb(seg(t, a - .05, a + .25));
    const lt = t - a, noAns = lt > .4;
    let g = `<rect x="${cx - 230}" y="${cy - 210}" width="460" height="400" rx="36" fill="#fff" stroke="${INK}" stroke-width="7"/>`;
    g += probIcon(c.prob, cx + 100, cy - 110, t);
    g += Ch.head(cx - 100, cy - 60, t, { ...c.p, mood: noAns ? 'sad' : 'shock', sweat: noAns, s: .8 });
    g += `<rect x="${cx - 40}" y="${cy - 100}" width="40" height="74" rx="9" fill="${INK}"/><rect x="${cx - 35}" y="${cy - 92}" width="30" height="56" rx="5" fill="#bfe3f2"/>`;
    g += W.T(c.label, cx, cy + 70, 40, INK, { ls: -1 });
    g += noAns ? W.T('No answer', cx, cy + 140, 46, C.red, { ls: -1 }) : W.T('Ringing…', cx, cy + 140, 42, '#8a847f', { ls: 0 });
    s += W.pop(cx, cy, k, g);
  });
  s += S.head(t, STORY + .05, 'Burst pipe. Cold boiler. | *Nobody* *answered.*', { col: INK, acc: C.red, size: 84, y: 220 });
  return s;
}

// ---------- 6.1–8.2 TURN: the texts that land when he finally looks ----------
const TXT = [[6.55, 'Sorted now, booked|someone else.', '10:14'], [6.95, 'Found another|plumber, thanks.', '10:31'], [7.35, 'No worries, got|someone in.', '11:02'], [7.75, 'Booked someone else.', '11:40']];
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="#12363c"/>`;
  for (let i = 0; i < 12; i++) s += `<circle cx="${(i * 197) % 1080}" cy="${(i * 331) % 1920}" r="${60 + (i % 3) * 30}" fill="#174248"/>`;
  const k = eb(seg(t, TURN, TURN + .3));
  let inner = `<rect x="200" y="560" width="680" height="96" fill="${INK}"/>` + W.T('Messages', 236, 622, 38, '#fff', { a: 'start' });
  let y = 690;
  TXT.forEach(([a, txt, tm]) => { if (t < a) return; const r = Z.chatRow(230, y, 620, txt, 'in', { size: 40, time: tm }); inner += W.pop(400, y + r.h / 2, eb(seg(t, a, a + .25)), r.svg); y += r.h + 26; });
  s += W.phone(178, 500, 724, 1040, inner, { k, demo: false });
  s += S.head(t, TURN + .05, 'By then, *all* *four* | had booked | *someone* *else.*', { col: '#fff', acc: C.peach, size: 80, y: 150 });
  return s;
}

// ---------- 8.2–10.15 COST: the diary ----------
const SLOTS = ['9:00', '11:00', '1:00', '3:00'];
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="${C.paper}"/>`;
  s += `<g transform="rotate(-3 540 1050)"><rect x="170" y="620" width="740" height="860" rx="24" fill="#fff" stroke="${INK}" stroke-width="8"/>`;
  s += `<rect x="170" y="620" width="740" height="120" rx="24" fill="${C.red}"/>` + W.T('TODAY', 540, 700, 56, '#fff', { ls: 2 });
  for (let i = 0; i < 9; i++) s += `<circle cx="${230 + i * 78}" cy="618" r="14" fill="${INK}"/>`;
  SLOTS.forEach((tm, i) => {
    const y = 820 + i * 160, a = COST + .3 + i * .3;
    s += W.T(tm, 220, y + 20, 46, INK, { a: 'start', mono: 1, w: 700, ls: 0 }) + `<path d="M380 ${y + 34} H860" stroke="#d9d4cf" stroke-width="4"/>`;
    s += W.T('Job', 400, y + 20, 46, '#5f5a56', { a: 'start', w: 800, ls: 0 });
    const k = clamp((t - a) / .25);
    if (k > 0) s += `<path d="M390 ${y + 4} H${f(390 + 300 * k)}" stroke="${C.red}" stroke-width="12" stroke-linecap="round"/>` + Z.stamp(720, y + 6, 'GONE', k, { size: 40 });
  });
  s += `</g>`;
  s += `<circle cx="880" cy="1560" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(880, 1570, t, { ...plumber, mood: 'sad', s: .95 });
  s += S.head(t, COST + .05, 'Four jobs. | *Gone* *by* *lunch.*', { col: INK, acc: C.red, size: 96, y: 230 });
  return s;
}

// ---------- 10.15–14 FIX: back under the sink; the reply goes out by itself ----------
const FIXR = [10.35];
function fix(t) {
  let s = bathroom(t, { mood: 'happy' }) + `<rect width="1080" height="1920" fill="${INK}" opacity=".55"/>`;
  s += floorPhone(t, 0, FIXR);
  let inner = `<rect x="212" y="500" width="656" height="96" fill="${C.red}"/>` + W.T('Your Plumbing · auto reply', 244, 560, 32, '#fff', { a: 'start' });
  const R = [[10.55, 'Missed call · 2:14 PM', 'sys'], [10.95, 'Hi! I’m on a job right|now. What’s the problem|and your postcode?', 'out'], [11.65, 'Leaking tap, M14', 'in'], [12.25, 'I can come today at|4 pm. Shall I book it?', 'out'], [12.85, 'Yes please!', 'in']];
  let y = 630;
  R.forEach(([a, txt, side]) => {
    if (t < a) return; const k = eb(seg(t, a, a + .25));
    if (side === 'sys') { inner += W.pop(540, y + 24, k, W.T(txt, 540, y + 34, 26, '#8a847f', { mono: 1, w: 700, ls: 0 })); y += 70; return; }
    const r = Z.chatRow(236, y, 608, txt, side, { size: 34, col: C.green }); inner += W.pop(540, y + r.h / 2, k, r.svg); y += r.h + 20;
  });
  if (t > 13.3) inner += W.pop(540, y + 50, eb(seg(t, 13.3, 13.6)), `<rect x="300" y="${y}" width="480" height="100" rx="24" fill="${C.green}"/>` + W.T('BOOKED ✓ 4 PM', 540, y + 66, 48, '#fff'));
  s += W.phone(190, 440, 700, 1080, inner, { k: eb(seg(t, FIX + .05, FIX + .4)), demo: false });
  if (t > 13.3) s += confetti(540, 1560, 13.3, t, 22);
  s += S.head(t, FIX + .1, 'Now missed calls | get a reply. | *By* *themselves.*', { col: '#fff', acc: C.peach, size: 76, y: 130 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, '#cfe8e2', 0.4) + S.wipe(t, TURN, '#12363c', 0.4) + S.wipe(t, COST, C.paper, 0.4) + S.wipe(t, FIX, C.red, 0.45);
    s += V.endCard(t, END, 'dark', 'Comment REPLY', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
