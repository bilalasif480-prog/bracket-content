// WEEK-07 #3 · Sat 26 Dec · Car garage / mechanic · drivers can't find a price, so they go elsewhere (sheet rows 70, 71) · Comment PRICE
// Owner feels: stands in his open garage with a spanner and watches cars slow down outside, then drive on. Helpless, losing money.
// Customer feels: just wants to know roughly what it costs and book a time, now, from the car; won't ring a garage to ask.
// Story on paper: HOOK cars slow outside his garage, the driver checks their phone for "MOT price?", gets nothing, drives
//  on; "Drivers lost today" 1→6 → STORY his page just says "Call for prices" → TURN down the road the price is right
//  there, one tap books → COST six cars queue in at the garage down the road; his bay stays still → FIX his page shows
//  the price for each job with a Book button; bookings land while he's under a car, 1→6.
// No price figures anywhere (reel rule 1): prices are shown as "Price shown ✓" chips. Built fresh 18 Dec 2026.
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
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', MUTE = '#9a948f', GREY = '#5f5a56', GREEN = C.green;
const owner = { hair: 'buzz', hairCol: HAIR.black, skin: SKIN[4], top: GREY, bottom: INK, longSleeves: true, blinkPh: .2 };
const DRV = [
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0] }, { hair: 'short', hairCol: HAIR.brown, skin: SKIN[2] },
  { female: true, hair: 'bun', hairCol: HAIR.black, skin: SKIN[3] }, { hair: 'spiky', hairCol: HAIR.ginger, skin: SKIN[0] },
  { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[4] }, { hair: 'buzz', hairCol: HAIR.grey, skin: SKIN[1] },
];
const CARC = [PAPER, RED, GREY, PEACH, INK, PALE];
const rise = (k, inner, d = 120) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;
const driverIn = (i, t, mood) => `<g transform="translate(-10 -150)">${Ch.head(0, 0, t + i, { ...DRV[i], mood, s: .42 })}</g>`;

// ---------- 0–3.3 HOOK: cars slow outside his garage, check for a price, drive on; drivers lost 1→6 ----------
const LOST = [0.3, 0.75, 1.2, 1.65, 2.1, 2.55]; // the moment each driver gives up and pulls away
function garage(t) {
  let s = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  s += `<rect x="60" y="560" width="960" height="700" fill="${PAPER}" stroke="${INK}" stroke-width="8"/>`;
  s += `<rect x="40" y="520" width="1000" height="90" rx="10" fill="${INK}"/>` + W.T('YOUR GARAGE', 540, 584, 54, '#fff', { ls: 4 });
  // open bay: a car up on the ramp, tools on the wall
  s += `<rect x="120" y="660" width="560" height="600" fill="#3a3735"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${140 + i * 86}" y="680" width="70" height="20" rx="6" fill="${GREY}"/>`;
  s += V.car(400, 1010, RED, 0, { s: .8 }) + `<rect x="230" y="1010" width="340" height="24" fill="${MUTE}"/><rect x="380" y="1034" width="40" height="226" fill="${MUTE}"/>`;
  // him in the doorway, spanner in hand, watching the road; head follows each car away
  const last = Z.count(t, LOST)[1];
  const look = last == null ? 0 : D.settle(t, last, 10, 2, 4);
  s += Ch.person(830, 1260, t, { ...owner, pose: 'idle', dir: -1, mood: 'sad', s: 1.05, headTilt: look });
  s += `<rect x="740" y="1060" width="18" height="110" rx="6" fill="${MUTE}" transform="rotate(-20 749 1115)"/>`;
  // road
  s += `<rect y="1260" width="1080" height="660" fill="${INK}"/><rect y="1260" width="1080" height="14" fill="${GREY}"/>`;
  for (let i = 0; i < 7; i++) s += `<rect x="${i * 180 - ((t * 120) % 180)}" y="1420" width="100" height="14" fill="${MUTE}"/>`;
  return s;
}
function hook(t) {
  let sc = garage(t);
  LOST.forEach((L, i) => {
    const a = L - .55, lt = t - a; if (lt < 0 || t > L + .45) return;
    let x;
    if (lt < .35) x = -260 + 780 * eo(lt / .35);              // drives in and slows outside his garage
    else if (t < L) x = 520;                                    // stops, driver checks the phone
    else x = 520 + 1100 * Math.pow(seg(t, L, L + .4), 1.2);     // gives up, pulls away fast
    const mood = t < L ? 'grumpy' : 'angry';
    sc += V.car(x, 1400, CARC[i], t, { s: .95, moving: !(lt >= .35 && t < L), driver: driverIn(i, t, mood) });
    if (lt > .3 && t < L + .08) sc += `<g opacity="${f(t < L ? clamp((lt - .3) * 8) : 1 - seg(t, L, L + .08))}" transform="translate(${f(x + 10)} 1120)"><rect x="-130" y="-48" width="260" height="78" rx="24" fill="#fff" stroke="${INK}" stroke-width="5"/>` + W.T('Price?', -20, 6, 42, INK, { ls: -.5 }) + W.T('✕', 90, 8, 44, RED) + `</g>`;
  });
  sc += D.light(820, 1050, 500, .15);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.05, 700, 1150);
  const [n, last] = Z.count(t, LOST);
  s += Z.chip(540, 1500, 'Drivers lost today', n, last, t, { w: 680, h: 140, bg: RED, ls: 48, ns: 110 });
  s += `<rect y="0" width="1080" height="440" fill="${INK}"/>`;
  s += S.head(t, -2, 'Six drivers wanted a price. | All six *went* *elsewhere.*', { col: '#fff', acc: PEACH, size: 72, y: 170 });
  return s;
}

