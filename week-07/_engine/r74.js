// WEEK-07 #4 · Mon 28 Dec · Personal trainer · new-client messages at night go unanswered (sheet rows 75, 79) · Comment REPLY
// WINNER REMAKE (format of the 5 Dec "11 pm" reel), new business type and layout.
// REBUILT 27 Dec 2026 (pm daily review): "Views first" lost-clients hook, 15 s, Past mistakes 26–30: owner BIG from frame 0
// in a full frame (no empty band), stays big through the 3–6 s beat, every hook word readable at phone size.
// Owner feels: asleep after a 5 a.m. start; wakes to five messages and, one by one, "already joined somewhere else". Gutted.
// Customer feels: decided tonight to start; wants an answer now while motivated; whoever answers first wins.
// Story on paper: HOOK close-up, he sleeps, his phone on the pillow lights up, five big messages pile up, "Lost tonight" 1→5
//  → FEELING 7:02 a.m. he sits up, big, shocked: "Already joined somewhere else" comes back five times
//  → TURN (shown happening) 23:01 on a customer's phone: the gym down the road replies in 4 seconds, "Booked ✓"
//  → FIX his phone at 23:04: an instant reply answers and books a free first session; "Booked while he slept" 1→5
//  → "I can fix this for you." + Comment REPLY on a red end card.
const { C, clamp, seg, eo, eb, f } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const D = require('./dmotion');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 13.0;
const STORY = 3.0, TURN = 6.0, FIX = 8.55;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', MUTE = '#9a948f', GREY = '#5f5a56', DARK = '#2e2b29', GREEN = C.green;
const owner = { hair: 'short', hairCol: HAIR.black, skin: SKIN[2], top: RED, bottom: INK, blinkPh: .4 };
const Q = ['Can I start in January?', 'Do you do 6am sessions?', 'Total beginner. Is that OK?', 'Space for two of us?', 'Could we start Monday?'];
const rise = (k, inner, d = 120) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;
// big message card (readable at phone size): sender line + 46 px question + red "Unanswered" once the next one lands
const msgCard = (x, y, w, txt, time, unans) => `<rect x="${x + 10}" y="${y + 12}" width="${w}" height="128" rx="30" fill="#000" opacity=".25"/><rect x="${x}" y="${y}" width="${w}" height="128" rx="30" fill="#fff" stroke="${INK}" stroke-width="5"/>`
  + W.T('New client · ' + time, x + 30, y + 42, 28, GREY, { a: 'start', mono: 1, w: 700, ls: 0 })
  + W.T(txt, x + 30, y + 100, 46, INK, { a: 'start', ls: -.5 })
  + (unans ? `<rect x="${x + w - 230}" y="${y + 16}" width="206" height="40" rx="20" fill="${RED}"/>` + W.T('No reply', x + w - 127, y + 46, 26, '#fff', { ls: 0 }) : '');

