// WEEK-09 #1 · Tue 5 Jan · Mobile car valeter · NEW (rule 9) · No website, only an old page (sheet rows 113, 124, 115, 41) · Comment SITE
// Owner feels: he's good at his job and the phone should be ringing after the holidays, but it isn't. Six people looked
//  for a valeter today and booked someone else. Worried, then gutted. Customer feels: wants the car done this week, finds
//  nothing to book, taps the one with a Book button.
// Story on paper: HOOK big, mid-wash beside a soapy car; on a customer's phone his name shows "No website" under a rival
//  with "Book online"; each tap goes to the rival: "✕ Booked elsewhere", a car drives off, CUSTOMERS LOST 1→6 → STORY he
//  stays big; all they find of him is an old page: "Last post 2 years ago", ✕ No prices, ✕ No times, ✕ No Book button →
//  TURN bright: the other valeter's page, one tap "Book a valet", "Booked ✓ Sat 10:00"; he watches from the front, shocked →
//  COST six customers' cars stamped LOST → FIX his own simple site: services + Book button; bookings land 1→6 while he
//  polishes a car, happy.
// Generic names only ("Your Valeting", "Other Valeting"). No price. Brand colours; green only for booked.
const { C, clamp, seg, eo, f } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const D = require('./dmotion');
const E = require('./w8');
const N = require('./w9');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 12.6;
const STORY = 3.0, TURN = 5.95, COST = 7.8, FIX = 9.5;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = N.PALE, MUTE = N.MUTE, GREY = N.GREY, GREEN = C.green;
const owner = { hair: 'short', hairCol: HAIR.dark, skin: SKIN[1], top: RED, bottom: INK, acc: { cap: INK }, blinkPh: .3, longSleeves: true };
const LOST = [0.45, 0.9, 1.35, 1.8, 2.25, 2.7];
const WASH = { sa: 70, ea: 40, sb: -8, eb: 20 }; // front arm out with the sponge

// street: peach house wall, garage door, ink road
function street(t) {
  let s = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  s += `<rect x="0" y="560" width="1080" height="1000" fill="#f59a7a"/>`;
  for (let y = 600; y < 1540; y += 70) s += `<path d="M0 ${y} H1080" stroke="${INK}" stroke-width="3" opacity=".08"/>`;
  s += `<rect x="40" y="820" width="460" height="740" rx="10" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>`;
  for (let y = 880; y < 1540; y += 80) s += `<path d="M60 ${y} H480" stroke="${MUTE}" stroke-width="5"/>`;
  s += `<rect x="0" y="1560" width="1080" height="360" fill="${INK}"/>`;
  for (let x = -40; x < 1120; x += 240) s += `<rect x="${f(x)}" y="1736" width="120" height="14" rx="7" fill="${PAPER}" opacity=".5"/>`;
  return s;
}
function washer(t, o = {}) {
  const x = o.x ?? 300, y = o.y ?? 1900, s = o.s ?? 2.0;
  const k = Math.sin(t * 9);
  const limbs = o.wash === false ? {} : { ...WASH, sa: WASH.sa + 14 * k, ea: WASH.ea - 10 * k };
  let g = Ch.person(x, y, t, { ...owner, pose: o.pose || 'idle', limbs, mood: o.mood || 'sad', s, headTilt: o.tilt || 0, sweat: o.sweat, look: o.look });
  return g;
}

