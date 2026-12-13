// EXTRA · Sun 13 Dec 2026 · AI AGENTS (Instagram DM assistant) · problem: booking DMs left unanswered (research row 58)
// Format: hair salon, phone on the trolley filling with booking DMs while her hands are full of colour → 9 pm she
// replies, they've booked elsewhere → eight bookings gone → the AI assistant answers in seconds and books → Comment DEMO.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.6, END = 13.85;
const STORY = 3.3, TURN = 6.1, CONS = 8.1, PAY = 10.1;
const G = 1500;
const WALL = '#dff3ee', MINT = '#2a9d8f', IG = '#3797f0';

const stylist = { female: true, hair: 'long', hairCol: HAIR.brown || '#5a3825', skin: SKIN[2], top: MINT, bottom: '#2f3a4a', acc: { earrings: 1 }, blinkPh: .4 };
const client = { female: true, hair: 'bun', hairCol: HAIR.blond, skin: SKIN[0], top: '#f2efe9', bottom: '#3d3a38', blinkPh: 1.3 };

function salon(t) {
  let s = W.room(t, { wall: WALL, floor: '#cfe7e1', pattern: 'dots', pcol: 'rgba(42,157,143,.16)', fy: G - 40 });
  // mirror + chair
  s += `<rect x="560" y="560" width="300" height="420" rx="150" fill="#f7fbfa" stroke="${INK}" stroke-width="7"/>`;
  s += `<rect x="600" y="1180" width="220" height="44" rx="18" fill="${INK}"/><rect x="600" y="1000" width="44" height="220" rx="18" fill="${INK}"/><rect x="700" y="1224" width="24" height="${G - 1264}" fill="#9aa3ad"/>`;
  // trolley with the phone on it (right)
  s += `<rect x="900" y="1150" width="150" height="20" rx="8" fill="#9aa3ad"/><rect x="915" y="1170" width="10" height="${G - 1210}" fill="#9aa3ad"/><rect x="1025" y="1170" width="10" height="${G - 1210}" fill="#9aa3ad"/>`;
  return s;
}

// counted loss box, grows on each hit
function counter(t, hits, label, x, y, col = C.red) {
  const n = hits.filter(h => t >= h).length; if (!n) return '';
  const last = hits[n - 1], b = n === 1 ? eb(seg(t, last, last + .22)) : 1 + .12 * Math.sin(Math.PI * clamp((t - last) / .22));
  return W.pop(x, y, b, `<rect x="${x - 250}" y="${y - 100}" width="500" height="200" rx="32" fill="${INK}"/>` + W.T(label, x, y - 42, 38, '#fff', { ls: -.5 }) + W.T(String(n), x, y + 75, 116, col, { ls: 0 }));
}

// a DM notification card (lock-screen style)
function note(x, y, k, who, text, col = '#fff') {
  return W.pop(x + 290, y + 50, k, `<rect x="${x}" y="${y}" width="580" height="100" rx="24" fill="${col}" stroke="${INK}" stroke-width="4"/><circle cx="${x + 46}" cy="${y + 50}" r="26" fill="${IG}"/>` +
    W.T(who, x + 86, y + 40, 26, INK, { a: 'start', ls: 0 }) + W.T(text, x + 86, y + 80, 30, '#4a4542', { a: 'start', w: 800, ls: -.3 }));
}

