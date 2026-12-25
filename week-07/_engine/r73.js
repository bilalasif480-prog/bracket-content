// WEEK-07 #3 · Sat 26 Dec · Car garage / mechanic · customers can't see a price or book, so they go elsewhere (sheet rows 70, 71) · Comment PRICE
// REBUILT 25 Dec 2026 (pm daily review): "Views first" lost-customers hook, 15 s, Past mistakes 26–29 (owner big and worried
// from frame 0, full frame with no empty band, owner stays big through the 3–6 s story beat).
// Owner feels: stands in his own garage and watches car after car slow down, look at a phone, and drive on. Gutted, helpless.
// Customer feels: just wants a rough price and a time, right now, from the car; won't ring a garage to ask.
// Story on paper: HOOK inside his garage, him big in front, worried; through the open shutter cars slow, "Price? ✕", drive on;
//  "LOST TODAY" sign 1→6 → STORY he stays big while his page shows what they saw: "Call for prices", no Book button, the
//  thumb gives up and the page closes → TURN down the road the price is right there; one tap, "Booked ✓" → COST six cars
//  turn into the garage across the road while he stands in his doorway → FIX his page shows each job with "Price shown ✓"
//  and a Book button; bookings land 1→6 while he's under a car.
// No price figures anywhere (reel rule 1). Brand colours; green only for done/booked (item 21).
const { C, clamp, seg, eo, eb, f } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const D = require('./dmotion');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 12.6;
const STORY = 3.0, TURN = 5.95, COST = 7.8, FIX = 9.5;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', MUTE = '#9a948f', GREY = '#5f5a56', DARK = '#2e2b29', GREEN = C.green;
const owner = { hair: 'buzz', hairCol: HAIR.black, skin: SKIN[4], top: GREY, bottom: INK, longSleeves: true, blinkPh: .2 };
const DRV = [
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0] }, { hair: 'short', hairCol: HAIR.brown, skin: SKIN[2] },
  { female: true, hair: 'bun', hairCol: HAIR.black, skin: SKIN[3] }, { hair: 'spiky', hairCol: HAIR.ginger, skin: SKIN[0] },
  { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[4] }, { hair: 'buzz', hairCol: HAIR.grey, skin: SKIN[1] },
];
const CARC = [PAPER, RED, GREY, PEACH, INK, PALE];
const rise = (k, inner, d = 120) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;
const driverIn = (i, t, mood) => `<g transform="translate(-10 -150)">${Ch.head(0, 0, t + i, { ...DRV[i], mood, s: .42 })}</g>`;
const thumb = (x, y, rot = -24) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><path d="M-46 0 Q-50 -125 0 -145 Q50 -125 46 0 L52 260 H-52 Z" fill="${SKIN[0]}" stroke="${INK}" stroke-width="6"/></g>`;
const LOST = [0.3, 0.75, 1.2, 1.65, 2.1, 2.55]; // the moment each customer gives up and drives on

// the "LOST TODAY" board hanging on chains; swings a little each time it changes
function lostSign(x, y, t, n, last, w = 520) {
  const sw = last == null ? 0 : D.settle(t, last, 5, 1.6, 3);
  const k = last == null ? 0 : clamp((t - last) / .25), bump = last == null ? 1 : 1 + .22 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0);
  let g = `<path d="M${-w / 2 + 40} -150 L${-w / 2 + 60} 0 M${w / 2 - 40} -150 L${w / 2 - 60} 0" stroke="${MUTE}" stroke-width="8" stroke-dasharray="14 8"/>`;
  g += `<rect x="${-w / 2 + 10}" y="12" width="${w}" height="230" rx="22" fill="#000" opacity=".18"/><rect x="${-w / 2}" y="0" width="${w}" height="230" rx="22" fill="${RED}" stroke="${INK}" stroke-width="8"/>`;
  g += W.T('CUSTOMERS', -w / 2 + 34, 72, 40, '#fff', { a: 'start', ls: 2 }) + W.T('LOST TODAY', -w / 2 + 34, 124, 40, PALE, { a: 'start', ls: 2 });
  g += `<g transform="translate(${w / 2 - 78} 120) scale(${f(bump)})">` + W.T(String(n), 0, 52, 150, '#fff', { ls: -4 }) + `</g>`;
  g += `<rect x="${-w / 2 + 34}" y="160" width="${w - 230}" height="12" rx="6" fill="${INK}" opacity=".25"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(sw)} 0 -150)">${g}</g>`;
}
// his garage interior: dark walls, open shutter onto the street, concrete floor, tyres, tool board
function interior(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="${DARK}"/>`;
  // tool board on the left wall
  s += `<rect x="30" y="470" width="270" height="380" rx="12" fill="${GREY}"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += `<circle cx="${70 + c * 62}" cy="${510 + r * 90}" r="7" fill="${DARK}"/>`;
  s += `<path d="M80 540 L80 650 M150 530 L150 640 M220 545 L250 650" stroke="${MUTE}" stroke-width="14" stroke-linecap="round"/><circle cx="220" cy="760" r="34" fill="none" stroke="${MUTE}" stroke-width="12"/>`;
  // shutter opening: the street outside (clipped)
  s += `<clipPath id="door"><rect x="330" y="400" width="710" height="860"/></clipPath><g clip-path="url(#door)">`;
  s += `<rect x="330" y="400" width="710" height="860" fill="${PEACH}"/>`;
  for (let i = 0; i < 5; i++) s += `<rect x="${300 + i * 170}" y="${640 - (i % 2) * 70}" width="150" height="${420 + (i % 2) * 70}" fill="${i % 2 ? PALE : PAPER}" stroke="${INK}" stroke-width="5"/><rect x="${330 + i * 170}" y="${700 - (i % 2) * 70}" width="44" height="60" fill="${DARK}" opacity=".5"/><rect x="${390 + i * 170}" y="${700 - (i % 2) * 70}" width="44" height="60" fill="${DARK}" opacity=".5"/>`;
  s += `<rect x="330" y="1040" width="710" height="220" fill="${INK}"/><rect x="330" y="1040" width="710" height="10" fill="${GREY}"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${f(330 + i * 160 - ((t * 140) % 160))}" y="1140" width="90" height="10" fill="${MUTE}"/>`;
  s += (o.street ? o.street(t) : '') + `</g>`;
  // half-rolled shutter + frame
  s += `<rect x="310" y="330" width="750" height="90" fill="${MUTE}"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="310" y="${338 + i * 20}" width="750" height="6" fill="${GREY}"/>`;
  s += `<rect x="310" y="330" width="22" height="930" fill="${INK}"/>`;
  // floor
  s += `<path d="M0 1260 H1080 V1920 H0 Z" fill="#cfcac6"/><path d="M0 1260 H1080" stroke="${INK}" stroke-width="8"/>`;
  s += `<ellipse cx="620" cy="1700" rx="150" ry="34" fill="${INK}" opacity=".18"/><ellipse cx="380" cy="1450" rx="80" ry="18" fill="${INK}" opacity=".12"/>`;
  // tyre stack, bottom right
  for (let i = 0; i < 3; i++) s += `<rect x="790" y="${1600 + i * 92}" width="250" height="88" rx="40" fill="${INK}"/><rect x="830" y="${1626 + i * 92}" width="170" height="36" rx="18" fill="${GREY}"/>`;
  return s;
}