// ---------- 0–3.0 HOOK: close-up, he sleeps; his phone lights up; five big messages pile up; lost 1→5 ----------
const MSG = [0.25, 0.75, 1.25, 1.75, 2.25];
function hook(t) {
  const [n, last] = Z.count(t, MSG);
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  // night window + moon behind, top right
  sc += `<rect x="770" y="330" width="250" height="260" rx="10" fill="${DARK}" stroke="#3a3735" stroke-width="10"/><circle cx="930" cy="420" r="42" fill="${PALE}"/><circle cx="912" cy="404" r="42" fill="${DARK}"/>`;
  // headboard + big pillow filling the lower half
  sc += `<rect x="-20" y="1000" width="1120" height="120" rx="30" fill="${GREY}"/>`;
  sc += `<ellipse cx="420" cy="1300" rx="420" ry="190" fill="#fff" stroke="${INK}" stroke-width="7"/>`;
  // his head, BIG, asleep on the pillow (tired brows: he's worn out)
  const breathe = Math.sin(t * 2.2) * 4;
  sc += Ch.head(400, 1230 + breathe, t, { ...owner, mood: 'sleep', s: 2.7, rot: -10 });
  sc += Ch.zzz(620, 1010, t, PALE, 1.1);
  // red duvet over his shoulder, filling the bottom of the screen
  sc += `<path d="M-20 1440 Q300 1360 560 1420 Q820 1470 1100 1430 L1100 1940 H-20 Z" fill="${RED}" stroke="${INK}" stroke-width="7"/>`;
  sc += `<path d="M120 1560 Q420 1500 760 1560 M80 1700 Q400 1640 900 1700" stroke="#c92a10" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  // his phone on the pillow by his head: lights up with every message (wobbles, glow)
  const glow = last == null ? 0 : Math.exp(-(t - last) * 2.5);
  sc += `<circle cx="860" cy="1250" r="${f(110 + glow * 90)}" fill="${PALE}" opacity="${f(.45 * glow)}"/>`;
  sc += `<g transform="translate(860 1250) rotate(${f(-14 + (last == null ? 0 : D.settle(t, last, 7, 6, 7)))})"><rect x="-80" y="-140" width="160" height="280" rx="26" fill="${INK}" stroke="${glow > .15 ? PALE : GREY}" stroke-width="7"/><rect x="-62" y="-112" width="124" height="220" rx="12" fill="${glow > .15 ? '#fff' : '#3a3735'}"/>` + (n ? W.T(String(n), 0, 22, 90, RED, { ls: -2 }) : '') + `</g>`;
  // clock on the bedside: 23:0x
  sc += `<rect x="770" y="1610" width="250" height="110" rx="18" fill="#111" stroke="${GREY}" stroke-width="5"/>` + W.T('23:0' + Math.max(1, n), 895, 1690, 64, RED, { mono: 1, w: 700, ls: 0 });
  sc += D.light(500, 1200, 650, .2);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.05, 450, 1250);
  // the five messages pile up over the dark wall, big enough to read; each one turns "No reply" when the next lands
  MSG.forEach((a, i) => {
    const k = seg(t, a, a + .3); if (k <= 0) return;
    const ty = 330 + i * 140, tx = 40 + (i % 2) * 40;
    const x = 760 + (tx - 760) * eo(k), y = 1150 + (ty - 1150) * eo(k), sc2 = .35 + .65 * eo(k);
    s += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(sc2)}) rotate(${f(i % 2 ? 1.2 : -1.2)})" opacity="${f(clamp(k * 3))}">` + msgCard(0, 0, 700, Q[i], '23:0' + (i + 1), t > (MSG[i + 1] ?? 2.75)) + `</g>`;
  });
  s += Z.chip(540, 1820, 'Clients lost tonight', n, last, t, { w: 760, h: 140, bg: INK, ls: 50, ns: 110 });
  s += S.head(t, -2, 'He lost five clients | *while* *he* *slept.*', { col: '#fff', acc: PEACH, size: 86, y: 120 });
  return s;
}

// ---------- 3.0–6.0 FEELING: 7:02 a.m. he sits up, big and shocked; "already joined somewhere else" comes back five times ----------
const BACK = [3.75, 4.1, 4.45, 4.8, 5.15];
function story(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  // morning light from the right
  sc += `<circle cx="1000" cy="700" r="420" fill="#fff4ec" opacity=".8"/>`;
  sc += `<rect x="-20" y="1500" width="1120" height="440" fill="${RED}" stroke="${INK}" stroke-width="7"/>`;
  // him sitting up in bed, BIG, phone in hand; shock grows as the replies land
  const [n, last] = Z.count(t, BACK);
  const mood = n >= 2 ? 'shock' : 'tired';
  const jolt = last == null ? 0 : D.settle(t, last, 10, 4, 6);
  sc += `<g transform="translate(0 ${f(jolt)})">` + Ch.person(870, 1900, t, { ...owner, pose: 'phoneIdle', dir: -1, mood, s: 2.0, acc: { phone: '#fff' } }) + `</g>`;
  sc += `<path d="M-20 1640 Q500 1560 1100 1640 L1100 1940 H-20 Z" fill="${RED}" stroke="${INK}" stroke-width="7"/>`;
  sc += D.light(820, 1100, 600, .12);
  let s = D.cam(sc, t, STORY, TURN, 1.04, 1.0, 820, 1200);
  // his reply, then five "already joined" bubbles stacked on the left, big
  s += rise(seg(t, STORY + .25, STORY + .5), `<rect x="380" y="400" width="640" height="96" rx="30" fill="${GREY}"/>` + W.T('Hi! Sorry, just seen this.', 410, 464, 40, '#fff', { a: 'start', ls: 0 }) + W.T('7:02 a.m.', 1000, 534, 30, GREY, { a: 'end', mono: 1, w: 700, ls: 0 }), 40);
  BACK.forEach((a, i) => {
    const y = 580 + i * 150;
    s += rise(seg(t, a, a + .2), `<rect x="30" y="${y}" width="540" height="124" rx="30" fill="#fff" stroke="${INK}" stroke-width="5"/>` + W.T('Thanks, already joined', 56, y + 54, 38, INK, { a: 'start', ls: 0 }) + W.T('somewhere else!', 56, y + 104, 38, RED, { a: 'start', ls: 0 }), 50);
  });
  s += Z.chip(540, 1820, 'Clients lost', 5, null, t, { w: 520, h: 130, bg: INK, ls: 50, ns: 100 });
  s += S.head(t, STORY + .05, 'By morning, all five | *joined* *elsewhere.*', { col: INK, acc: RED, size: 82, y: 140 });
  return s;
}

