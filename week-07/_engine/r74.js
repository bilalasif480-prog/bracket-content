// WEEK-07 #4 · Mon 28 Dec · Personal trainer · new-year enquiries at night go unanswered (sheet rows 75, 79) · Comment REPLY
// WINNER REMAKE (format of the 5 Dec "Eleven p.m. Three new customers. All three missed." reel), new business type and layout.
// Owner feels: asleep after a 5 a.m. start; wakes to five eager messages and, one by one, "already joined somewhere else". Gutted.
// Customer feels: decided tonight to start in January; wants an answer now while they're motivated; whoever answers first wins.
// Story on paper: HOOK he sleeps, his phone on the bedside lights up, five enquiries float up the wall, "Missed" 1→5
//  → STORY five people ready to start in January, checking their phones → TURN 7 a.m. he replies; "already joined
//  elsewhere" comes back five times → COST five client cards go grey, gutted with his shaker → FIX at 23:04 an instant
//  reply answers and books a free first session; "Booked while he slept" 1→5. Built fresh 18 Dec 2026 to the motion/sound brief.
const { C, clamp, seg, eo, eb, f } = require('./lib');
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
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', MUTE = '#9a948f', GREY = '#5f5a56', GREEN = C.green, NIGHT = '#2c2a3a';
const owner = { hair: 'short', hairCol: HAIR.black, skin: SKIN[2], top: RED, bottom: INK, blinkPh: .4 };
const PPL = [
  { female: true, hair: 'pony', hairCol: HAIR.blond, skin: SKIN[0], top: PEACH, bottom: INK },
  { hair: 'buzz', hairCol: HAIR.black, skin: SKIN[4], top: GREY, bottom: INK },
  { female: true, hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[1], top: PALE, bottom: INK },
  { hair: 'spiky', hairCol: HAIR.brown, skin: SKIN[3], top: INK, bottom: GREY },
  { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[4], top: RED, bottom: INK },
];
const Q = ['Can I start in January?', 'Do you do 6am sessions?', 'Total beginner. Is that OK?', 'Space for two of us?', 'Could we start Monday?'];
const rise = (k, inner, d = 120) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;
const msgCard = (x, y, w, txt, time) => `<rect x="${x}" y="${y}" width="${w}" height="104" rx="26" fill="#fff" stroke="${INK}" stroke-width="5"/>` + W.T('New message · ' + time, x + 26, y + 36, 22, GREY, { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T(txt, x + 26, y + 82, 36, INK, { a: 'start', ls: -.5 });

// ---------- 0–3.3 HOOK: 11 p.m., he sleeps; five enquiries light up his phone and float up the wall; missed 1→5 ----------
const MSG = [0.3, 0.85, 1.4, 1.95, 2.5];
function hook(t) {
  const [n, last] = Z.count(t, MSG);
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  sc += `<rect x="760" y="520" width="260" height="300" rx="10" fill="${NIGHT}" stroke="#3a3735" stroke-width="10"/><circle cx="930" cy="610" r="40" fill="${PALE}"/><circle cx="912" cy="596" r="40" fill="${NIGHT}"/>`;
  // the five messages float up from the phone and stick on the wall, staggered left/right
  MSG.forEach((a, i) => {
    const k = seg(t, a, a + .45); if (k <= 0) return;
    const tx = 40 + (i % 2) * 200, ty = 500 + i * 116;
    const x = 690 + (tx - 690) * eo(k), y = 1180 + (ty - 1180) * eo(k);
    const sc2 = .4 + .6 * eo(k);
    sc += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(sc2)}) rotate(${f(i % 2 ? 1.5 : -1.5)})" opacity="${f(clamp(k * 3))}">` + msgCard(0, 0, 600, Q[i], '23:0' + (i + 1)) + `</g>`;
  });
  // bed: headboard, pillow, his head, red duvet
  sc += `<rect x="30" y="1150" width="70" height="420" rx="20" fill="${GREY}"/><rect x="60" y="1290" width="510" height="260" rx="40" fill="${PAPER}"/>`;
  sc += `<ellipse cx="250" cy="1300" rx="170" ry="70" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  sc += Ch.head(250, 1250, t, { ...owner, mood: 'sleep', s: 1.15, rot: -12 });
  sc += `<path d="M300 1320 Q450 1270 560 1300 L575 1560 H120 Q140 1400 300 1320 Z" fill="${RED}" stroke="${INK}" stroke-width="6"/>`;
  sc += Ch.zzz(400, 1220, t, PALE, .7);
  // bedside table: phone lights up with each message; clock 23:0x
  sc += `<rect x="590" y="1160" width="220" height="390" rx="12" fill="${GREY}" stroke="${INK}" stroke-width="5"/><path d="M590 1290 H810 M590 1420 H810" stroke="${INK}" stroke-width="5"/><circle cx="700" cy="1225" r="10" fill="${MUTE}"/><circle cx="700" cy="1355" r="10" fill="${MUTE}"/>`;
  const glow = last == null ? 0 : Math.exp(-(t - last) * 3);
  sc += `<circle cx="700" cy="1130" r="${f(60 + glow * 50)}" fill="${PALE}" opacity="${f(.5 * glow)}"/>`;
  sc += `<g transform="translate(700 1130) rotate(${f(last == null ? 0 : D.settle(t, last, 6, 6, 8))})"><rect x="-40" y="-26" width="80" height="44" rx="10" fill="${INK}" stroke="${glow > .1 ? PALE : GREY}" stroke-width="4"/></g>`;
  sc += `<rect x="830" y="1080" width="170" height="70" rx="12" fill="#111"/>` + W.T('23:0' + Math.max(1, n), 915, 1130, 40, RED, { mono: 1, w: 700, ls: 0 });
  // kettlebell on the floor: he's a trainer
  sc += `<path d="M880 1560 q0 -70 50 -70 q50 0 50 70" stroke="${INK}" stroke-width="16" fill="none"/><circle cx="930" cy="1600" r="70" fill="${INK}" stroke="${GREY}" stroke-width="5"/>`;
  sc += D.light(500, 1200, 600, .2);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.05, 500, 1200);
  s += Z.chip(540, 1450, 'Missed tonight', n, last, t, { w: 560, h: 130, bg: RED, ls: 46, ns: 104 });
  s += S.head(t, -2, '11 p.m. | Five new clients. | *All* *missed.*', { col: '#fff', acc: PEACH, size: 84, y: 130 });
  return s;
}

// ---------- 3.3–6.1 STORY: five people, ready to start in January, waiting on their phones ----------
function story(t) {
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  // a big January page behind them
  sc += `<rect x="190" y="500" width="700" height="450" rx="20" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="190" y="500" width="700" height="110" rx="20" fill="${INK}"/>` + W.T('JANUARY', 540, 576, 60, '#fff', { ls: 6 });
  for (let i = 0; i < 28; i++) { const cx = 240 + (i % 7) * 100, cy = 670 + Math.floor(i / 7) * 74; sc += W.T(String(i + 1), cx, cy, 34, i === 0 ? RED : MUTE, { ls: 0 }); }
  sc += `<circle cx="240" cy="658" r="34" fill="none" stroke="${RED}" stroke-width="6"/>`;
  // five people in their gym kit, phone in hand, checking for a reply
  PPL.forEach((p, i) => {
    const a = D.stagger(STORY + .1, i, .1), k = seg(t, a, a + .4);
    const chk = Math.sin(t * 2.5 + i) > .6;
    sc += rise(k, Ch.person(120 + i * 210, 1540, t + i, { ...p, pose: chk ? 'phone' : 'phoneIdle', mood: i % 2 ? 'grumpy' : 'tired', s: .95, ph: i, acc: { phone: '#fff' } }), 160);
    if (t > a + .6) sc += `<g opacity="${f(seg(t, a + .6, a + .8))}"><rect x="${70 + i * 210}" y="970" width="100" height="56" rx="18" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T('…?', 120 + i * 210, 1010, 34, RED, { ls: 0 }) + `</g>`;
  });
  sc += D.light(540, 1250, 620, .18);
  let s = D.cam(sc, t, STORY, TURN, 1.05, 1.0, 540, 1250);
  s += S.head(t, STORY + .05, 'They wanted to start | in *January.* Tonight.', { col: INK, acc: '#fff', size: 78, y: 170 });
  return s;
}