// the customer's phone: a search, his name with "No website" under a rival with "Book online"
function searchPhone(t, x, y, w, h, o = {}) {
  let inner = `<rect x="${x + 22}" y="${y + 64}" width="${w - 44}" height="120" fill="${INK}"/>` + W.T('car valeter near me', x + 56, y + 142, 36, '#fff', { a: 'start', ls: 0, w: 800 });
  const ry1 = y + 220, ry2 = y + 470;
  inner += `<rect x="${x + 40}" y="${ry1}" width="${w - 80}" height="220" rx="22" fill="${PAPER}"/>` + W.T('Other Valeting', x + 70, ry1 + 66, 42, INK, { a: 'start', ls: -1 }) + E.stars(x + 86, ry1 + 112, 5, 18);
  inner += `<rect x="${x + 70}" y="${ry1 + 138}" width="300" height="62" rx="31" fill="${(o.lost || []).some(L => t > L - .3 && t < L) ? '#137a4c' : GREEN}"/>` + W.T('Book online', x + 220, ry1 + 181, 34, '#fff', { ls: 0 });
  inner += `<rect x="${x + 40}" y="${ry2}" width="${w - 80}" height="200" rx="22" fill="#fff" stroke="${MUTE}" stroke-width="4"/>` + W.T('Your Valeting', x + 70, ry2 + 72, 42, INK, { a: 'start', ls: -1 });
  inner += `<rect x="${x + 60}" y="${ry2 + 100}" width="330" height="74" rx="37" fill="#fde0d9" stroke="${RED}" stroke-width="4"/>` + W.T('✕ No website', x + 225, ry2 + 151, 40, RED, { ls: 0 });
  // each loss: a thumb taps "Book online", then the red card
  (o.lost || []).forEach(L => {
    const a = L - .34, k = seg(t, a, a + .2);
    if (t > a && t < L + .05) inner += `<circle cx="${x + 220}" cy="${ry1 + 170}" r="${f(30 + 50 * k)}" fill="none" stroke="${INK}" stroke-width="7" opacity="${f(1 - k)}"/>`;
  });
  return W.phone(x, y, w, h, inner, { demo: false });
}

// ---------- 0–3.0 HOOK ----------
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let sc = street(t);
  // the car he's washing, behind him
  sc += V.car(330, 1600, PAPER, t, { s: 1.45 }) + N.bubbles(330, 1380, t, 7, 420);
  sc += washer(t, { mood: n < 2 ? 'sad' : 'shock', tilt: 6 + D.settle(t, last ?? 0, 7, 2, 4), sweat: n > 2, look: [1, 0] });
  sc += N.sponge(545 + Math.sin(t * 9) * 16, 1290 - Math.sin(t * 9) * 10, -10);
  // customers' cars leave, one per loss, with a red ✕
  LOST.forEach(L => { const k = seg(t, L, L + .7); if (k <= 0 || k >= 1) return; const x = 640 + 700 * D.eio(k); sc += V.car(x, 1860, MUTE, t, { s: .7, moving: true }) + N.xTag(x + 10, 1660, seg(t, L, L + .2), '✕', 44); });
  // phone + thumb
  const py = 0;
  sc += searchPhone(t, 560, 380 + py, 490, 760, { lost: LOST });
  // the red card over the phone after each tap
  LOST.forEach(L => { if (t < L || t > L + .42) return; const k = seg(t, L, L + .16), out = seg(t, L + .3, L + .42);
    sc += `<g opacity="${f(1 - out)}">` + E.rise(k, N.card(540, 900, 520, 140, '✕ Booked elsewhere', { bg: RED, fg: '#fff', size: 48 }), 50) + `</g>`; });
  sc += Z.chip(790, 1240, 'CUSTOMERS LOST', n, last, t, { w: 540, h: 128, bg: INK, ls: 38, ns: 96 });
  sc += D.light(300, 1100, 560, .16);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.035, 420, 1150);
  s += `<rect y="0" width="1080" height="350" fill="${PAPER}"/><rect y="350" width="1080" height="10" fill="${INK}" opacity=".15"/>`;
  s += S.head(t, -2, 'He lost six customers | today. *No* *website.*', { col: INK, acc: RED, size: 80, y: 60 });
  return s;
}