// ---------- 0–3.0 HOOK: inside his garage, him big and worried; customers slow outside, find no price, drive on ----------
function hookStreet(t) {
  let s = '';
  LOST.forEach((L, i) => {
    const a = L - .55, lt = t - a; if (lt < 0 || t > L + .5) return;
    let x;
    if (lt < .35) x = 1250 - 560 * eo(lt / .35);               // drives in from the right, slows outside his shutter
    else if (t < L) x = 690;                                    // stops: the driver checks a phone for a price
    else x = 690 - 900 * Math.pow(seg(t, L, L + .45), 1.2);     // gives up, drives on
    const mood = t < L ? 'grumpy' : 'angry';
    s += V.car(x, 1190, CARC[i], t, { s: .72, dir: -1, moving: !(lt >= .35 && t < L), driver: driverIn(i, t, mood) });
    if (lt > .3 && t < L + .08) s += `<g opacity="${f(t < L ? clamp((lt - .3) * 8) : 1 - seg(t, L, L + .08))}" transform="translate(${f(x)} 925)"><rect x="-150" y="-52" width="300" height="88" rx="26" fill="#fff" stroke="${INK}" stroke-width="6"/>` + W.T('Price?', -26, 10, 50, INK, { ls: -.5 }) + W.T('✕', 100, 12, 52, RED) + `<path d="M-20 36 L0 66 L20 36 Z" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="-24" y="28" width="48" height="12" fill="#fff"/></g>`;
  });
  return s;
}
function hook(t) {
  let sc = interior(t, { street: hookStreet });
  const [n, last] = Z.count(t, LOST);
  sc += lostSign(760, 1370, t, n, last);
  // him, big, in front: worried, sweating, head turning to follow each car away
  const look = last == null ? -4 : -4 + D.settle(t, last, 9, 1.8, 3.5);
  sc += Ch.person(250, 1860, t, { ...owner, pose: 'idle', dir: 1, mood: t < 1.3 ? 'sad' : 'shock', s: 1.62, headTilt: look, sweat: true });
  sc += D.light(330, 1250, 620, .22);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.05, 330, 1300);
  s += `<rect y="0" width="1080" height="330" fill="${INK}"/>`;
  s += S.head(t, -2, 'He lost six customers | *today.*', { col: '#fff', acc: PEACH, size: 86, y: 140 });
  return s;
}