// ---------- 3.3–6.1 STORY: his page just says "Call for prices" ----------
function story(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  // inside a car: dashboard and wheel under the phone
  sc += `<path d="M0 1500 Q540 1380 1080 1500 V1920 H0 Z" fill="${INK}"/><circle cx="260" cy="1660" r="200" fill="none" stroke="${GREY}" stroke-width="40"/>`;
  const scroll = -120 * eo(seg(t, STORY + .9, STORY + 1.6));
  let inner = `<g transform="translate(0 ${f(scroll)})"><rect x="212" y="520" width="616" height="110" fill="${GREY}"/>` + W.T('Your Garage', 236, 590, 44, '#fff', { a: 'start' });
  ['MOT', 'Servicing', 'Brakes', 'Tyres'].forEach((j, i) => inner += `<rect x="236" y="${670 + i * 96}" width="568" height="80" rx="16" fill="${PAPER}"/>` + W.T(j, 262, 722 + i * 96, 38, INK, { a: 'start', ls: -.5 }));
  inner += `</g>`;
  const ck = seg(t, STORY + 1.5, STORY + 1.9);
  inner += rise(ck, `<rect x="236" y="1100" width="568" height="150" rx="22" fill="#fff" stroke="${RED}" stroke-width="7"/>` + W.T('Call for prices', 520, 1196, 54, RED, { ls: -1 }), 80);
  const py = 260 * (1 - eo(seg(t, STORY, STORY + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(190, 440, 700, 1000, inner, { demo: false }) + `</g>`;
  // thumb scrolling
  const th = Math.sin(clamp((t - STORY - .8) / .9) * Math.PI) * 120;
  sc += `<g transform="translate(860 ${f(1500 - th)}) rotate(-24)"><path d="M-46 0 Q-50 -125 0 -145 Q50 -125 46 0 L52 230 H-52 Z" fill="${SKIN[0]}" stroke="${INK}" stroke-width="6"/></g>`;
  sc += D.light(540, 900, 600, .18);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 540, 950);
  // the driver, fed up, top right
  s += rise(seg(t, STORY + 1.7, STORY + 2.1), `<circle cx="900" cy="1560" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(900, 1570, t, { ...DRV[0], mood: 'grumpy', s: .85 }), 100);
  s += S.head(t, STORY + .05, 'His page just says: | *“Call* *for* *prices.”*', { col: INK, acc: RED, size: 80, y: 170 });
  return s;
}

// ---------- 6.1–8.2 TURN: down the road the price is right there; one tap books ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/><circle cx="540" cy="1000" r="560" fill="${GREY}" opacity=".35"/>`;
  let inner = `<rect x="212" y="520" width="616" height="110" fill="${GREEN}"/>` + W.T('Garage Down The Road', 236, 590, 40, '#fff', { a: 'start' });
  ['MOT', 'Servicing', 'Brakes'].forEach((j, i) => {
    const a = D.stagger(TURN + .3, i, .12), k = seg(t, a, a + .3), y = 670 + i * 110;
    inner += rise(k, `<rect x="236" y="${y}" width="568" height="92" rx="16" fill="${PAPER}"/>` + W.T(j, 262, y + 60, 38, INK, { a: 'start', ls: -.5 }) + `<rect x="560" y="${y + 16}" width="224" height="60" rx="18" fill="#e3f5ec"/>` + W.T('Price shown ✓', 672, y + 57, 28, GREEN, { ls: 0 }), 50);
  });
  const bk = seg(t, TURN + .8, TURN + 1.1);
  inner += rise(bk, `<rect x="236" y="1020" width="568" height="110" rx="55" fill="${INK}"/>` + W.T('Book Tue 9:00', 520, 1092, 46, '#fff'), 60);
  if (t > TURN + 1.45) inner += rise(seg(t, TURN + 1.45, TURN + 1.7), `<rect x="236" y="1160" width="568" height="100" rx="24" fill="${GREEN}"/>` + W.T('Booked ✓', 520, 1226, 50, '#fff'), 50);
  const sw = 700 * (1 - eo(seg(t, TURN, TURN + .45)));
  sc += `<g transform="translate(${f(sw)} 0)">` + W.phone(190, 440, 700, 1000, inner, { demo: false }) + `</g>`;
  if (t > TURN + 1.05 && t < TURN + 1.7) { const k = D.wind(t, TURN + 1.05, TURN + 1.4, .12, .3); sc += `<g transform="translate(${f(900 - 300 * k)} ${f(1640 - 420 * k)}) rotate(-24)"><path d="M-46 0 Q-50 -125 0 -145 Q50 -125 46 0 L52 230 H-52 Z" fill="${SKIN[0]}" stroke="${INK}" stroke-width="6"/></g>`; }
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.05, 540, 1000);
  s += S.head(t, TURN + .05, 'Down the road: | the price is *right* *there.*', { col: '#fff', acc: PEACH, size: 80, y: 190 });
  return s;
}

// ---------- 8.2–10.15 COST: six cars pull in at the garage down the road; he watches from his door ----------
const IN = [8.35, 8.6, 8.85, 9.1, 9.35, 9.6];
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  sc += `<rect x="560" y="520" width="480" height="760" fill="${PALE}" stroke="${INK}" stroke-width="7"/><rect x="540" y="500" width="520" height="80" rx="10" fill="${GREEN}"/>` + W.T('DOWN THE ROAD', 800, 556, 38, '#fff', { ls: 3 });
  sc += `<rect x="40" y="620" width="420" height="660" fill="#e4e1df" stroke="${INK}" stroke-width="7"/><rect x="20" y="600" width="460" height="70" rx="10" fill="${INK}"/>` + W.T('YOUR GARAGE', 250, 648, 34, '#fff', { ls: 3 });
  sc += `<rect y="1280" width="1080" height="640" fill="${INK}"/>`;
  // six small cars queue into the other garage, one after another
  const [n, last] = Z.count(t, IN);
  IN.forEach((a, i) => {
    const k = seg(t, a - .3, a), col = Math.floor(i / 2), row = i % 2;
    const tx = 640 + row * 200, ty = 820 + col * 170;
    const x = lerpX(-200, tx, eo(k)), y = lerpX(1400, ty, eo(k));
    if (k > 0) sc += V.car(x, y, CARC[i], t, { s: .42, moving: k < 1 });
    if (i === 0) for (let r = 0; r < 3; r++) sc += `<rect x="570" y="${827 + r * 170}" width="460" height="10" fill="${MUTE}"/>`;
  });
  // him, gutted, in his own doorway
  sc += Ch.person(250, 1280, t, { ...owner, pose: 'idle', dir: 1, mood: 'sad', s: 1.05, headTilt: last == null ? 0 : D.settle(t, last, 6, 2, 4) });
  sc += D.light(250, 1050, 480, .2);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.05, 540, 1050);
  s += Z.chip(540, 1460, 'Jobs lost today', n, last, t, { w: 620, h: 140, bg: RED, ls: 48, ns: 110 });
  s += S.head(t, COST + .05, 'Six jobs. | *Gone.*', { col: INK, acc: RED, size: 110, y: 180 });
  return s;
}
const lerpX = (a, b, k) => a + (b - a) * k;