// ---------- 3.0–5.95 STORY: all they find is an old page ----------
function story(t) {
  const lt = t - STORY;
  let sc = street(t) + V.car(330, 1600, PAPER, t, { s: 1.45 });
  sc += washer(t, { wash: false, mood: lt < 1.2 ? 'sad' : 'shock', tilt: 10 + D.settle(t, STORY + 1.2, 8, 1.8, 3.5), sweat: true, look: [1, -.3] });
  // the old page, big
  const x = 520, y = 400, w = 530, h = 1120;
  let inner = `<rect x="${x + 22}" y="${y + 64}" width="${w - 44}" height="110" fill="${MUTE}"/>` + W.T('Your Valeting', x + 56, y + 136, 40, '#fff', { a: 'start' });
  inner += `<rect x="${x + 50}" y="${y + 200}" width="${w - 100}" height="230" rx="16" fill="#d9d4cf"/>` + W.T('Old page', x + w / 2, y + 330, 44, GREY);
  inner += W.cobweb(x + 50, y + 200, 120, eo(seg(t, STORY + .2, STORY + .8)));
  inner += E.rise(seg(t, STORY + .25, STORY + .5), `<rect x="${x + 50}" y="${y + 460}" width="${w - 100}" height="92" rx="18" fill="${INK}"/>` + W.T('Last post: 2 years ago', x + w / 2, y + 520, 36, '#fff', { ls: 0 }), 40);
  ['✕ No prices', '✕ No times', '✕ No Book button'].forEach((m, i) => {
    const a = D.stagger(STORY + .5, i, .38), k = seg(t, a, a + .22);
    inner += E.rise(k, N.card(x + 46, y + 590 + i * 150, w - 92, 122, m, { bg: '#fff', fg: RED, size: 44, stroke: RED, sw: 6, a: 'start' }), 50);
  });
  const py = 240 * (1 - eo(seg(t, STORY, STORY + .4)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(x, y, w, h, inner, { demo: false }) + `</g>`;
  sc += D.light(300, 1100, 560, .2);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 360, 1150);
  s += `<rect y="0" width="1080" height="340" fill="${RED}"/>`;
  s += S.head(t, STORY + .05, 'All they found: | *an* *old* *page.*', { col: '#fff', acc: INK, size: 82, y: 80 });
  return s;
}

// ---------- 5.95–7.8 TURN: the other valeter, one tap, booked ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/><circle cx="700" cy="820" r="560" fill="#fff" opacity=".7"/>`;
  const x = 430, y = 360, w = 600, h = 940;
  let inner = `<rect x="${x + 22}" y="${y + 64}" width="${w - 44}" height="120" fill="${INK}"/>` + W.T('Other Valeting', x + 56, y + 142, 42, '#fff', { a: 'start' });
  inner += `<rect x="${x + 50}" y="${y + 210}" width="${w - 100}" height="200" rx="18" fill="${PEACH}"/>` + V.car(x + w / 2, y + 380, '#fff', t, { s: .55 });
  ['Full valet', 'Inside and out', 'Wash and wax'].forEach((m, i) => inner += W.T('✓ ' + m, x + 60, y + 480 + i * 62, 36, INK, { a: 'start', ls: 0, w: 800 }));
  const tap = TURN + .55, booked = TURN + .8;
  const bk = t >= booked;
  inner += `<rect x="${x + 50}" y="${y + 690}" width="${w - 100}" height="130" rx="65" fill="${bk ? GREEN : RED}"/>` + W.T(bk ? 'Booked ✓ Sat 10:00' : 'Book a valet', x + w / 2, y + 772, 46, '#fff', { ls: -1 });
  inner += E.ring(x + w / 2, y + 755, seg(t, tap, tap + .3));
  const sw = 700 * (1 - eo(seg(t, TURN, TURN + .35)));
  sc += `<g transform="translate(${f(sw)} 0)">` + W.phone(x, y, w, h, inner, { demo: false });
  if (t > TURN + .2 && t < tap + .15) { const w2 = D.wind(t, TURN + .2, tap, .18); sc += E.thumb(x + w / 2 + 80, y + 760 + 260 * (1 - w2), -20); }
  sc += `</g>`;
  if (bk) sc += E.rise(seg(t, booked + .05, booked + .3), N.card(440, 1330, 580, 120, '✕ Not booked with him', { bg: RED, fg: '#fff', size: 44 }), 40);
  // him, big at the front left, shocked
  sc += `<rect x="0" y="1560" width="1080" height="360" fill="${INK}"/>`;
  sc += Ch.person(250, 2120, t, { ...owner, pose: 'idle', mood: t > booked ? 'shock' : 'sad', s: 1.95, headTilt: D.settle(t, booked, 9, 1.8, 3.5), look: [1, -.4] });
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.035, 540, 1000);
  s += `<rect y="0" width="1080" height="330" fill="${PALE}"/>`;
  s += S.head(t, TURN + .05, 'Someone else? | *Booked* *in* *one* *tap.*', { col: INK, acc: RED, size: 80, y: 80 });
  return s;
}