// ---------- 0–3.3 HOOK: eleven booking messages, she answered three ----------
function hook(t) {
  let s = salon(t);
  s += Ch.person(720, G + 30, t, { ...client, pose: 'sit', mood: 'happy', s: .9, dir: -1 });
  s += Ch.person(420, G + 30, t, { ...stylist, pose: 'reach', mood: t > 1.6 ? 'tired' : 'happy', s: .95 });
  // phone on the trolley buzzing
  const bz = Math.sin(t * 60) * 3;
  s += `<rect x="${f(948 + bz)}" y="1092" width="56" height="60" rx="8" fill="${INK}"/><rect x="${f(954 + bz)}" y="1098" width="44" height="46" rx="5" fill="${(t * 4) % 1 < .5 ? '#8fd0ff' : '#5a6470'}"/>`;
  const hits = [0.15, .45, .7, .95, 1.2, 1.45, 1.7, 1.95, 2.2, 2.45, 2.7];
  s += counter(t, hits, 'Messaged to book', 540, 1640);
  const ans = [0.6, 1.5, 2.4].filter(h => t >= h).length;
  if (t > .6) s += W.T(`Answered: ${ans}`, 540, 1810, 46, MINT, { mono: 1, w: 700, ls: 0 });
  s += S.head(t, -2, 'Eleven people messaged | to book today. | *She* *answered* *three.*', { col: INK, acc: C.red, size: 78, y: 110 });
  return s;
}

