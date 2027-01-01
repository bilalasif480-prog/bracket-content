// WEEK-09 #4 · Mon 11 Jan · Lash technician · WINNER REMAKE (12 Dec nails no-shows) · January no-shows, no reminders
// (sheet rows 116, 117, 60, 29) · Comment REMIND
// Owner feels: first full Monday after the holidays, three sets of lashes laid out, bed ready, and nobody comes. Worried,
//  then gutted and a bit embarrassed to chase them. Customer feels: booked weeks ago before Christmas and simply forgot.
// Story on paper: HOOK she's big by her lash bed with tweezers; her board has three cards (9:00, 10:30, 12:00); as each
//  time comes the card is stamped NO SHOW and its lash tray is crossed out; CLIENTS LOST 1→3 → STORY she stays big, phone
//  in hand: "So sorry!! Totally forgot" ×3, facepalm → TURN the client's booking card buried under sticky notes
//  (Christmas, New Year, Back to work…) with no reminder ever sent; she watches from the front → COST her morning: three
//  empty slots, she sits on the bed → FIX the day before, reminders fly out by themselves to three phones: YES ✓, YES ✓,
//  "Can't make it" → the waiting list fills it; "Clients kept" 1→3.
// Generic names only. No price. Brand colours; green only for confirmed/kept.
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
const owner = { hair: 'pony', hairCol: HAIR.black, skin: SKIN[2], top: INK, bottom: INK, female: true, acc: { earrings: true }, blinkPh: .7 };
const LOST = [0.75, 1.6, 2.45];
const SLOT = [['9:00', 'Full set'], ['10:30', 'Infill'], ['12:00', 'Lash lift']];
const TWEEZ = { sa: 60, ea: 80, sb: -8, eb: 20 };