// ---------- 7.8–9.5 COST: six customers' cars stamped LOST ----------
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${RED}"/>`;
  const P = [[660, 760], [920, 760], [660, 1060], [920, 1060], [660, 1360], [920, 1360]];
  P.forEach(([x, y], i) => {
    const a = D.stagger(COST + .1, i, .12);
    sc += `<rect x="${x - 122}" y="${y - 200}" width="244" height="240" rx="24" fill="#fff" stroke="${INK}" stroke-width="6"/>` + V.car(x, y, MUTE, t, { s: .5 });
    sc += Z.stamp(x, y - 80, 'LOST', seg(t, a, a + .25), { size: 46, rot: -8 });
  });
  sc += `<rect x="0" y="1600" width="1080" height="320" fill="${INK}"/>`;
  sc += Ch.person(250, 2080, t, { ...owner, pose: 'idle', mood: 'sad', s: 1.85, headTilt: 8 + D.settle(t, COST + .8, 6, 1.6, 3) });
  sc += D.light(260, 1250, 520, .2);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.04, 540, 1100);
  s += `<rect y="0" width="1080" height="330" fill="${RED}"/>`;
  s += S.head(t, COST + .05, 'Six customers. | *Gone.*', { col: '#fff', acc: INK, size: 100, y: 70 });
  s += Z.chip(720, 1770, 'Lost today', 6, null, t, { w: 560, h: 136, bg: INK, ls: 44, ns: 100 });
  return s;
}

// ---------- 9.5–12.6 FIX: his own site takes the bookings while he polishes ----------
const BK = [10.1, 10.45, 10.8, 11.15, 11.5, 11.85];
const SLOTS = ['Sat 9:00', 'Sat 11:00', 'Sat 1:00', 'Sun 10:00', 'Sun 12:00', 'Mon 9:00'];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/><circle cx="540" cy="820" r="560" fill="#fff"/>`;
  const x = 190, y = 340, w = 700, h = 880;
  let inner = `<rect x="${x + 22}" y="${y + 64}" width="${w - 44}" height="120" fill="${RED}"/>` + W.T('Your Valeting', x + 56, y + 144, 46, '#fff', { a: 'start' });
  ['Full valet', 'Inside and out', 'Wash and wax'].forEach((m, i) => inner += W.T('✓ ' + m, x + 60, y + 250 + i * 60, 38, INK, { a: 'start', ls: 0, w: 800 }));
  inner += `<rect x="${x + 50}" y="${y + 420}" width="${w - 100}" height="110" rx="55" fill="${INK}"/>` + W.T('Book a valet', x + w / 2, y + 492, 46, '#fff');
  const [n, last] = Z.count(t, BK);
  BK.forEach((a, i) => { if (i < n - 3) return; const row = i - Math.max(0, n - 3); inner += E.rise(seg(t, a, a + .22), `<rect x="${x + 50}" y="${y + 550 + row * 92}" width="${w - 100}" height="84" rx="20" fill="#e3f5ec"/>` + W.T('Booked ✓ ' + SLOTS[i], x + 80, y + 606 + row * 92, 38, GREEN, { a: 'start', ls: 0 }), 40); });
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(x, y, w, h, inner, { demo: false }) + `</g>`;
  // him, happy, polishing
  sc += `<rect x="0" y="1560" width="1080" height="360" fill="${INK}"/>`;
  sc += V.car(700, 1900, PEACH, t, { s: 1.1 }) + N.bubbles(700, 1700, t, 6, 360);
  const k = Math.sin(t * 9);
  sc += Ch.person(260, 2120, t, { ...owner, pose: 'idle', limbs: { ...WASH, sa: WASH.sa + 14 * k, ea: WASH.ea - 10 * k }, mood: t > 10.3 ? 'happy' : 'sad', s: 1.95, headTilt: 3 * Math.sin(t * 3) });
  sc += N.sponge(500 + k * 16, 1560 - k * 10, -10);
  sc += Z.chip(770, 1300, 'Booked online', Math.max(1, n), last, t, { w: 520, h: 128, bg: GREEN, ls: 42, ns: 96 });
  let s = D.cam(sc, t, FIX, END, 1.0, 1.035, 540, 1000);
  s += `<rect y="0" width="1080" height="320" fill="${PAPER}"/>`;
  s += S.head(t, FIX + .1, 'His own site | *takes* *the* *bookings.*', { col: INK, acc: RED, size: 80, y: 80 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, RED, 0.3) + S.wipe(t, TURN, PALE, 0.35) + S.wipe(t, COST, RED, 0.35) + S.wipe(t, FIX, PAPER, 0.4);
    s += V.endCard(t, END, 'red', 'Comment SITE', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