// ---------- 3.3–6.1 FEELING: hands full of colour, the phone keeps lighting up ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="${WALL}"/>`;
  let inner = `<rect x="292" y="474" width="656" height="1000" fill="#1d2433"/>` + W.T('12:14', 620, 620, 110, '#fff', { ls: -2 }) + W.T('Saturday', 620, 680, 32, '#c9d1e3', { w: 800, ls: 0 });
  const ns = [['New message', 'Free Saturday for a colour?'], ['New message', 'Can I book Friday at 4?'], ['New message', 'Do you have anything today?'], ['New message', 'Hiya, are you taking bookings?']];
  ns.forEach(([w, x], i) => { const a = STORY + .2 + i * .45; if (t > a) inner += note(330, 740 + i * 125, eb(seg(t, a, a + .25)), w, x); });
  s += W.phone(270, 410, 700, 1100, inner, { k: eb(seg(lt, 0, .3)), demo: false });
  s += `<circle cx="170" cy="1610" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(170, 1620, t, { ...stylist, mood: lt > 1.2 ? 'sad' : 'tired', s: .95 });
  if (lt > 1.4) s += Ch.bubble(600, 1640, 'Mid-colour… I’ll reply later', seg(lt, 1.4, 1.6), { tail: -60, size: 40 });
  s += S.head(t, STORY + .05, 'Hands full of colour. | *She* *can’t* *reply.*', { col: INK, acc: C.red, size: 86, y: 150 });
  return s;
}

// ---------- 6.1–8.1 TURN: 9 pm she replies; they've booked somewhere else (shown happening) ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="#232a44"/>`;
  s += W.windowNight(720, 360, 260, 220, t, { sky: '#0f1630', moon: true });
  let inner = `<rect x="292" y="474" width="656" height="1000" fill="#fff"/><rect x="292" y="474" width="656" height="100" fill="${INK}"/>` + W.T('Messages', 330, 540, 36, '#fff', { a: 'start' }) + W.T('9:02 PM', 900, 540, 28, '#c9c4bf', { a: 'end', mono: 1, w: 700, ls: 0 });
  inner += W.msgs(t, 312, 620, 616, [
    { at: TURN + .1, text: 'Free Saturday for a colour?', out: false },
    { at: TURN + .45, text: 'Yes! Saturday 2pm?', out: true },
    { at: TURN + .95, text: 'Sorry, booked elsewhere', out: false },
    { at: TURN + 1.25, text: 'Sorry, found someone else', out: false },
    { at: TURN + 1.5, text: 'Already booked, thanks', out: false },
  ], { size: 36, gap: 116, outCol: IG });
  s += W.phone(270, 430, 700, 1100, inner, { demo: false });
  s += `<circle cx="170" cy="1640" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(170, 1650, t, { ...stylist, mood: lt > 1 ? 'shock' : 'tired', s: .95 });
  s += S.head(t, TURN + .05, 'At 9 pm she replies. | *Too* *late.*', { col: '#fff', acc: C.peach, size: 84, y: 140 });
  return s;
}

// ---------- 8.1–10.1 CONSEQUENCE: eight bookings gone in one day ----------
function cons(t) {
  const lt = t - CONS;
  let s = W.room(t, { wall: WALL, floor: '#cfe7e1', pattern: 'dots', pcol: 'rgba(42,157,143,.16)', fy: G - 40 });
  s += Ch.person(300, G + 30, t, { ...stylist, pose: 'facepalm', mood: 'sad', s: .95 });
  // appointment cards flying out of the diary
  s += `<rect x="560" y="900" width="380" height="300" rx="20" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M750 900 V1200" stroke="${INK}" stroke-width="5"/>` + W.T('BOOKINGS', 750, 960, 30, '#8a847f', { mono: 1, w: 700, ls: 2 });
  for (let i = 0; i < 8; i++) {
    const a = .1 + i * .18; if (lt < a) continue;
    const p = clamp((lt - a) / 1.1), x = 750 + (i % 2 ? 1 : -1) * (60 + i * 30) * p, y = 1050 - 700 * p + 400 * p * p;
    s += `<g opacity="${f(1 - p * .7)}" transform="rotate(${f((i % 2 ? 1 : -1) * 40 * p)} ${f(x)} ${f(y)})"><rect x="${f(x - 70)}" y="${f(y - 34)}" width="140" height="68" rx="12" fill="${C.peach}" stroke="${INK}" stroke-width="4"/></g>`;
  }
  s += counter(t, [8.25, 8.4, 8.55, 8.7, 8.85, 9.0, 9.15, 9.3], 'Booked elsewhere', 540, 1680);
  s += S.head(t, CONS + .05, 'Eight bookings, | *gone* *in* *one* *day.*', { col: INK, acc: C.red, size: 96, y: 150 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF: the AI assistant answers in seconds and books her in ----------
function payoff(t) {
  let s = salon(t) + `<rect width="1080" height="1920" fill="${INK}" opacity=".82"/>`;
  let inner = `<rect x="292" y="474" width="656" height="1000" fill="#f6f3ef"/><rect x="292" y="474" width="656" height="100" fill="${MINT}"/>` + W.T('Your Salon', 330, 536, 34, '#fff', { a: 'start' }) + W.T('12:14 PM', 900, 540, 28, '#e3f4f1', { a: 'end', mono: 1, w: 700, ls: 0 });
  inner += W.msgs(t, 312, 620, 616, [
    { at: PAY + .15, text: 'Free Saturday for a colour?', out: false },
    { at: PAY + .55, text: 'Yes! 10:30 or 2:15?', out: true },
    { at: PAY + 1.3, text: '2:15 please', out: false },
    { at: PAY + 1.7, text: 'Booked! Saturday 2:15', out: true },
  ], { size: 38, gap: 150, outCol: IG });
  [PAY + .55, PAY + 1.7].forEach((a, i) => { if (t > a + .2) inner += W.T('AI assistant · instant reply', 922, 880 + i * 300, 26, C.red, { a: 'end', mono: 1, w: 700, ls: 0, op: clamp((t - a - .2) / .2) }); });
  if (t > PAY + 2.2) inner += W.pop(620, 1330, eb(seg(t, PAY + 2.2, PAY + 2.5)), `<rect x="352" y="1282" width="536" height="96" rx="48" fill="${C.green}"/>` + W.T('In her diary · Sat 2:15', 620, 1344, 36, '#fff', { ls: 0 }));
  s += W.phone(270, 420, 700, 1100, inner, { k: eb(seg(t, PAY + .02, PAY + .3)), demo: false });
  // she keeps working, smiling (small, bottom)
  s += `<circle cx="170" cy="1650" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(170, 1660, t, { ...stylist, mood: 'happy', s: .95 });
  s += S.head(t, PAY + .08, 'Now AI answers | *and* *books* *them.*', { col: '#fff', acc: C.peach, size: 92, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, WALL, 0.4) + S.wipe(t, TURN, '#232a44', 0.4) + S.wipe(t, CONS, WALL, 0.4) + S.wipe(t, PAY, MINT, 0.45);
    s += V.endCard(t, END, 'peach', 'Comment DEMO', 'Free demo · no sales call', { reveal: 'up' });
    return s;
  },
};