// ---------- 10.15–14 FIX: his page shows each price + Book; bookings land while he's under a car, 1→6 ----------
const BOOK = [11.2, 11.55, 11.9, 12.25, 12.6, 12.95];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${RED}"/><circle cx="540" cy="1000" r="540" fill="#ff5a3c" opacity=".5"/>`;
  let inner = `<rect x="212" y="500" width="616" height="100" fill="${GREY}"/>` + W.T('Your Garage', 236, 566, 42, '#fff', { a: 'start' });
  ['MOT', 'Servicing', 'Brakes'].forEach((j, i) => {
    const a = D.stagger(FIX + .35, i, .12), k = seg(t, a, a + .3), y = 630 + i * 100;
    inner += rise(k, `<rect x="236" y="${y}" width="568" height="84" rx="16" fill="${PAPER}"/>` + W.T(j, 262, y + 56, 36, INK, { a: 'start', ls: -.5 }) + `<rect x="560" y="${y + 14}" width="224" height="56" rx="18" fill="#e3f5ec"/>` + W.T('Price shown ✓', 672, y + 52, 28, GREEN, { ls: 0 }), 50);
  });
  inner += rise(seg(t, FIX + .75, FIX + 1.0), `<rect x="236" y="940" width="568" height="96" rx="48" fill="${INK}"/>` + W.T('Book a time', 520, 1004, 44, '#fff'), 50);
  const [n, last] = Z.count(t, BOOK);
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<rect x="236" y="1070" width="568" height="190" rx="24" fill="#e3f5ec"/>` + W.T('New bookings today', 520, 1130, 34, GREEN, { ls: 0 });
  inner += `<g transform="translate(520 1222) scale(${f(bump)})">` + W.T(String(n), 0, 0, 84, GREEN, { ls: -2 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .5)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(190, 420, 700, 900, inner, { demo: false }) + `</g>`;
  // meanwhile he's working, under a car; then he rolls out smiling
  sc += V.car(560, 1520, PAPER, 0, { s: .9 });
  if (t < 12.7) { const kk = Math.sin(t * 6) * 6; sc += `<rect x="600" y="1488" width="260" height="20" rx="8" fill="${MUTE}"/><path d="M640 1478 L${f(800 + kk)} 1470 M640 1490 L${f(800 - kk)} 1498" stroke="${GREY}" stroke-width="26" stroke-linecap="round"/><ellipse cx="${f(820 + kk)}" cy="1462" rx="24" ry="14" fill="${INK}"/><ellipse cx="${f(820 - kk)}" cy="1504" rx="24" ry="14" fill="${INK}"/>`; }
  else sc += rise(seg(t, 12.7, 13.1), `<circle cx="900" cy="1360" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(900, 1370, t, { ...owner, mood: 'happy', s: .85 }), 100);
  BOOK.forEach(a => { if (t > a && t < a + .5) sc += `<g opacity="${f(1 - seg(t, a + .25, a + .5))}" transform="translate(${f(260)} ${f(1420 - 120 * seg(t, a, a + .5))})"><rect x="-110" y="-40" width="220" height="70" rx="22" fill="#fff"/>` + W.T('+1 booking', 0, 8, 32, GREEN, { ls: 0 }) + `</g>`; });
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += S.head(t, FIX + .1, 'See the price. Book. | *By* *themselves.*', { col: '#fff', acc: INK, size: 76, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PALE, 0.4) + S.wipe(t, TURN, INK, 0.4) + S.wipe(t, COST, PAPER, 0.4) + S.wipe(t, FIX, RED, 0.45);
    s += V.endCard(t, END, 'paper', 'Comment PRICE', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