// ---------- 6.1–8.2 TURN: 7 a.m. he wakes and replies; "already joined elsewhere" comes back five times ----------
const BACK = [6.75, 7.0, 7.25, 7.5, 7.75];
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  sc += `<rect x="760" y="1480" width="320" height="440" fill="${PEACH}"/>`;
  // him sitting up in bed, phone in hand, shocked
  sc += Ch.person(860, 1720, t, { ...owner, pose: 'phoneIdle', dir: -1, mood: t > 7.0 ? 'shock' : 'tired', s: 1.15, acc: { phone: PALE } });
  let inner = `<rect x="122" y="500" width="616" height="90" fill="${INK}"/>` + W.T('7:02 a.m.', 146, 558, 34, '#fff', { a: 'start' });
  const my = Z.chatRow(146, 620, 560, 'Hi! Sorry, just seen this.', 'out', { size: 30, col: GREY });
  inner += rise(seg(t, TURN + .15, TURN + .45), my.svg, 40);
  BACK.forEach((a, i) => { const y = 620 + my.h + 20 + i * 104; inner += rise(seg(t, a, a + .2), Z.chatRow(146, y, 560, 'Thanks, already joined|somewhere else!', 'in', { size: 28 }).svg, 40); });
  sc += `<g transform="translate(0 ${f(260 * (1 - eo(seg(t, TURN, TURN + .4))))})">` + W.phone(100, 420, 660, 1160, inner, { demo: false }) + `</g>`;
  const [n, last] = Z.count(t, BACK);
  sc += D.light(420, 1000, 620, .14);
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.04, 540, 1000);
  s += S.head(t, TURN + .05, 'By morning, all five | *joined* *elsewhere.*', { col: INK, acc: RED, size: 80, y: 170 });
  return s;
}

