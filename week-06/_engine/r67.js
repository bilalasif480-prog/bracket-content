// WEEK-06 #7 · Mon 21 Dec · Painter & decorator · old website that looks closed (sheet row 63) · Comment SITE
// Owner feels: hard-working, puzzled why the phone's quiet, worried about January. Customer feels: unsure he's still trading.
// Beats: he paints, website visits tick 1→20, calls stay 0 → January diary empty → his site: "Summer offer 2019", the number
// doesn't work → they called the next decorator → a fresh site shows he's open for work; calls and quote visits come in.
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
const PAINT = '#4f8fbf', OLIVE = '#6b7a3a', SAGE = '#cfd9c2';
const dec = { hair: 'buzz', hairCol: HAIR.brown, skin: SKIN[2], top: '#fff', bottom: '#e9e4dc', acc: { cap: '#6b7a3a' }, blinkPh: .5 };

function ladder(x, y0, y1) { let s = `<path d="M${x - 70} ${y1} L${x - 40} ${y0} M${x + 70} ${y1} L${x + 40} ${y0}" stroke="#9aa3ad" stroke-width="16" stroke-linecap="round"/>`; for (let y = y0 + 40; y < y1; y += 80) { const k = (y - y0) / (y1 - y0); s += `<path d="M${f(x - 40 - 30 * k)} ${y} H${f(x + 40 + 30 * k)}" stroke="#9aa3ad" stroke-width="12"/>`; } return s; }
// a wall being painted: fresh colour grows with t
function wall(t, k) {
  let s = `<rect width="1080" height="1920" fill="#efe7da"/>`;
  s += `<rect x="0" y="480" width="${f(1080 * k)}" height="980" fill="${PAINT}"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M${f(1080 * k - 10)} ${560 + i * 220} v140" stroke="#5c9ccb" stroke-width="30" stroke-linecap="round"/>`;
  s += `<rect y="1460" width="1080" height="460" fill="#d8d0c4"/><rect y="1460" width="1080" height="20" fill="#c4baae"/>`;
  s += `<path d="M0 1500 Q300 1470 600 1520 T1080 1500 V1600 H0 Z" fill="#fff" opacity=".7"/>`; // dust sheet
  return s;
}

// ---------- 0–3.3 HOOK ----------
const VIS = Array.from({ length: 20 }, (_, i) => -0.2 + i * 0.155);
function hook(t) {
  const k = .35 + .35 * seg(t, 0, STORY);
  let s = wall(t, k);
  s += ladder(760, 820, 1480);
  const rollY = 900 + Math.sin(t * 6) * 120;
  s += Ch.person(760, 1180, t, { ...dec, pose: 'reach', mood: 'happy', s: 1.0 });
  s += `<path d="M${f(1080 * k - 30)} ${f(rollY)} L870 1010" stroke="${INK}" stroke-width="10"/><rect x="${f(1080 * k - 60)}" y="${f(rollY - 90)}" width="60" height="180" rx="20" fill="${PAINT}" stroke="${INK}" stroke-width="6"/>`;
  // his phone on a paint tin, silent
  s += `<rect x="140" y="1380" width="200" height="110" rx="10" fill="#c9c3bd" stroke="${INK}" stroke-width="6"/><ellipse cx="240" cy="1380" rx="100" ry="20" fill="#9aa3ad" stroke="${INK}" stroke-width="6"/><rect x="180" y="1340" width="120" height="44" rx="10" fill="${INK}"/><rect x="188" y="1346" width="104" height="32" rx="6" fill="#5a6470"/>`;
  const [n, last] = Z.count(t, VIS);
  s += Z.chip(290, 620, 'SITE VISITS', n, last, t, { w: 460, h: 120, bg: OLIVE });
  s += Z.chip(290, 780, 'CALLS', 0, null, t, { w: 460, h: 120, bg: C.red });
  s += S.head(t, -2, '*Twenty* *people* looked at | his website today. | *Nobody* called.', { col: INK, acc: C.red, size: 76, y: 150 });
  return s;
}

