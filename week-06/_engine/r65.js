// WEEK-06 #5 · Sat 19 Dec · Hair salon · can't buy gift vouchers online at Christmas (sheet row 51) · Comment GIFT
// Owner feels: gutted, watching her own gift vouchers go to the salon next door. Customer feels: late-night Christmas panic.
// Rebuilt 19 Dec 2026 (daily review), was built 12 Dec before Past mistakes 20–26:
//  - item 21: brand colours only (ink, red, paper, peach; green only for "sold"). Was navy night, rose, gold, purple, maroon.
//  - item 25: frame 1 counted people who WANTED to buy ("Wanted 1→12, Sold 0"). Now it counts what she loses:
//    "SALES LOST" 1→12 on a tag that swings, while her own voucher envelopes slide off her rail to "NEXT DOOR".
//  - item 26: the owner was not on screen at all in 0–6 s. Now she is big in the hook, worried, eyes following each loss.
//  - item 20: last three hooks were ink (16), red (17), paper shopfronts (18). This one is a peach close-up of her rail;
//    paper end card from the side (last three: peach, red, ink).
//  - item 23: the 8–10 s beat held a mostly empty pink screen; now three receipts land fast on ink with next door's tally.
//  - motion/sound brief (17 Dec): eased slide-outs with a wind-up, swinging tag, staggered cards, one light spot and one
//    slow camera per beat, director sound kit (cues/r65-sfx.json), music hushed before the fix.
// Voice line 1 re-recorded: "She lost twelve sales tonight. To the salon next door." Rest of the voice, timings, story,
// "I can fix this for you", CTA GIFT, caption and 17.4 s unchanged.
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
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', GREY = '#5f5a56', MUTE = '#9a948f';
const owner = { female: true, hair: 'long', hairCol: HAIR.dark, skin: SKIN[1], top: RED, bottom: INK, acc: { earrings: 1 }, blinkPh: .1 };
const rise = (k, inner, d = 140) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;

// gift voucher envelope (red, peach ribbon)
function env(x, y, w, h, o = {}) {
  const col = o.col || RED, rib = o.rib || PEACH;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${col}" stroke="${INK}" stroke-width="5"/>` +
    `<path d="M${x + w * .7} ${y} v${h} M${x} ${y + h * .5} h${w}" stroke="${rib}" stroke-width="${f(h * .12)}"/>` +
    `<path d="M${x + w * .7} ${y + h * .5} l-${f(h * .22)} -${f(h * .2)} M${x + w * .7} ${y + h * .5} l${f(h * .22)} -${f(h * .2)}" stroke="${rib}" stroke-width="${f(h * .08)}" stroke-linecap="round"/>` +
    W.T(o.label || 'GIFT', x + w * .34, y + h * .36, h * .2, '#fff', { ls: 1 });
}
function snow(t, x0, x1, y0, y1, n = 16) { let s = ''; for (let i = 0; i < n; i++) { const p = (t * .2 + i * .137) % 1; s += `<circle cx="${f(x0 + ((i * 157 + Math.sin(t + i) * 20) % (x1 - x0)))}" cy="${f(y0 + p * (y1 - y0))}" r="${4 + i % 3}" fill="#fff" opacity=".85"/>`; } return s; }