function studio(t) {
  let s = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  s += `<rect x="0" y="1500" width="1080" height="420" fill="#f7cdb9"/>`;
  // ring light behind her
  s += `<circle cx="300" cy="820" r="230" fill="none" stroke="#fff" stroke-width="40" opacity=".9"/><circle cx="300" cy="820" r="230" fill="none" stroke="${INK}" stroke-width="6"/><path d="M300 1050 V1500" stroke="${INK}" stroke-width="12"/>`;
  // lash bed in front
  s += `<rect x="-40" y="1560" width="760" height="120" rx="50" fill="${PAPER}" stroke="${INK}" stroke-width="7"/><rect x="-40" y="1540" width="200" height="60" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M80 1680 V1900 M620 1680 V1900" stroke="${INK}" stroke-width="16"/>`;
  return s;
}
function tech(t, o = {}) {
  const limbs = o.tweez ? TWEEZ : o.limbs;
  let s = Ch.person(o.x ?? 300, o.y ?? 2000, t, { ...owner, pose: o.pose || 'idle', limbs, mood: o.mood || 'sad', s: o.s ?? 1.95, headTilt: o.tilt || 0, sweat: o.sweat, look: o.look || [1, 0], acc: { ...owner.acc, ...(o.phone ? { phone: '#fff' } : {}) } });
  if (o.tweez) s += `<path d="M515 1235 L575 1150 M525 1242 L588 1162" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
  return s;
}
// her appointment board: 3 cards, each with a lash tray
function board(t, o = {}) {
  let s = `<rect x="560" y="470" width="490" height="1030" rx="26" fill="#fff" stroke="${INK}" stroke-width="7"/>` + W.T('TODAY · MON', 805, 540, 36, RED, { mono: 1, ls: 2 });
  SLOT.forEach(([tm, what], i) => {
    const y = 580 + i * 300, gone = o.lost ? t >= o.lost[i] : false, now = o.lost && !gone && (i === 0 || t >= o.lost[i - 1]);
    s += `<rect x="590" y="${y}" width="430" height="270" rx="20" fill="${now ? '#ffe9e1' : PAPER}" stroke="${now ? RED : MUTE}" stroke-width="${now ? 7 : 4}"/>`;
    s += W.T(tm, 620, y + 76, 56, INK, { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T(what, 620, y + 136, 42, GREY, { a: 'start', ls: 0 });
    s += N.lashes(805, y + 210, .9);
    if (o.lost) { const k = seg(t, o.lost[i], o.lost[i] + .25); s += Z.stamp(840, y + 130, 'NO SHOW', k, { size: 52, rot: -8 }); if (k > 0) s += `<path d="M700 ${y + 170} L910 ${y + 250} M910 ${y + 170} L700 ${y + 250}" stroke="${RED}" stroke-width="12" stroke-linecap="round" opacity="${f(k)}"/>`; }
  });
  return s;
}

// ---------- 0–3.0 HOOK ----------
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let sc = studio(t) + tech(t, { tweez: true, mood: n < 1 ? 'sad' : n < 3 ? 'shock' : 'sad', tilt: (n ? 10 : 4) + D.settle(t, last ?? 0, 8, 2, 4), sweat: n > 1, look: [1, -.2] });
  sc += board(t, { lost: LOST });
  // the time ticks over the board
  const tm = n >= 2 ? '12:00' : n >= 1 ? '10:30' : '9:00';
  sc += D.light(300, 1100, 560, .14);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.03, 420, 1150);
  s += `<rect y="0" width="1080" height="420" fill="${RED}"/>`;
  s += S.head(t, -2, 'She lost three clients | this morning. | *None* *of* *them* *came.*', { col: '#fff', acc: INK, size: 74, y: 30 });
  s += Z.chip(300, 1790, 'CLIENTS LOST', n, last, t, { w: 520, h: 124, bg: INK, ls: 42, ns: 92 });
  s += `<rect x="640" y="1728" width="360" height="124" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/>` + W.T('Now ' + tm, 820, 1812, 54, INK, { mono: 1, w: 700, ls: 0 });
  return s;
}

// ---------- 3.0–5.95 STORY: the texts arrive ----------
function story(t) {
  const lt = t - STORY;
  let sc = studio(t) + tech(t, { pose: lt > 1.9 ? 'facepalm' : 'phoneIdle', phone: lt <= 1.9, mood: lt < .9 ? 'sad' : 'shock', tilt: 10 + D.settle(t, STORY + 1.9, 8, 1.8, 3.5), sweat: true, look: [1, -.3] });
  const x = 540, y = 440, w = 510, h = 1000;
  let inner = `<rect x="${x + 22}" y="${y + 64}" width="${w - 44}" height="110" fill="${INK}"/>` + W.T('Messages', x + 56, y + 134, 40, '#fff', { a: 'start' });
  const msg = ['So sorry!!|Totally forgot', 'I forgot, can|I rebook?', 'Oh no, I|forgot, sorry!'];
  let yy = y + 210;
  msg.forEach((m, i) => { const a = D.stagger(STORY + .1, i, .38); const b = E.bubble(x + 44, yy, w - 88, m, 'in', { size: 48, fill: '#fff', stroke: INK }); inner += E.rise(seg(t, a, a + .22), b.svg + W.T(SLOT[i][0] + ' client', x + 60, yy + b.h + 40, 30, GREY, { a: 'start', ls: 0, w: 800 }), 50); yy += b.h + 96; });
  const py = 240 * (1 - eo(seg(t, STORY, STORY + .4)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(x, y, w, h, inner, { demo: false, screen: '#ecebea' }) + `</g>`;
  sc += D.light(300, 1100, 560, .18);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 360, 1150);
  s += `<rect y="0" width="1080" height="340" fill="${INK}"/>`;
  s += S.head(t, STORY + .05, 'Her phone: | *“Sorry,* *totally* *forgot!”*', { col: '#fff', acc: PEACH, size: 78, y: 70 });
  return s;
}

// ---------- 5.95–7.8 TURN: the booking buried under the holidays, no reminder ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/><circle cx="600" cy="860" r="560" fill="#fff"/>`;
  sc += `<g transform="rotate(-3 600 860)"><rect x="200" y="470" width="780" height="340" rx="24" fill="#fff" stroke="${INK}" stroke-width="8"/>` + W.T('Booked 14 Dec', 590, 560, 40, GREY, { ls: 0, w: 800 }) + W.T('Lashes · Mon 9:00', 590, 660, 64, INK, { ls: -2 }) + `</g>`;
  const notes = [['Christmas!', PEACH, 240, 520, -8], ['Presents', '#fff', 620, 480, 6], ['New Year', RED, 330, 690, 4], ['Back to work', PEACH, 560, 650, -5]];
  notes.forEach(([txt, col, x, y, r], i) => { const a = D.stagger(TURN + .15, i, .22), dr = D.drop(t, a, .28, 220); if (!dr) return;
    sc += `<g transform="translate(${x + 180} ${f(y + 100 + dr.y)}) rotate(${r + D.settle(t, a + .28, 4, 2.5, 5)})" opacity="${f(dr.op)}"><rect x="-190" y="-110" width="380" height="220" fill="${col}" stroke="${INK}" stroke-width="6"/>` + W.T(txt, 0, 18, 52, col === RED ? '#fff' : INK, { ls: -1 }) + `</g>`; });
  sc += E.rise(seg(t, TURN + 1.05, TURN + 1.3), N.card(260, 960, 680, 150, '✕ No reminder sent', { bg: RED, fg: '#fff', size: 54 }), 50);
  // her, big at the front left
  sc += `<rect x="0" y="1500" width="1080" height="420" fill="${INK}"/>`;
  sc += Ch.person(270, 2180, t, { ...owner, pose: 'idle', mood: t > TURN + 1.1 ? 'shock' : 'sad', s: 2.0, headTilt: D.settle(t, TURN + 1.1, 9, 1.8, 3.5), look: [1, -.5] });
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.035, 600, 900);
  s += `<rect y="0" width="1080" height="330" fill="${PAPER}"/>`;
  s += S.head(t, TURN + .05, 'No reminder. | *They* *forgot.*', { col: INK, acc: RED, size: 90, y: 60 });
  return s;
}