// ---------- 3.3–6.1 STORY: January's diary is empty ----------
function story(t) {
  let s = `<rect width="1080" height="1920" fill="${SAGE}"/>`;
  s += W.counter(60, 1300, 960, 220, '#a8704f', '#8f5c3b');
  // the diary, pages flipping, all empty
  const pg = Math.floor(seg(t, STORY + .2, TURN) * 4);
  s += `<rect x="190" y="660" width="700" height="640" rx="20" fill="#fff" stroke="${INK}" stroke-width="8"/><rect x="190" y="660" width="700" height="110" rx="20" fill="${OLIVE}"/>` + W.T(`JANUARY · week ${pg + 1}`, 540, 735, 48, '#fff', { ls: 1 });
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d, i) => s += W.T(d, 230, 840 + i * 92, 40, INK, { a: 'start', mono: 1, w: 700, ls: 0 }) + `<path d="M360 ${850 + i * 92} H850" stroke="#d9d4cf" stroke-width="4"/>`);
  const flip = ((t - STORY - .2) % .7) / .7;
  if (t > STORY + .2 && t < TURN - .2) s += `<path d="M890 670 Q${f(890 - 700 * flip)} ${f(700 - 80 * Math.sin(flip * Math.PI))} ${f(890 - 700 * flip)} 1290" stroke="${INK}" stroke-width="5" fill="#f6f3ee" opacity="${f(1 - flip)}"/>`;
  s += `<circle cx="880" cy="1480" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(880, 1490, t, { ...dec, mood: 'sad', sweat: true, s: .95 });
  s += S.head(t, STORY + .05, 'January’s diary: | *empty.*', { col: INK, acc: C.red, size: 96, y: 240 });
  return s;
}

// ---------- 6.1–8.2 TURN: what they saw — an old site and a dead number ----------
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="#3d3a33"/>`;
  const lt = t - TURN, X0 = 180, Y0 = 520, PW = 720, PH = 980;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="#f2efe6"/>`;
  inner += `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="110" fill="#8a7f6a"/>` + W.T('Your Decorating', X0 + 50, Y0 + 136, 44, '#f2efe6', { a: 'start', it: 1, w: 800, ls: 0 });
  inner += `<rect x="${X0 + 60}" y="${Y0 + 210}" width="${PW - 120}" height="90" fill="#ffe066" transform="rotate(-2 540 ${Y0 + 255})"/>` + W.T('SUMMER OFFER 2019!', X0 + PW / 2, Y0 + 272, 46, C.red, { rot: -2 });
  inner += `<rect x="${X0 + 60}" y="${Y0 + 340}" width="${PW - 120}" height="240" fill="#e0dbd0" stroke="#b9b2a4" stroke-width="4"/><path d="M${X0 + 300} ${Y0 + 420} l60 60 l60 -60 M${X0 + 300} ${Y0 + 480} l120 0" stroke="#b9b2a4" stroke-width="6" fill="none"/>` + W.T('image not found', X0 + PW / 2, Y0 + 550, 28, '#8a847f', { mono: 1, w: 700, ls: 0 });
  const tapped = lt > .9;
  inner += `<rect x="${X0 + 120}" y="${Y0 + 620}" width="${PW - 240}" height="100" rx="50" fill="${tapped ? C.red : '#8a7f6a'}"/>` + W.T(tapped ? 'Number not in use' : 'Call us', X0 + PW / 2, Y0 + 685, 40, '#fff', { ls: 0 });
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, TURN, TURN + .3)), demo: false });
  if (lt > .5 && lt < 1.3) { const k = eo(seg(lt, .5, .8)); s += `<g transform="translate(640 ${f(1850 - 560 * k)}) rotate(-12)"><path d="M-50 0 Q-55 -140 0 -160 Q55 -140 50 0 L55 240 H-55 Z" fill="${SKIN[0]}" stroke="${INK}" stroke-width="6"/></g>`; }
  if (lt > 1.2) s += Ch.bubble(780, 1500 - 60, 'Still trading?', seg(lt, 1.2, 1.4), { size: 44, tailUp: true, tail: -60 });
  s += S.head(t, TURN + .05, 'His site looked *closed.* | The number didn’t work.', { col: '#fff', acc: C.peach, size: 72, y: 250 });
  return s;
}

// ---------- 8.2–10.15 COST: they called the next decorator ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="#f3d9b1"/>`;
  const lt = t - COST, ok = lt > .8;
  let inner = `<rect x="262" y="600" width="556" height="820" fill="${ok ? '#1f6b47' : '#26303b'}"/>` + W.T(ok ? 'Connected' : 'Calling…', 540, 720, 40, '#cfe7da', { ls: 0 }) + W.T('Another decorator', 540, 800, 46, '#fff');
  inner += `<circle cx="540" cy="980" r="110" fill="#fff" opacity=".15"/>` + Ch.head(540, 990, t, { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], mood: 'happy', s: .8 });
  if (lt > 1.2) inner += W.pop(540, 1250, eb(seg(lt, 1.2, 1.45)), `<rect x="300" y="1190" width="480" height="120" rx="24" fill="#fff"/>` + W.T('Quote visit booked ✓', 540, 1240, 34, C.green, { ls: 0 }) + W.T('Mon 4 Jan · 9 am', 540, 1286, 30, INK, { mono: 1, w: 700, ls: 0 }));
  s += W.phone(240, 520, 600, 960, inner, { k: eb(seg(t, COST, COST + .3)), demo: false, screen: '#26303b' });
  s += S.head(t, COST + .05, 'So they called | *the* *next* *decorator.*', { col: INK, acc: C.red, size: 84, y: 220 });
  return s;
}