// ---------- 3.0–5.95 STORY: he stays big; his page shows what they saw: "Call for prices", nothing to book ----------
function story(t) {
  let sc = `<rect width="1080" height="1920" fill="${DARK}"/><rect x="0" y="1300" width="1080" height="620" fill="#cfcac6"/><path d="M0 1300 H1080" stroke="${INK}" stroke-width="8"/>`;
  sc += `<rect x="30" y="470" width="270" height="380" rx="12" fill="${GREY}"/><path d="M80 540 L80 650 M150 530 L150 640 M220 545 L250 650" stroke="${MUTE}" stroke-width="14" stroke-linecap="round"/>`;
  // the customer's phone: his page
  const lt = t - STORY;
  let inner = `<rect x="472" y="420" width="540" height="110" fill="${GREY}"/>` + W.T('Your Garage', 500, 492, 44, '#fff', { a: 'start' });
  ['MOT', 'Servicing', 'Brakes', 'Tyres'].forEach((j, i) => {
    const y = 560 + i * 118, on = i === 0 && lt > .75;
    inner += `<rect x="496" y="${y}" width="492" height="98" rx="18" fill="${on ? PALE : PAPER}"/>` + W.T(j, 522, y + 62, 40, INK, { a: 'start', ls: -.5 });
    inner += `<rect x="760" y="${y + 22}" width="208" height="54" rx="16" fill="#fff" stroke="${MUTE}" stroke-width="3"/>` + W.T('Price?', 864, y + 59, 30, MUTE, { ls: 0 });
  });
  const ck = seg(t, STORY + .85, STORY + 1.15);
  inner += rise(ck, `<rect x="496" y="1050" width="492" height="150" rx="24" fill="#fff" stroke="${RED}" stroke-width="8"/>` + W.T('Call for prices', 742, 1112, 50, RED, { ls: -1 }) + W.T('No online booking', 742, 1166, 32, GREY, { ls: 0 }), 70);
  // the thumb hunts for a price or a Book button, then gives up and swipes the page away
  const swipe = D.wind(t, STORY + 2.05, STORY + 2.6, .08, .3);
  const py = 240 * (1 - eo(seg(t, STORY, STORY + .4)));
  sc += `<g transform="translate(${f(-1100 * Math.max(0, swipe))} ${f(py)}) rotate(${f(-8 * Math.max(0, swipe))} 742 900)">` + W.phone(450, 340, 584, 1000, inner, { demo: false });
  // stamp: "CLOSED" as the page goes
  sc += `</g>`;
  if (t < STORY + 2.6) {
    let tx = 900, ty = 1560;
    if (lt > .4 && lt < .8) { const k = eo(seg(t, STORY + .4, STORY + .75)); tx = 900 - 37 * k; ty = 1560 - 958 * k; }
    else if (lt >= .8 && lt < 1.3) { tx = 863; ty = 602; }
    else if (lt >= 1.3 && lt < 1.7) { const k = eo(seg(t, STORY + 1.3, STORY + 1.6)); tx = 863 + 36 * k; ty = 602 + 640 * k; }
    else if (lt >= 1.7) { tx = 899 - 700 * Math.max(0, swipe); ty = 1242; }
    sc += thumb(tx + 60, ty + 140);
    if (lt > .75 && lt < 1.05) { const k = seg(t, STORY + .75, STORY + 1.05); sc += `<circle cx="864" cy="610" r="${f(26 + 60 * k)}" fill="none" stroke="${INK}" stroke-width="7" opacity="${f(1 - k)}"/>`; }
    if (lt > 1.55 && lt < 1.85) { const k = seg(t, STORY + 1.55, STORY + 1.85); sc += `<circle cx="900" cy="1250" r="${f(26 + 60 * k)}" fill="none" stroke="${INK}" stroke-width="7" opacity="${f(1 - k)}"/>`; }
  }
  // after the page is gone: "Gone elsewhere" card lands where the phone was, so the frame is never empty
  if (t > STORY + 2.45) sc += rise(seg(t, STORY + 2.45, STORY + 2.75), `<g transform="rotate(-4 742 860)"><rect x="500" y="720" width="500" height="260" rx="30" fill="#fff" stroke="${INK}" stroke-width="7"/>` + W.T('Tab closed.', 750, 820, 56, INK, { ls: -1 }) + W.T('Next garage…', 750, 900, 50, RED, { ls: -1 }) + `</g>`, 90);
  // him, still big, gutted, watching it happen; shock when the page is swiped away
  const mood = lt < 2.1 ? 'sad' : 'shock';
  sc += Ch.person(230, 1860, t, { ...owner, pose: lt > 2.2 ? 'facepalm' : 'idle', dir: 1, mood, s: 1.62, headTilt: -6 + D.settle(t, STORY + 2.1, 8, 1.6, 3), sweat: true });
  // the sign is still there, still 6
  sc += lostSign(790, 1560, t, 6, null, 460);
  sc += D.light(260, 1300, 620, .2);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 540, 1200);
  s += `<rect y="0" width="1080" height="300" fill="${INK}"/>`;
  s += S.head(t, STORY + .05, 'No price on his page. | *So* *they* *left.*', { col: '#fff', acc: PEACH, size: 78, y: 120 });
  return s;
}