// ---------- 8.2–10.15 COST: five client cards go grey around him; gutted, shaker in hand ----------
const GONE = [8.4, 8.6, 8.8, 9.0, 9.2];
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${RED}"/><circle cx="540" cy="1100" r="500" fill="#ff5a3c" opacity=".55"/>`;
  const [n, last] = Z.count(t, GONE);
  const POS = [[150, 640], [700, 640], [70, 960], [780, 960], [430, 520]];
  PPL.forEach((p, i) => {
    const [x, y] = POS[i], g = t > GONE[i], k = seg(t, GONE[i], GONE[i] + .25);
    sc += `<g transform="translate(${x} ${y + (g ? 30 * eo(k) : 0)}) rotate(${g ? (i % 2 ? 6 : -6) * eo(k) : 0})" opacity="${f(g ? 1 - .45 * eo(k) : 1)}"><rect x="0" y="0" width="230" height="250" rx="22" fill="${g ? '#d9d4cf' : '#fff'}" stroke="${INK}" stroke-width="5"/>` + Ch.head(115, 100, t + i, { ...p, mood: 'smile', s: .55 }) + W.T('New client', 115, 214, 28, INK, { ls: 0 }) + `</g>`;
    if (g) sc += Z.stamp(x + 115, y + 140, 'GONE', k, { size: 40, rot: i % 2 ? 10 : -10 });
  });
  // him in the middle, gutted, protein shaker in hand
  sc += Ch.person(540, 1560, t, { ...owner, pose: 'idle', mood: 'sad', s: 1.1, headTilt: last == null ? 0 : D.settle(t, last, 6, 2, 4) });
  sc += `<rect x="600" y="1270" width="60" height="110" rx="14" fill="${PALE}" stroke="${INK}" stroke-width="5"/><rect x="596" y="1258" width="68" height="24" rx="8" fill="${INK}"/>`;
  sc += D.light(540, 1200, 560, .2);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.05, 540, 1150);
  s += S.head(t, COST + .05, 'Five clients. | Gone by *breakfast.*', { col: '#fff', acc: INK, size: 96, y: 190 });
  return s;
}

// ---------- 10.15–14 FIX: 23:04, an instant reply answers and books a free first session; booked while he slept 1→5 ----------
const BOOKED = [11.75, 12.1, 12.45, 12.8, 13.15];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/><circle cx="540" cy="1000" r="520" fill="${PALE}" opacity=".7"/>`;
  let inner = `<rect x="212" y="500" width="616" height="90" fill="${INK}"/>` + W.T('23:04', 236, 558, 34, '#fff', { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T('instant reply', 804, 558, 26, PEACH, { a: 'end', mono: 1, w: 700, ls: 0 });
  const q = Z.chatRow(236, 620, 560, 'Can I start in January?', 'in', { size: 32 });
  inner += rise(seg(t, FIX + .25, FIX + .5), q.svg, 40);
  const y2 = 620 + q.h + 14;
  const a = Z.chatRow(236, y2, 560, "Yes! I've got space.|Free first session:|Mon 6pm or Wed 7am?", 'out', { size: 32, col: GREEN });
  if (t > FIX + .6) inner += rise(seg(t, FIX + .6, FIX + .9), a.svg, 50);
  const y3 = y2 + a.h + 14;
  if (t > 11.15) inner += rise(seg(t, 11.15, 11.4), Z.chatRow(236, y3, 560, 'Mon 6pm!', 'in', { size: 34 }).svg, 40);
  if (t > 11.5) inner += rise(seg(t, 11.5, 11.75), `<rect x="236" y="${y3 + 90}" width="560" height="84" rx="22" fill="${GREEN}"/>` + W.T('Booked ✓ See you Monday', 516, y3 + 144, 34, '#fff', { ls: 0 }), 40);
  const [n, last] = Z.count(t, BOOKED);
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<rect x="236" y="1080" width="560" height="170" rx="24" fill="#e3f5ec"/>` + W.T('Booked while he slept', 516, 1134, 32, GREEN, { ls: 0 });
  inner += `<g transform="translate(516 1216) scale(${f(bump)})">` + W.T(String(n), 0, 0, 76, GREEN, { ls: -2 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .5)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(190, 420, 700, 900, inner, { demo: false }) + `</g>`;
  // he sleeps on, then the happy face once it's all booked
  if (t > 12.7) sc += rise(seg(t, 12.7, 13.1), `<circle cx="890" cy="1600" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(890, 1610, t, { ...owner, mood: 'happy', s: .9 }), 120);
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += S.head(t, FIX + .1, 'An instant reply. | Booked. *Even* *at* *11* *p.m.*', { col: INK, acc: RED, size: 70, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PEACH, 0.4) + S.wipe(t, TURN, PALE, 0.4) + S.wipe(t, COST, RED, 0.4) + S.wipe(t, FIX, PAPER, 0.45);
    s += V.endCard(t, END, 'dark', 'Comment REPLY', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
