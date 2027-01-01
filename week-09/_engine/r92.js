// WEEK-09 #2 · Thu 7 Jan · Tattoo artist · dog walker · florist · WINNER REMAKE (5 Dec "11 pm", several owners, same loss)
// Messages at night go unanswered (sheet rows 122, 11, 76, 53) · Comment REPLY
// Owners feel: a long day done, too tired to pick up the phone at 11 p.m.; by morning every one of those messages has
//  booked someone else. Exhausted, then gutted. Customers feel: they message when they're free (late), and book whoever
//  answers first.
// Story on paper: HOOK three owners stacked, each worn out at 11 p.m. while three messages land on their phone and each
//  turns to "✕ Booked elsewhere"; LOST TONIGHT 1→9 → STORY same three at 7 a.m., each shocked: "3 messages · all booked
//  elsewhere" → TURN a rival's chat answers at 11:02 p.m. in seconds, "Booked ✓"; the three owners big at the bottom,
//  gutted → COST nine customers stamped LOST → FIX 11 p.m. again, they sleep, their phones answer and book; "Booked while
//  they slept" 1→9.
// Generic names only. No price. Brand colours; green only for booked.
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
const BAND = 400, PH = 506;
const O = [
  { who: 'Tattoo artist', bg: RED, fg: '#fff', p: { hair: 'spiky', hairCol: HAIR.black, skin: SKIN[2], top: INK, bottom: INK, acc: { beard: true }, blinkPh: .2 },
    msg: ['Tattoo Saturday?', 'Book a consult?', 'Free this week?'], ok: ['Booked ✓ Sat 2 pm', 'Booked ✓ Tue 6 pm', 'Booked ✓ Thu 1 pm'] },
  { who: 'Dog walker', bg: PEACH, fg: INK, p: { hair: 'curly', hairCol: HAIR.brown, skin: SKIN[0], top: RED, bottom: INK, acc: { cap: INK }, blinkPh: .9 },
    msg: ['Walk tomorrow?', 'Free Monday 8 am?', 'Two dogs OK?'], ok: ['Booked ✓ Tue 8 am', 'Booked ✓ Mon 8 am', 'Booked ✓ Wed 9 am'] },
  { who: 'Florist', bg: PAPER, fg: INK, p: { hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[1], top: PEACH, bottom: INK, female: true, acc: { apron: INK }, blinkPh: 1.6 },
    msg: ['Flowers Friday?', 'Can you deliver?', 'Wedding flowers?'], ok: ['Booked ✓ Fri 10 am', 'Booked ✓ Sat 9 am', 'Booked ✓ Fri 2 pm'] },
];
// interleaved: owner, message index, time it's lost
const LOST = [[0, 0, .35], [1, 0, .6], [2, 0, .85], [0, 1, 1.2], [1, 1, 1.45], [2, 1, 1.7], [0, 2, 2.05], [1, 2, 2.3], [2, 2, 2.55]];
const BOOK = [[0, 0, 10.0], [1, 0, 10.25], [2, 0, 10.5], [0, 1, 10.75], [1, 1, 11.0], [2, 1, 11.25], [0, 2, 11.5], [1, 2, 11.75], [2, 2, 12.0]];

// one panel: room + window (night or day) + the owner big on the left
function room(i, t, o = {}) {
  const y0 = BAND + i * PH, c = O[i];
  let s = `<rect x="0" y="${y0}" width="1080" height="${PH}" fill="${c.bg}"/>`;
  s += `<rect x="40" y="${y0 + 40}" width="300" height="230" rx="16" fill="${o.day ? '#ffe2d6' : INK}" stroke="${INK}" stroke-width="6"/>`;
  s += o.day ? `<circle cx="120" cy="${y0 + 130}" r="44" fill="${PEACH}"/>` : `<circle cx="270" cy="${y0 + 110}" r="32" fill="${PAPER}"/><circle cx="286" cy="${y0 + 100}" r="30" fill="${INK}"/>`;
  s += `<path d="M190 ${y0 + 40} V${y0 + 270} M40 ${y0 + 155} H340" stroke="${INK}" stroke-width="6"/>`;
  // owner: head and chest, big
  const mood = o.mood || 'tired';
  s += Ch.person(230, y0 + 900, t + i * .7, { ...c.p, pose: o.pose || 'idle', mood, s: 1.5, headTilt: o.tilt || 0, sweat: o.sweat, look: o.look || [1, 0], acc: { ...c.p.acc, ...(o.phone ? { phone: '#fff' } : {}) } });
  if (i === 1) s += V.dog(110, y0 + PH - 8, t, { s: .8, col: '#e9d3b0', sleepy: !o.day }); // the dog walker's own dog on the floor
  s += W.T(c.who, 40, y0 + PH - 30, 38, c.fg === '#fff' ? '#fff' : INK, { a: 'start', ls: 0, op: i === 1 ? 0 : 1 });
  return s;
}
const panels = inner => inner + `<path d="M0 ${BAND + PH} H1080 M0 ${BAND + 2 * PH} H1080" stroke="${INK}" stroke-width="10"/>`;