// ---------- 7.8–9.5 COST: three empty slots; she sits on the bed ----------
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  SLOT.forEach(([tm, what], i) => { const y = 420 + i * 250, a = D.stagger(COST + .1, i, .14);
    sc += `<rect x="560" y="${y}" width="470" height="210" rx="22" fill="${PAPER}"/>` + W.T(tm, 590, y + 80, 56, INK, { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T(what, 590, y + 150, 40, GREY, { a: 'start', ls: 0 }) + Z.stamp(870, y + 110, 'EMPTY', seg(t, a, a + .22), { size: 44, rot: -8 }); });
  sc += `<rect x="-40" y="1560" width="760" height="120" rx="50" fill="${PAPER}" stroke="#000" stroke-width="7"/><path d="M80 1680 V1920 M620 1680 V1920" stroke="${PAPER}" stroke-width="16"/>`;
  sc += Ch.person(300, 1600, t, { ...owner, pose: 'sit', mood: 'sad', s: 1.9, headTilt: 10 + D.settle(t, COST + .8, 6, 1.6, 3), look: [0, .5] });
  sc += D.light(300, 1250, 560, .2);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.035, 540, 1100);
  s += `<rect y="0" width="1080" height="330" fill="${INK}"/>`;
  s += S.head(t, COST + .05, 'Three clients. | *Gone.*', { col: '#fff', acc: PEACH, size: 100, y: 60 });
  s += Z.chip(790, 1250, 'Clients lost', 3, null, t, { w: 460, h: 130, bg: RED, ls: 42, ns: 96 });
  return s;
}

// ---------- 9.5–12.6 FIX: reminders fly out by themselves; every slot kept ----------
const KEPT = [10.35, 10.75, 11.75];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/><circle cx="540" cy="760" r="520" fill="#fff" opacity=".55"/>`;
  sc += N.card(200, 360, 680, 120, 'Sunday 6 pm · sent by itself', { bg: INK, fg: '#fff', size: 42 });
  const phones = [[70, 'YES ✓', GREEN, 10.35], [390, 'YES ✓', GREEN, 10.75], [710, 'Can’t|make it', GREY, 11.05]];
  phones.forEach(([x, rep, col, a], i) => {
    const y = 560, fly = seg(t, FIX + .02 + i * .1, FIX + .36 + i * .1);
    // the reminder flies out from the top card to each phone
    if (fly > 0 && fly < 1) sc += `<g transform="translate(${f(540 + (x + 150 - 540) * D.eio(fly))} ${f(480 + 160 * D.eio(fly))})">` + W.paperPlane(0, 0, 20, 1) + `</g>`;
    let inner = '';
    if (fly >= 1) inner += E.rise(seg(t, FIX + .36 + i * .1, FIX + .56 + i * .1), N.card(x + 30, y + 90, 240, 170, 'Lashes|tomorrow 9?', { size: 36, bg: '#ecebea', stroke: '#ecebea', sw: 1, rx: 22 }), 30);
    if (t >= a) inner += E.rise(seg(t, a, a + .2), N.card(x + 30, y + 290, 240, i === 2 ? 130 : 110, rep, { size: 38, bg: col, fg: '#fff', stroke: col, sw: 1, rx: 22 }), 30);
    if (i === 2 && t >= 11.45) inner += E.rise(seg(t, 11.45, 11.65), N.card(x + 30, y + 420, 240, 150, 'Waiting list:|taken ✓', { size: 34, bg: GREEN, fg: '#fff', stroke: GREEN, sw: 1, rx: 22 }), 30);
    sc += W.phone(x, y, 300, 640, inner, { demo: false });
  });
  // her, happy, at work
  sc += `<rect x="0" y="1300" width="1080" height="620" fill="${INK}"/>`;
  sc += Ch.person(280, 2200, t, { ...owner, pose: 'idle', limbs: t > 10.4 ? TWEEZ : {}, mood: t > 10.4 ? 'happy' : 'sad', s: 1.9, headTilt: 3 * Math.sin(t * 3) });
  const [n, last] = Z.count(t, KEPT);
  if (n > 0) sc += Z.chip(770, 1480, 'Clients kept', n + '/3', last, t, { w: 560, h: 136, bg: GREEN, ls: 42, ns: 80 });
  let s = D.cam(sc, t, FIX, END, 1.0, 1.03, 540, 1000);
  s += `<rect y="0" width="1080" height="330" fill="${PEACH}"/>`;
  s += S.head(t, FIX + .1, 'Reminders go out | *by* *themselves.*', { col: INK, acc: '#fff', size: 80, y: 70 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, INK, 0.3) + S.wipe(t, TURN, PAPER, 0.35) + S.wipe(t, COST, INK, 0.35) + S.wipe(t, FIX, PEACH, 0.4);
    s += V.endCard(t, END, 'peach', 'Comment REMIND', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