// ---------- 6.0–8.55 TURN: 23:01 on a customer's phone: the gym down the road answers in 4 seconds, one tap, booked ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${DARK}"/><circle cx="540" cy="1060" r="560" fill="${INK}"/>`;
  // a customer on her sofa at night, holding the phone up (small, bottom left)
  sc += Ch.person(190, 1900, t, { female: true, hair: 'pony', hairCol: HAIR.blond, skin: SKIN[0], top: PEACH, bottom: INK, pose: 'phone', mood: t > 7.3 ? 'happy' : 'smile', s: 1.2, acc: { phone: '#fff' } });
  // the phone, big: chat with "Gym down the road"
  let inner = `<rect x="262" y="470" width="556" height="110" fill="${INK}"/>` + W.T('Gym down the road', 292, 540, 38, '#fff', { a: 'start', ls: 0 });
  const q = Z.chatRow(282, 610, 520, 'Can I start|in January?', 'out', { size: 40, col: GREY, time: '23:01' });
  inner += rise(seg(t, TURN + .1, TURN + .35), q.svg, 40);
  const y2 = 610 + q.h + 20;
  // typing dots, then the reply 4 seconds later (shown as a timer)
  if (t > TURN + .45 && t < 6.95) inner += `<rect x="282" y="${y2}" width="150" height="80" rx="30" fill="#ecebea"/>` + [0, 1, 2].map(i => `<circle cx="${322 + i * 35}" cy="${y2 + 40 + Math.sin(t * 14 + i) * 6}" r="11" fill="${MUTE}"/>`).join('');
  const a = Z.chatRow(282, y2, 520, 'Yes! First session free.|Tap a time:', 'in', { size: 38, time: '23:01' });
  if (t > 6.95) inner += rise(seg(t, 6.95, 7.2), a.svg, 40);
  const y3 = y2 + a.h + 20;
  if (t > 7.35) inner += rise(seg(t, 7.35, 7.55), `<rect x="282" y="${y3}" width="250" height="84" rx="24" fill="#ecebea" stroke="${INK}" stroke-width="4"/>` + W.T('Thu 7am', 407, y3 + 56, 36, INK, { ls: 0 }), 30);
  if (t > 7.75) inner += rise(seg(t, 7.75, 7.95), `<rect x="282" y="${y3 + 110}" width="520" height="96" rx="26" fill="${GREEN}"/>` + W.T('Booked ✓', 542, y3 + 174, 46, '#fff', { ls: 0 }), 40);
  const py = 260 * (1 - eo(seg(t, TURN, TURN + .4)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(240, 400, 600, 840, inner, { demo: false }) + `</g>`;
  // tap on "Thu 7am"
  if (t > 7.4 && t < 7.9) sc += `<circle cx="407" cy="${f(y3 + 42 + py)}" r="${f(30 + 40 * seg(t, 7.55, 7.9))}" fill="none" stroke="${PEACH}" stroke-width="8" opacity="${f(1 - seg(t, 7.55, 7.9))}"/>`;
  // stopwatch: replied in 4 seconds
  const sw = Math.min(4, Math.floor(seg(t, TURN + .45, 6.95) * 4 + (t > 6.95 ? 1 : 0)));
  if (t > TURN + .4) sc += W.pop(820, 1330, eb(seg(t, TURN + .4, TURN + .7)), `<circle cx="820" cy="1330" r="130" fill="${PAPER}" stroke="${INK}" stroke-width="7"/>` + W.T(sw + ' s', 820, 1350, 84, t > 6.95 ? GREEN : INK, { ls: -2 }) + W.T('to reply', 820, 1410, 30, GREY, { ls: 0 }));
  sc += D.light(540, 1000, 600, .15);
  let s = D.cam(sc, t, TURN, FIX, 1.0, 1.04, 540, 1000);
  s += S.head(t, TURN + .05, 'The gym down the road | replied in *seconds.*', { col: '#fff', acc: PEACH, size: 80, y: 140 });
  return s;
}

// ---------- 8.55–13.0 FIX: his phone at 23:04, an instant reply books a free first session; booked while he slept 1→5 ----------
const BOOKED = [10.0, 10.4, 10.8, 11.2, 11.6];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/><circle cx="540" cy="960" r="540" fill="${PALE}" opacity=".7"/>`;
  let inner = `<rect x="182" y="380" width="716" height="104" fill="${INK}"/>` + W.T('23:04', 212, 448, 40, '#fff', { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T('instant reply', 870, 448, 32, PEACH, { a: 'end', mono: 1, w: 700, ls: 0 });
  const q = Z.chatRow(206, 510, 668, 'Can I start in January?', 'in', { size: 40 });
  inner += rise(seg(t, FIX + .05, FIX + .3), q.svg, 40);
  const y2 = 510 + q.h + 16;
  const a = Z.chatRow(206, y2, 668, "Yes! I've got space.|Free first session:|Mon 6pm or Wed 7am?", 'out', { size: 40, col: GREEN });
  inner += rise(seg(t, FIX + .35, FIX + .65), a.svg, 50);
  const y3 = y2 + a.h + 16;
  if (t > 9.3) inner += rise(seg(t, 9.3, 9.5), Z.chatRow(206, y3, 668, 'Mon 6pm!', 'in', { size: 42 }).svg, 40);
  if (t > 9.65) inner += rise(seg(t, 9.65, 9.85), `<rect x="206" y="${y3 + 104}" width="668" height="96" rx="26" fill="${GREEN}"/>` + W.T('Booked ✓ See you Monday', 540, y3 + 166, 42, '#fff', { ls: 0 }), 40);
  const [n, last] = Z.count(t, BOOKED);
  const bump = last == null ? 1 : 1 + .22 * Math.sin(Math.PI * clamp((t - last) / .25));
  const by = y3 + 230;
  inner += `<rect x="206" y="${by}" width="668" height="190" rx="28" fill="#e3f5ec" stroke="${GREEN}" stroke-width="4"/>` + W.T('Booked while he slept', 540, by + 60, 40, GREEN, { ls: 0 });
  inner += `<g transform="translate(540 ${by + 150}) scale(${f(bump)})">` + W.T(String(n), 0, 0, 90, GREEN, { ls: -2 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX - .05, FIX + .35)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(160, 300, 760, 1020, inner, { demo: false }) + `</g>`;
  // him: asleep in the corner while it works, then waking up to five bookings (from 11.8)
  const wake = t > 11.8;
  const hk = eo(seg(t, FIX + .2, FIX + .6));
  sc += `<g transform="translate(0 ${f(300 * (1 - hk))})"><circle cx="540" cy="1640" r="200" fill="#fff" stroke="${INK}" stroke-width="7"/>` + Ch.head(540, 1660, t, { ...owner, mood: wake ? 'happy' : 'sleep', s: 1.7, rot: wake ? 0 : -12 }) + (wake ? '' : Ch.zzz(700, 1500, t, PEACH, .9)) + `</g>`;
  sc += D.light(540, 1000, 620, .12);
  let s = D.cam(sc, t, FIX, END, 1.0, 1.03, 540, 1000);
  s += S.head(t, FIX + .1, 'An instant reply. | Booked, *even* *at* *11* *p.m.*', { col: INK, acc: RED, size: 72, y: 120 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < FIX ? turn(t) : fix(t);
    s += S.wipe(t, STORY, PEACH, 0.3) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, FIX, PAPER, 0.4);
    s += V.endCard(t, END, 'red', 'Comment REPLY', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