// ---------- 0–3.0 HOOK ----------
function hook(t) {
  let sc = '';
  for (let i = 0; i < 3; i++) {
    const mine = LOST.filter(l => l[0] === i), last = mine.filter(l => t >= l[2]).pop();
    sc += room(i, t, { mood: mine.filter(l => t >= l[2]).length > 1 ? 'sad' : 'tired', tilt: 4 + (last ? D.settle(t, last[2], 7, 2, 4) : 0) });
    mine.forEach(([, j, L]) => {
      const a = L - .3, y = BAND + i * PH + 40 + j * 150; if (t < a) return;
      const gone = t >= L;
      sc += E.slideX(seg(t, a, a + .2), N.card(520, y, 520, 122, gone ? '✕ Booked elsewhere' : O[i].msg[j], { bg: gone ? INK : '#fff', fg: gone ? '#fff' : INK, size: 40 }), 160);
    });
  }
  sc = panels(sc);
  const [n, last] = Z.count(t, LOST.map(l => l[2]));
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.02, 540, 1160);
  s += `<rect y="0" width="1080" height="${BAND}" fill="${INK}"/>`;
  s += S.head(t, -2, '11 p.m. Three owners. | *Nine* *customers* *lost.*', { col: '#fff', acc: PEACH, size: 74, y: 36 });
  s += Z.chip(540, 322, 'LOST TONIGHT', n, last, t, { w: 520, h: 104, bg: RED, ls: 40, ns: 80 });
  return s;
}

// ---------- 3.0–5.95 STORY: 7 a.m., all nine booked elsewhere ----------
function story(t) {
  let sc = '';
  for (let i = 0; i < 3; i++) {
    const a = D.stagger(STORY + .35, i, .4);
    sc += room(i, t, { day: true, phone: true, pose: 'phoneIdle', mood: t > a + .2 ? 'shock' : 'sad', tilt: 10 + D.settle(t, a + .2, 8, 1.8, 3.5), sweat: t > a + .2, look: [1, .3] });
    const y = BAND + i * PH + 50;
    sc += E.slideX(seg(t, STORY + .05 + i * .08, STORY + .3 + i * .08), N.card(480, y, 560, 150, '3 messages|from last night', { bg: '#fff', fg: INK, size: 40 }), 200);
    sc += Z.stamp(770, y + 262, 'ALL BOOKED ELSEWHERE', seg(t, a, a + .25), { size: 40, rot: -4 });
  }
  sc = panels(sc);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.03, 540, 1160);
  s += `<rect y="0" width="1080" height="${BAND}" fill="${PEACH}"/>`;
  s += S.head(t, STORY + .05, 'By morning: | *all* *nine* *booked* *elsewhere.*', { col: INK, acc: '#fff', size: 72, y: 36 });
  s += Z.chip(540, 322, 'LOST TONIGHT', 9, null, t, { w: 520, h: 104, bg: RED, ls: 40, ns: 80 });
  return s;
}

// ---------- 5.95–7.8 TURN: someone else replies in seconds ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/><circle cx="540" cy="820" r="540" fill="#fff" opacity=".7"/>`;
  const x = 170, y = 340, w = 740, h = 780;
  let inner = `<rect x="${x + 22}" y="${y + 64}" width="${w - 44}" height="110" fill="${GREY}"/>` + W.T('Studio Down The Road', x + 56, y + 134, 40, '#fff', { a: 'start' }) + E.timeTag(x + w - 120, y + 132, '11:02', PEACH, 32);
  const rows = [['Tattoo Saturday?', 'in', TURN + .05], ['Yes! 2 pm is free.|Shall I book you?', 'out', TURN + .3, INK], ['Yes please', 'in', TURN + .55], ['Booked ✓ Sat 2 pm', 'out', TURN + .8, GREEN]];
  let yy = y + 210;
  rows.forEach(([txt, side, a, col]) => { const b = E.bubble(x + 50, yy, w - 100, txt, side, { size: 42, fill: col, fg: col ? '#fff' : INK }); inner += E.rise(seg(t, a, a + .22), b.svg, 40); yy += b.h + 34; });
  const sw = 760 * (1 - eo(seg(t, TURN, TURN + .35)));
  sc += `<g transform="translate(${f(sw)} 0)">` + W.phone(x, y, w, h, inner, { demo: false }) + `</g>`;
  // the three owners, big heads at the bottom, gutted
  sc += `<rect x="0" y="1300" width="1080" height="620" fill="${INK}"/>`;
  [[190, 0], [540, 1], [890, 2]].forEach(([hx, i]) => { const sp = TURN + 1.0 + i * .08; sc += Ch.person(hx, 2290, t + i, { ...O[i].p, pose: 'idle', mood: t > sp ? 'shock' : 'sad', s: 1.55, headTilt: D.settle(t, sp, 8, 1.8, 3.5), look: [0, -.5] }); });
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.03, 540, 900);
  s += `<rect y="0" width="1080" height="320" fill="${PALE}"/>`;
  s += S.head(t, TURN + .05, 'Someone else | *replied* *in* *seconds.*', { col: INK, acc: RED, size: 82, y: 70 });
  return s;
}