// ---------- 5.95–7.8 TURN: down the road the price is right there; one tap, booked ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/><circle cx="540" cy="930" r="560" fill="${GREY}" opacity=".35"/>`;
  let inner = `<rect x="212" y="400" width="616" height="110" fill="${GREY}"/>` + W.T('Garage Down The Road', 236, 470, 40, '#fff', { a: 'start' });
  ['MOT', 'Servicing', 'Brakes'].forEach((j, i) => {
    const a = D.stagger(TURN + .25, i, .1), k = seg(t, a, a + .3), y = 540 + i * 112;
    inner += rise(k, `<rect x="236" y="${y}" width="568" height="94" rx="16" fill="${PAPER}"/>` + W.T(j, 262, y + 62, 40, INK, { a: 'start', ls: -.5 }) + `<rect x="560" y="${y + 17}" width="224" height="60" rx="18" fill="#e3f5ec"/>` + W.T('Price shown ✓', 672, y + 58, 28, GREEN, { ls: 0 }), 50);
  });
  const bk = seg(t, TURN + .6, TURN + .85);
  inner += rise(bk, `<rect x="236" y="900" width="568" height="116" rx="58" fill="${INK}"/>` + W.T('Book Tue 9:00', 520, 976, 48, '#fff'), 60);
  if (t > TURN + 1.2) inner += rise(seg(t, TURN + 1.2, TURN + 1.45), `<rect x="236" y="1046" width="568" height="110" rx="24" fill="${GREEN}"/>` + W.T('Booked ✓', 520, 1118, 54, '#fff'), 50);
  const sw = 760 * (1 - eo(seg(t, TURN, TURN + .4)));
  sc += `<g transform="translate(${f(sw)} 0)">` + W.phone(190, 320, 700, 900, inner, { demo: false }) + `</g>`;
  if (t > TURN + .85 && t < TURN + 1.45) { const k = D.wind(t, TURN + .85, TURN + 1.15, .12, .3); sc += thumb(900 - 330 * k, 1560 - 560 * k); }
  // below: the driver pulls away from his garage towards the one down the road
  sc += `<rect x="0" y="1380" width="1080" height="540" fill="${DARK}"/><rect x="0" y="1660" width="1080" height="12" fill="${GREY}"/>`;
  sc += `<rect x="20" y="1420" width="300" height="240" fill="#cfcac6" stroke="${PAPER}" stroke-width="5"/><rect x="0" y="1400" width="340" height="56" rx="8" fill="${INK}"/>` + W.T('YOUR GARAGE', 170, 1440, 30, '#fff', { ls: 3 });
  sc += `<rect x="760" y="1420" width="300" height="240" fill="${PALE}" stroke="${PAPER}" stroke-width="5"/><rect x="740" y="1400" width="340" height="56" rx="8" fill="${GREY}"/>` + W.T('DOWN THE ROAD', 910, 1440, 30, '#fff', { ls: 3 });
  const cx = 300 + 560 * eo(seg(t, TURN + 1.3, TURN + 1.85));
  sc += V.car(cx, 1790, PAPER, t, { s: .62, moving: t > TURN + 1.3 && t < TURN + 1.85, driver: driverIn(0, t, t > TURN + 1.25 ? 'happy' : 'grumpy') });
  sc += `<circle cx="170" cy="1800" r="92" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(170, 1810, t, { ...owner, mood: 'sad', s: .72 });
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.04, 540, 900);
  s += S.head(t, TURN + .05, 'Down the road: | one tap, *booked.*', { col: '#fff', acc: PEACH, size: 80, y: 140 });
  return s;
}

// ---------- 7.8–9.5 COST: six cars turn into the garage across the road; he stands in his doorway ----------
const IN = [7.95, 8.15, 8.35, 8.55, 8.75, 8.95];
const lerpX = (a, b, k) => a + (b - a) * k;
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  sc += `<rect x="560" y="520" width="480" height="980" fill="${PALE}" stroke="${INK}" stroke-width="7"/><rect x="540" y="500" width="520" height="80" rx="10" fill="${GREY}"/>` + W.T('DOWN THE ROAD', 800, 556, 38, '#fff', { ls: 3 });
  for (let r = 0; r < 4; r++) sc += `<rect x="570" y="${827 + r * 170}" width="460" height="10" fill="${MUTE}"/>`;
  sc += `<rect x="20" y="520" width="480" height="980" fill="#cfcac6" stroke="${INK}" stroke-width="7"/><rect x="0" y="500" width="520" height="80" rx="10" fill="${INK}"/>` + W.T('YOUR GARAGE', 260, 556, 38, '#fff', { ls: 3 });
  sc += `<rect y="1500" width="1080" height="420" fill="${INK}"/>`;
  for (let i = 0; i < 7; i++) sc += `<rect x="${i * 180 - ((t * 160) % 180)}" y="1640" width="100" height="14" fill="${MUTE}"/>`;
  const [n, last] = Z.count(t, IN);
  IN.forEach((a, i) => {
    const k = seg(t, a - .3, a), col = Math.floor(i / 2), row = i % 2;
    const tx = 690 + row * 200, ty = 820 + col * 170;
    // each car first crosses the road in front, then turns in
    if (k > 0) sc += V.car(lerpX(1250, tx, eo(k)), lerpX(1760, ty, eo(k)), CARC[i], t, { s: lerpX(.75, .42, eo(k)), moving: k < 1 });
  });
  // him, big and gutted, in his own doorway
  sc += Ch.person(260, 1500, t, { ...owner, pose: 'idle', dir: 1, mood: 'sad', s: 1.6, headTilt: last == null ? 0 : D.settle(t, last, 6, 2, 4) });
  sc += D.light(260, 1000, 480, .2);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.05, 540, 1050);
  s += Z.chip(540, 1790, 'Customers lost today', 6, null, t, { w: 760, h: 140, bg: RED, ls: 46, ns: 110 });
  s += S.head(t, COST + .05, 'Six customers. | *Gone.*', { col: INK, acc: RED, size: 100, y: 170 });
  return s;
}

// ---------- 9.5–12.6 FIX: his page shows each job's price + Book; bookings land 1→6 while he's under a car ----------
const BOOK = [10.3, 10.6, 10.9, 11.2, 11.5, 11.8];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${RED}"/><circle cx="540" cy="900" r="540" fill="#ff5a3c" opacity=".5"/>`;
  let inner = `<rect x="212" y="420" width="616" height="100" fill="${GREY}"/>` + W.T('Your Garage', 236, 486, 42, '#fff', { a: 'start' });
  ['MOT', 'Servicing', 'Brakes'].forEach((j, i) => {
    const a = D.stagger(FIX + .3, i, .1), k = seg(t, a, a + .3), y = 550 + i * 100;
    inner += rise(k, `<rect x="236" y="${y}" width="568" height="84" rx="16" fill="${PAPER}"/>` + W.T(j, 262, y + 56, 36, INK, { a: 'start', ls: -.5 }) + `<rect x="560" y="${y + 14}" width="224" height="56" rx="18" fill="#e3f5ec"/>` + W.T('Price shown ✓', 672, y + 52, 28, GREEN, { ls: 0 }), 50);
  });
  inner += rise(seg(t, FIX + .6, FIX + .85), `<rect x="236" y="860" width="568" height="96" rx="48" fill="${INK}"/>` + W.T('Book a time', 520, 924, 44, '#fff'), 50);
  const [n, last] = Z.count(t, BOOK);
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<rect x="236" y="990" width="568" height="190" rx="24" fill="#e3f5ec"/>` + W.T('New bookings today', 520, 1050, 34, GREEN, { ls: 0 });
  inner += `<g transform="translate(520 1142) scale(${f(bump)})">` + W.T(String(n), 0, 0, 84, GREEN, { ls: -2 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(190, 340, 700, 900, inner, { demo: false }) + `</g>`;
  // meanwhile he's working, under a car; then he rolls out, relieved
  sc += `<rect x="0" y="1600" width="1080" height="320" fill="${INK}" opacity=".25"/>`;
  sc += V.car(560, 1560, PAPER, 0, { s: .9 });
  if (t < 11.95) { const kk = Math.sin(t * 6) * 6; sc += `<rect x="600" y="1528" width="260" height="20" rx="8" fill="${MUTE}"/><path d="M640 1518 L${f(800 + kk)} 1510 M640 1530 L${f(800 - kk)} 1538" stroke="${GREY}" stroke-width="26" stroke-linecap="round"/><ellipse cx="${f(820 + kk)}" cy="1502" rx="24" ry="14" fill="${INK}"/><ellipse cx="${f(820 - kk)}" cy="1544" rx="24" ry="14" fill="${INK}"/>`; }
  else sc += rise(seg(t, 11.95, 12.3), `<circle cx="900" cy="1400" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(900, 1410, t, { ...owner, mood: 'happy', s: .85 }), 100);
  BOOK.forEach(a => { if (t > a && t < a + .5) sc += `<g opacity="${f(1 - seg(t, a + .25, a + .5))}" transform="translate(${f(260)} ${f(1460 - 120 * seg(t, a, a + .5))})"><rect x="-110" y="-40" width="220" height="70" rx="22" fill="#fff"/>` + W.T('+1 booking', 0, 8, 32, GREEN, { ls: 0 }) + `</g>`; });
  sc += `<rect x="40" y="1720" width="1000" height="150" rx="30" fill="${INK}" opacity=".9"/>` + W.T('While he works.', 540, 1820, 64, '#fff', { ls: -1 });
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += S.head(t, FIX + .1, 'Prices on show. | *Booked* *by* *themselves.*', { col: '#fff', acc: INK, size: 74, y: 120 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, INK, 0.3) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, COST, PEACH, 0.35) + S.wipe(t, FIX, RED, 0.4);
    s += V.endCard(t, END, 'peach', 'Comment PRICE', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