// ---------- 10.15–14 FIX: a fresh site that shows he's open for work ----------
const CALLS = [11.6, 12.2, 12.8];
function fix(t) {
  let s = wall(t, 1) + `<rect width="1080" height="1920" fill="${INK}" opacity=".62"/>`;
  const X0 = 200, Y0 = 470, PW = 680, PH = 930;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="#fff"/>`;
  inner += `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="130" fill="${OLIVE}"/>` + W.T('YOUR DECORATING', X0 + PW / 2, Y0 + 145, 44, '#fff', { ls: 2 });
  inner += `<rect x="${X0 + 50}" y="${Y0 + 220}" width="${PW - 100}" height="70" rx="35" fill="#e8f5ea"/>` + W.T('Booking January now', X0 + PW / 2, Y0 + 266, 34, '#1f6b47', { ls: 0 });
  // recent work slides in
  const cols = ['#4f8fbf', '#d98c5f', '#7fae8e', '#c9a3ad'];
  cols.forEach((c, i) => { const a = FIX + .4 + i * .15, k = eo(seg(t, a, a + .3)), x = X0 + 50 + (i % 2) * 300, y = Y0 + 320 + Math.floor(i / 2) * 190; s; inner += `<g opacity="${f(k)}" transform="translate(${f((1 - k) * 80)} 0)"><rect x="${x}" y="${y}" width="280" height="170" rx="16" fill="${c}"/><rect x="${x + 20}" y="${y + 100}" width="100" height="70" fill="#fff" opacity=".5"/></g>`; });
  inner += W.T('Recent work · December', X0 + PW / 2, Y0 + 720, 28, '#5f5a56', { ls: 0 });
  inner += `<rect x="${X0 + 50}" y="${Y0 + 760}" width="${PW - 100}" height="120" rx="60" fill="${C.green}"/>` + W.T('Call now · Get a quote', X0 + PW / 2, Y0 + 835, 42, '#fff', { ls: 0 });
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, FIX + .05, FIX + .35)), demo: false });
  const [n, last] = Z.count(t, CALLS);
  if (n > 0) s += Z.chip(540, 1470, 'CALLS COMING IN', n, last, t, { bg: C.green, w: 560, h: 110, ns: 80 });
  s += S.head(t, FIX + .1, 'Now his site shows | he’s *open* *for* *work.*', { col: '#fff', acc: C.gold, size: 80, y: 180 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, SAGE, 0.4) + S.wipe(t, TURN, '#3d3a33', 0.4) + S.wipe(t, COST, '#f3d9b1', 0.4) + S.wipe(t, FIX, OLIVE, 0.45);
    s += V.endCard(t, END, 'red', 'Comment SITE', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