// ---------- 0–3.3 HOOK: her voucher rail empties, one by one, to next door; her tag counts the sales she lost ----------
const LOST = Array.from({ length: 12 }, (_, i) => 0.04 + i * 0.225); // moment each voucher is gone
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  sc += `<rect x="0" y="0" width="1080" height="1920" fill="${PALE}" opacity=".25"/>`;
  // her voucher board
  sc += `<rect x="70" y="520" width="860" height="640" rx="22" fill="${INK}"/><rect x="70" y="520" width="860" height="86" rx="22" fill="${INK}"/>`;
  sc += W.T('YOUR SALON · GIFT VOUCHERS', 500, 578, 36, '#fff', { ls: 2 });
  LOST.forEach((L, i) => {
    const c = i % 4, r = Math.floor(i / 4), x = 104 + c * 204, y = 640 + r * 168;
    // empty peg left behind
    sc += `<rect x="${x}" y="${y}" width="180" height="130" rx="14" fill="none" stroke="${GREY}" stroke-width="4" stroke-dasharray="12 10"/>`;
    if (t >= L) { const k = seg(t, L, L + .15); sc += `<path d="M${x + 70} ${y + 45} l40 40 m0 -40 l-40 40" stroke="${RED}" stroke-width="9" stroke-linecap="round" opacity="${f(k)}"/>`; }
    // the voucher: small lift (wind-up), then slides right, off the board, to next door
    const a = L - .3, kx = D.wind(t, a, L, .1, .3);
    if (t < L + .02) sc += `<g transform="translate(${f(kx * (1180 - x))} ${f(-kx * 40)}) rotate(${f(kx * 12)} ${x + 90} ${y + 65})">` + env(x, y, 180, 130) + `</g>`;
  });
  // NEXT DOOR sign on the right edge, lit
  sc += `<g transform="rotate(${f(D.settle(t, last ?? 0, 2, 2.4, 4))} 915 1180)"><rect x="820" y="1180" width="190" height="92" rx="16" fill="#fff" stroke="${INK}" stroke-width="6"/>` + W.T('NEXT', 915, 1220, 32, INK, { ls: 1 }) + W.T('DOOR ▸', 915, 1258, 32, RED, { ls: 1 }) + `</g>`;
  // her, big and worried, head following each voucher out
  const turn = last == null ? 0 : 10 + D.settle(t, last, 9, 2.2, 4);
  sc += `<path d="M110 1920 Q120 1560 330 1520 L530 1520 Q740 1560 750 1920 Z" fill="${RED}" stroke="${INK}" stroke-width="7"/>`;
  sc += Ch.head(430 + turn, 1400, t, { ...owner, mood: 'sad', s: 1.55, dir: 1 });
  sc += D.light(430, 1380, 560, .22);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.06, 430, 1300);
  // tag on a string: SALES LOST, swings each time
  const sw = last == null ? 0 : D.settle(t, last, 7, 1.8, 3.5);
  s += `<g transform="rotate(${f(sw)} 860 1300)"><path d="M860 1300 V1420" stroke="${INK}" stroke-width="6"/><circle cx="860" cy="1300" r="10" fill="${INK}"/>`;
  s += `<path d="M760 1420 H960 L960 1700 H760 Z" fill="#fff" stroke="${INK}" stroke-width="7"/><circle cx="860" cy="1448" r="12" fill="${PEACH}" stroke="${INK}" stroke-width="4"/>`;
  s += W.T('SALES', 860, 1512, 40, INK, { ls: 1 }) + W.T('LOST', 860, 1556, 40, INK, { ls: 1 });
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .22));
  s += `<g transform="translate(860 1660) scale(${f(bump)})">` + W.T(String(n), 0, 0, 108, RED, { ls: -3 }) + `</g></g>`;
  s += S.head(t, -2, 'She lost *twelve* | *sales* *tonight.* | To the salon next door.', { col: INK, acc: RED, size: 76, y: 150 });
  return s;
}