// ---------- 7.8–9.5 COST: nine customers stamped LOST ----------
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${RED}"/>`;
  const faces = [SKIN[0], SKIN[3], SKIN[1], SKIN[4], SKIN[2], SKIN[0], SKIN[1], SKIN[3], SKIN[2]], hairs = ['long', 'short', 'curly', 'afro', 'pony', 'buzz', 'bun', 'spiky', 'long'];
  for (let k = 0; k < 9; k++) {
    const cx = 220 + (k % 3) * 320, cy = 560 + Math.floor(k / 3) * 330, a = D.stagger(COST + .1, k, .09);
    sc += `<rect x="${cx - 140}" y="${cy - 140}" width="280" height="290" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
    sc += Ch.head(cx, cy, t + k, { hair: hairs[k], hairCol: [HAIR.brown, HAIR.black, HAIR.ginger, HAIR.black, HAIR.blond, HAIR.dark, HAIR.brown, HAIR.black, HAIR.grey][k], skin: faces[k], female: k % 2 === 0, mood: 'smile', s: .85, face: t > a ? -1 : 1 });
    sc += Z.stamp(cx, cy + 90, 'LOST', seg(t, a, a + .22), { size: 44, rot: -8 });
  }
  sc += `<rect x="0" y="1520" width="1080" height="400" fill="${INK}"/>`;
  [[190, 0], [540, 1], [890, 2]].forEach(([hx, i]) => sc += Ch.person(hx, 2330, t + i, { ...O[i].p, pose: 'idle', mood: 'sad', s: 1.4, headTilt: 6 }));
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.035, 540, 1000);
  s += `<rect y="0" width="1080" height="330" fill="${RED}"/>`;
  s += S.head(t, COST + .05, 'Nine customers. | *Gone.*', { col: '#fff', acc: INK, size: 100, y: 70 });
  return s;
}

// ---------- 9.5–12.6 FIX: 11 p.m. again; they sleep, the phones answer and book ----------
function fix(t) {
  let sc = '';
  for (let i = 0; i < 3; i++) {
    sc += room(i, t, { mood: t > FIX + .5 + i * .15 ? 'sleep' : 'tired', tilt: 14 });
    if (t > FIX + .6 + i * .15) sc += Ch.zzz(120, BAND + i * PH + 360, t, INK, .8);
    BOOK.filter(b => b[0] === i).forEach(([, j, a]) => { const y = BAND + i * PH + 40 + j * 150; sc += E.slideX(seg(t, a - .25, a), N.card(520, y, 520, 122, t >= a ? O[i].ok[j] : O[i].msg[j], { bg: t >= a ? GREEN : '#fff', fg: t >= a ? '#fff' : INK, stroke: INK, size: 40 }), 160); });
  }
  sc = panels(sc);
  const [n, last] = Z.count(t, BOOK.map(b => b[2]));
  let s = D.cam(sc, t, FIX, END, 1.0, 1.02, 540, 1160);
  s += `<rect y="0" width="1080" height="${BAND}" fill="${INK}"/>`;
  s += S.head(t, FIX + .05, '11 p.m. again. | *Every* *message* *booked.*', { col: '#fff', acc: PEACH, size: 72, y: 36 });
  if (n > 0) s += Z.chip(540, 322, 'BOOKED WHILE THEY SLEPT', n, last, t, { w: 760, h: 104, bg: GREEN, ls: 38, ns: 80 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PEACH, 0.3) + S.wipe(t, TURN, PALE, 0.35) + S.wipe(t, COST, RED, 0.35) + S.wipe(t, FIX, INK, 0.4);
    s += V.endCard(t, END, 'paper', 'Comment REPLY', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