// ---------- 3.3–6.1 STORY: six days to Christmas, 11 pm, a customer on the sofa panicking for a present ----------
function story(t) {
  const lt = t - STORY;
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  for (let i = 0; i < 9; i++) sc += `<rect x="${i * 130 + 30}" y="0" width="54" height="1440" fill="${PALE}" opacity=".7"/>`;
  sc += `<rect y="1440" width="1080" height="480" fill="${GREY}"/>`;
  // night window with snow
  sc += W.windowNight(90, 560, 300, 300, t, { frame: INK, sky: INK }) + snow(t, 92, 388, 565, 855, 10);
  // tree in ink with red and peach baubles, lights twinkle
  sc += `<path d="M890 600 L1010 960 H770 Z M890 760 L1040 1170 H740 Z" fill="${INK}"/><rect x="870" y="1170" width="40" height="80" fill="${GREY}"/><path d="M890 560 l14 30 l32 4 l-24 22 l6 32 l-28 -16 l-28 16 l6 -32 l-24 -22 l32 -4 z" fill="${PEACH}"/>`;
  for (let i = 0; i < 9; i++) sc += `<circle cx="${800 + (i * 67) % 190}" cy="${820 + (i * 53) % 320}" r="13" fill="${i % 2 ? RED : PEACH}" opacity="${f(.55 + .45 * Math.abs(Math.sin(t * 4 + i)))}"/>`;
  // calendar + clock
  sc += rise(seg(t, STORY + .15, STORY + .5), `<rect x="430" y="560" width="260" height="230" rx="18" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="430" y="560" width="260" height="66" rx="18" fill="${RED}"/>` + W.T('19 DEC', 560, 608, 38, '#fff', { ls: 1 }) + W.T('6', 560, 730, 100, INK) + W.T('days to go', 560, 772, 28, GREY, { ls: 0 }), 80);
  sc += W.T('11:04 PM', 560, 860, 54, RED, { mono: 1, w: 700, ls: 0 });
  // sofa + customer scrolling in a panic, phone glowing
  sc += `<rect x="130" y="1180" width="580" height="210" rx="40" fill="${INK}"/><rect x="130" y="1070" width="580" height="150" rx="40" fill="${GREY}" stroke="${INK}" stroke-width="6"/>`;
  sc += Ch.person(420, 1500, t, { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[3], top: PEACH, bottom: INK, pose: 'phoneIdle', mood: 'shock', sweat: true, s: 1.0 });
  // her thought, then a search that keeps scrolling
  sc += rise(seg(t, STORY + .5, STORY + .85), `<rect x="560" y="930" width="330" height="110" rx="34" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="560" cy="1060" r="14" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T('Gift for Mum?', 725, 1000, 40, INK, { ls: 0 }), 60);
  if (lt > 1.2) sc += rise(seg(t, STORY + 1.2, STORY + 1.5), `<rect x="540" y="1180" width="360" height="76" rx="20" fill="${RED}"/>` + W.T('gift voucher near me', 720, 1230, 28, '#fff', { ls: 0, mono: 1, w: 700 }), 50);
  sc += D.light(420, 1200, 520, .22);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.06, 420, 1200);
  s += S.head(t, STORY + .05, 'Six days to Christmas. | They needed a *present.*', { col: INK, acc: RED, size: 80, y: 240 });
  return s;
}

// ---------- 6.1–8.2 TURN: her page says "ask in the salon", the Buy tap does nothing ----------
function turn(t) {
  const lt = t - TURN;
  let sc = `<rect width="1080" height="1920" fill="${RED}"/>`;
  sc += `<circle cx="540" cy="1000" r="560" fill="${PEACH}" opacity=".25"/>`;
  let inner = `<rect x="212" y="560" width="656" height="130" fill="${INK}"/>` + W.T('YOUR SALON', 540, 645, 50, '#fff', { ls: 3 });
  inner += rise(seg(t, TURN + .15, TURN + .45), env(320, 740, 440, 270, { col: PEACH, rib: RED, label: 'GIFT' }), 60);
  inner += rise(seg(t, TURN + .3, TURN + .6), `<rect x="252" y="1050" width="576" height="160" rx="24" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>` + W.T('Gift vouchers:', 540, 1115, 44, INK) + W.T('ask in the salon.', 540, 1175, 44, RED), 60);
  const tapped = lt > .95;
  const press = lt > .8 && lt < 1.0 ? .96 : 1;
  inner += `<g transform="translate(540 1305) scale(${press}) translate(-540 -1305)"><rect x="292" y="1250" width="496" height="110" rx="55" fill="${tapped ? MUTE : RED}"/>` + W.T(tapped ? 'Can’t buy online' : 'Buy a voucher', 540, 1322, 44, '#fff') + `</g>`;
  const py = 260 * (1 - eo(seg(t, TURN, TURN + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(190, 470, 700, 1000, inner, { demo: false }) + `</g>`;
  if (lt > .45 && lt < 1.6) { const k = D.wind(t, TURN + .45, TURN + .85, .12, .3); sc += `<g transform="translate(${f(760 - 120 * k)} ${f(1760 - 430 * k)}) rotate(-15)"><path d="M-50 0 Q-55 -140 0 -160 Q55 -140 50 0 L55 240 H-55 Z" fill="${SKIN[3]}" stroke="${INK}" stroke-width="6"/></g>`; }
  if (lt > 1.0) sc += Z.stamp(540, 1560, 'NOT ONLINE', seg(lt, 1.0, 1.2), { size: 62, rot: -8, col: INK, fill: '#fff' });
  sc += D.light(540, 1300, 600, .18);
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.05, 540, 1300);
  s += S.head(t, TURN + .05, 'Her page said: | *‘Ask* *in* *the* *salon.’*', { col: '#fff', acc: INK, size: 84, y: 220 });
  return s;
}

// ---------- 8.2–10.15 COST: next door's vouchers, bought in seconds; next door's tally climbs ----------
const NEXT = Array.from({ length: 12 }, (_, i) => 8.3 + i * .12);
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  sc += `<circle cx="540" cy="1050" r="560" fill="${GREY}" opacity=".3"/>`;
  for (let i = 0; i < 3; i++) {
    const a = D.stagger(COST + .02, i, .14), y = 560 + i * 250, k = seg(t, a, a + .35);
    if (k <= 0) continue;
    const x = (i % 2 ? 1 : -1) * 760 * (1 - eo(k)) + D.settle(t, a + .35, 12, 2.4, 6);
    sc += `<g transform="translate(${f(x)} 0) rotate(${[-3, 2, -2][i]} 540 ${y + 110})"><rect x="120" y="${y}" width="840" height="220" rx="26" fill="#fff" stroke="${PEACH}" stroke-width="6"/>` + env(150, y + 30, 260, 160, { col: GREY, rib: PEACH, label: 'GIFT' }) + W.T('Salon next door', 440, y + 70, 34, GREY, { a: 'start', w: 800, ls: 0 }) + W.T('Bought ✓', 440, y + 132, 56, C.green, { a: 'start' }) + W.T('Emailed in seconds', 440, y + 184, 30, GREY, { a: 'start', w: 800, ls: 0 }) + `</g>`;
  }
  // next door's sales tally vs hers
  const [n, last] = Z.count(t, NEXT);
  sc += rise(seg(t, COST + .3, COST + .6), Z.chip(330, 1420, 'NEXT DOOR', n, last, t, { w: 460, h: 120, ns: 84, bg: '#fff', fg: INK }) + Z.chip(810, 1420, 'HER', 0, null, t, { w: 300, h: 120, ns: 84, bg: RED }), 80);
  // her, gutted, at the bottom
  sc += `<path d="M330 1920 Q340 1700 470 1680 L610 1680 Q740 1700 750 1920 Z" fill="${RED}" stroke="${INK}" stroke-width="7"/>`;
  sc += Ch.head(540 + D.settle(t, COST + .5, 8, 1.6, 3), 1600, t, { ...owner, mood: 'sad', s: 1.05 });
  sc += D.light(540, 1500, 560, .2);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.04, 540, 1200);
  s += S.head(t, COST + .05, 'So they bought | *next* *door’s.*', { col: '#fff', acc: PEACH, size: 96, y: 240 });
  return s;
}

// ---------- 10.15–14 FIX: her voucher page sells and emails vouchers by itself while she sleeps ----------
const SOLD = [10.6, 11.2, 11.8, 12.4];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  for (let i = 0; i < 9; i++) sc += `<rect x="${i * 130 + 30}" y="0" width="54" height="1480" fill="${PALE}" opacity=".7"/>`;
  sc += `<rect y="1480" width="1080" height="440" fill="${GREY}"/>`;
  sc += W.windowNight(80, 560, 260, 260, t, { frame: INK, sky: INK }) + snow(t, 82, 338, 565, 815, 8);
  sc += W.T('11:12 PM', 210, 900, 54, INK, { mono: 1, w: 700, ls: 0 });
  // bed: she's asleep
  sc += `<rect x="60" y="1260" width="560" height="220" rx="30" fill="${PEACH}" stroke="${INK}" stroke-width="6"/><rect x="60" y="1150" width="110" height="330" rx="20" fill="${INK}"/><rect x="180" y="1200" width="170" height="80" rx="30" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  sc += Ch.head(265, 1215, t, { ...owner, mood: 'sleep', s: .85, rot: -70 }) + `<path d="M300 1250 h320 v110 h-320 z" fill="${PEACH}" stroke="${INK}" stroke-width="6"/>` + Ch.zzz(440, 1170, t, INK, 1.0);
  // bedside table + phone lighting up with each sale
  sc += `<rect x="640" y="1330" width="380" height="150" rx="12" fill="${INK}"/>`;
  let inner = `<rect x="560" y="560" width="400" height="80" fill="${RED}"/>` + W.T('Your Salon · vouchers', 760, 612, 30, '#fff');
  SOLD.forEach((a, i) => { if (t < a) return; const y = 670 + i * 130; inner += rise(seg(t, a, a + .25), `<rect x="580" y="${y}" width="360" height="110" rx="20" fill="#fff"/><circle cx="625" cy="${y + 55}" r="24" fill="${C.green}"/>` + W.T('Voucher sold ✓', 665, y + 50, 30, INK, { a: 'start', w: 900, ls: 0 }) + W.T('emailed to buyer', 665, y + 86, 24, GREY, { a: 'start', w: 800, ls: 0 }), 50); });
  const py = 260 * (1 - eo(seg(t, FIX + .05, FIX + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(540, 500, 440, 800, inner, { demo: false, screen: '#3a3735' }) + `</g>`;
  const glow = SOLD.reduce((g, a) => g + (t >= a ? Math.exp(-(t - a) * 4) : 0), 0);
  sc += `<circle cx="760" cy="900" r="420" fill="${PEACH}" opacity="${f(.18 * clamp(glow))}"/>`;
  const [n, last] = Z.count(t, SOLD);
  sc += rise(seg(t, FIX + .4, FIX + .7), Z.chip(230, 1000, 'SOLD', n, last, t, { w: 320, h: 110, ns: 80, bg: C.green }), 60);
  sc += D.light(560, 1100, 640, .16);
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 560, 1100);
  s += S.head(t, FIX + .1, 'Now her vouchers sell | *while* *she* *sleeps.*', { col: INK, acc: RED, size: 76, y: 220 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PAPER, 0.4) + S.wipe(t, TURN, RED, 0.4) + S.wipe(t, COST, INK, 0.4) + S.wipe(t, FIX, PAPER, 0.45);
    s += V.endCard(t, END, 'paper', 'Comment GIFT', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
