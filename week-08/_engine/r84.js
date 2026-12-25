// WEEK-08 #4 · Mon 4 Jan · Driving instructor · WINNER REMAKE (12 Dec nails "Saturday, 10 a.m. Her best slot… empty. Again.")
// January no-shows: pupils booked weeks ago and forgot, nobody reminded them (sheet rows 95, 96, 60) · Comment REMIND
// Owner feels: parked outside house after house on the first Monday back, watching the clock, and nobody comes out. Each
//  empty lesson is a morning's work gone. Frustrated, then gutted. Pupil feels: booked before Christmas, totally forgot,
//  embarrassed when they see the time.
// Story on paper: HOOK he's big by his car outside a pupil's house; the clock runs 9:00, nobody comes out, NO SHOW; the
//  next house, 10:00, NO SHOW; 11:00, NO SHOW; "Lessons lost" 1→3 → STORY he stays big, calls, no answer, then the
//  "sorry, totally forgot" texts land → TURN the pupil's chat: booked three weeks ago, then Christmas and New Year scroll
//  past and nothing since → COST his Monday: three lessons crossed out → FIX the day before, a reminder goes out by itself,
//  "Reply YES"; two YES, one can't, the slot goes to the waiting list and is filled; "Lessons kept" 3 of 3.
// No price. Generic names only. Brand colours; green only for done/kept.
const { C, clamp, seg, eo, f } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const D = require('./dmotion');
const E = require('./w8');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 12.6;
const STORY = 3.0, TURN = 5.95, COST = 7.8, FIX = 9.5;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = E.PALE, MUTE = E.MUTE, GREY = E.GREY, GREEN = C.green;
const owner = { hair: 'short', hairCol: HAIR.brown, skin: SKIN[2], top: RED, bottom: INK, collar: true, blinkPh: .7 };
const LOST = [0.85, 1.75, 2.65];
const HOUSE = [{ n: '12', door: INK, wall: PAPER, h: 9 }, { n: '47', door: RED, wall: PALE, h: 10 }, { n: '8', door: GREY, wall: '#fff', h: 11 }];

function house(x, o, stampK) {
  let s = `<rect x="${x}" y="380" width="620" height="940" fill="${o.wall}" stroke="${INK}" stroke-width="6"/><path d="M${x - 30} 400 L${x + 310} 250 L${x + 650} 400 Z" fill="${INK}"/>`;
  s += `<rect x="${x + 60}" y="470" width="200" height="200" fill="${GREY}" opacity=".35" stroke="${INK}" stroke-width="5"/><rect x="${x + 360}" y="470" width="200" height="200" fill="${GREY}" opacity=".35" stroke="${INK}" stroke-width="5"/>`;
  s += `<rect x="${x + 220}" y="820" width="180" height="500" rx="8" fill="${o.door}" stroke="${INK}" stroke-width="6"/><circle cx="${x + 370}" cy="1080" r="12" fill="${PEACH}"/>`;
  s += `<rect x="${x + 250}" y="760" width="120" height="50" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T(o.n, x + 310, 798, 36, INK, { ls: 0 });
  if (stampK > 0) s += Z.stamp(x + 310, 1000, 'NO SHOW', stampK, { size: 64, rot: -10 });
  return s;
}
// his car with a roof sign
function lcar(x, y, t, o = {}) {
  let s = V.car(x, y, PAPER, t, { s: o.s || 1.05, moving: o.moving });
  const sc = o.s || 1.05;
  s += `<rect x="${f(x - 70 * sc)}" y="${f(y - 250 * sc)}" width="${f(140 * sc)}" height="${f(60 * sc)}" rx="10" fill="${RED}" stroke="${INK}" stroke-width="5"/>` + W.T('L', x, y - 202 * sc, 46 * sc, '#fff', { ls: 0 });
  return s;
}
function sky(t) { return `<rect width="1080" height="1920" fill="${PEACH}"/><rect x="0" y="1320" width="1080" height="600" fill="${INK}"/><rect x="0" y="1320" width="1080" height="14" fill="${MUTE}"/>`; }

// ---------- 0–3.0 HOOK ----------
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let sc = sky(t);
  // houses slide past: each one shown for its hour, stamped NO SHOW, then the next slides in
  HOUSE.forEach((h, i) => {
    const inA = i === 0 ? -1 : LOST[i - 1] + .38, outA = LOST[i] + .38;
    if (t < inA - .01 || (i < 2 && t > outA + .25)) return;
    let x = 440;
    if (i > 0 && t < inA + .25) x = 440 + 700 * (1 - eo(seg(t, inA, inA + .25)));
    if (i < 2 && t > outA) x = 440 - 900 * eo(seg(t, outA, outA + .25));
    sc += house(x, h, t >= LOST[i] ? seg(t, LOST[i], LOST[i] + .22) : 0);
  });
  // the clock above him: runs fast to each hour
  const B0 = LOST[0] + .38, B1 = LOST[1] + .38, hh = t < B0 ? 9 : t < B1 ? 10 : 11, k = t < B0 ? t / B0 : t < B1 ? (t - B0) / .9 : (t - B1) / .9;
  const mm = Math.min(15, Math.floor(clamp(k) * 15));
  sc += `<rect x="40" y="400" width="360" height="190" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/>` + V.clock(130, 495, 70, hh, mm) + W.T(`${hh}:${String(mm).padStart(2, '0')}`, 300, 520, 64, RED, { mono: 1, w: 700, ls: 0 });
  sc += lcar(620, 1560, t);
  // him, big, by the car: checks his watch, worried; head snaps to the door at each NO SHOW
  const look = last == null ? 0 : D.settle(t, last, 9, 1.8, 3.5);
  sc += Ch.person(250, 2010, t, { ...owner, pose: 'idle', mood: n < 1 ? 'sad' : n < 3 ? 'grumpy' : 'shock', s: 2.05, headTilt: 6 + look, sweat: n > 1 });
  sc += D.light(300, 1300, 620, .2);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.04, 400, 1300);
  s += `<rect y="0" width="1080" height="360" fill="${PAPER}"/>`;
  s += S.head(t, -2, 'He lost three lessons | *this* *morning.*', { col: INK, acc: RED, size: 86, y: 70 });
  s += Z.chip(680, 1830, 'Lessons lost', n, last, t, { w: 560, h: 132, bg: RED, ls: 44, ns: 100 });
  return s;
}

// ---------- 3.0–5.95 STORY: he calls, no answer; then the "sorry, forgot" texts land ----------
function story(t) {
  const lt = t - STORY;
  let sc = sky(t) + house(440, HOUSE[2], 1) + lcar(620, 1560, t);
  let inner = `<rect x="472" y="420" width="540" height="104" fill="${INK}"/>` + W.T('Pupils', 500, 488, 40, '#fff', { a: 'start' });
  // first: calling, no answer
  inner += E.rise(seg(t, STORY + .15, STORY + .4), `<rect x="494" y="550" width="496" height="110" rx="22" fill="${PAPER}"/>` + W.T(lt < .35 ? 'Calling…' : 'No answer', 742, 622, 42, lt < .35 ? GREY : RED, { ls: -.5 }), 40);
  const txt = ['Sorry!! Totally forgot', 'Oh no, was that today?', 'Forgot, so sorry'];
  let y = 690;
  txt.forEach((m, i) => { const a = STORY + .4 + i * .36; const b = E.bubble(494, y, 496, m, 'in', { size: 32 }); inner += E.rise(seg(t, a, a + .22), b.svg + E.timeTag(500 + 8, y + b.h + 30, ['9:41', '10:38', '11:35'][i], MUTE, 22).replace('text-anchor="middle"', 'text-anchor="start"'), 40); y += b.h + 50; });
  const py = 260 * (1 - eo(seg(t, STORY, STORY + .4)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(450, 350, 584, 760, inner, { demo: false }) + `</g>`;
  sc += Ch.person(250, 2010, t, { ...owner, pose: lt > 2.3 ? 'facepalm' : 'idle', limbs: lt > 2.3 ? undefined : { sa: 160, ea: 150 }, mood: lt < 1.5 ? 'grumpy' : 'shock', s: 2.05, headTilt: -4 + D.settle(t, STORY + 1.0, 8, 1.6, 3), acc: lt > 2.3 ? {} : { phone: '#3a3735' } });
  sc += D.light(260, 1300, 600, .22);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 540, 1200);
  s += `<rect y="0" width="1080" height="330" fill="${INK}"/>`;
  s += S.head(t, STORY + .05, 'Then the texts: | *"Sorry,* *I* *forgot."*', { col: '#fff', acc: PEACH, size: 84, y: 70 });
  return s;
}

// ---------- 5.95–7.8 TURN: booked weeks ago; Christmas and New Year scroll past; nothing since ----------
function tree(x, y) { return `<path d="M${x} ${y - 70} L${x - 50} ${y + 10} H${x + 50} Z M${x} ${y - 30} L${x - 60} ${y + 50} H${x + 60} Z" fill="${INK}"/><rect x="${x - 10}" y="${y + 50}" width="20" height="24" fill="${GREY}"/>`; }
function burst(x, y, col) { let s = ''; for (let i = 0; i < 10; i++) { const a = i * 36 * Math.PI / 180; s += `<path d="M${f(x + Math.cos(a) * 16)} ${f(y + Math.sin(a) * 16)} L${f(x + Math.cos(a) * 52)} ${f(y + Math.sin(a) * 52)}" stroke="${col}" stroke-width="8" stroke-linecap="round"/>`; } return s; }
function turn(t) {
  const lt = t - TURN;
  let sc = `<rect width="1080" height="1920" fill="${INK}"/><circle cx="540" cy="950" r="560" fill="${GREY}" opacity=".4"/>`;
  // the chat scrolls up as the weeks pass
  const scroll = 400 * eo(seg(t, TURN + .75, TURN + 1.55));
  let ch = `<g transform="translate(0 ${f(-scroll)})">`;
  ch += E.timeTag(540, 600, '3 WEEKS AGO', MUTE, 26);
  ch += E.bubble(250, 630, 580, 'Lesson Mon 4th, 9 a.m.?', 'in', { size: 36 }).svg + E.bubble(250, 740, 580, 'Booked ✓', 'out', { size: 36, fill: INK }).svg;
  ch += `<rect x="260" y="900" width="560" height="200" rx="24" fill="${PAPER}"/>` + tree(400, 990) + W.T('Christmas', 640, 1016, 44, INK, { ls: -.5 });
  ch += `<rect x="260" y="1140" width="560" height="200" rx="24" fill="${PALE}"/>` + burst(400, 1240, RED) + burst(450, 1200, PEACH) + W.T('New Year', 650, 1256, 44, RED, { ls: -.5 });
  ch += `<rect x="260" y="1380" width="560" height="200" rx="24" fill="${PAPER}"/>` + W.T('No reminder.', 540, 1470, 54, RED, { ls: -1 }) + W.T('Nothing since.', 540, 1530, 36, GREY, { ls: 0 });
  ch += `</g>`;
  let inner = ch + `<rect x="222" y="404" width="636" height="110" fill="${GREY}"/>` + W.T('Your pupil\'s phone', 246, 474, 38, '#fff', { a: 'start' });
  const sw = 760 * (1 - eo(seg(t, TURN, TURN + .35)));
  sc += `<g transform="translate(${f(sw)} 0)">` + W.phone(200, 340, 680, 940, inner, { demo: false }) + `</g>`;
  // him, big at the bottom by his car, still waiting
  sc += `<rect x="0" y="1340" width="1080" height="580" fill="${PEACH}"/>`;
  sc += Ch.person(220, 2230, t, { ...owner, pose: 'idle', mood: lt > 1.4 ? 'shock' : 'sad', s: 1.7, headTilt: D.settle(t, TURN + 1.4, 8, 1.8, 3.5) });
  sc += lcar(780, 1760, t, { s: .8 });
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.04, 540, 900);
  s += S.head(t, TURN + .05, 'Booked weeks ago. | *Nobody* *reminded* *them.*', { col: '#fff', acc: PEACH, size: 74, y: 100 });
  return s;
}

// ---------- 7.8–9.5 COST: his Monday: three lessons crossed out ----------
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  sc += `<g transform="rotate(2 620 980)"><rect x="380" y="430" width="640" height="1060" rx="24" fill="#fff" stroke="${INK}" stroke-width="8"/><rect x="380" y="430" width="640" height="110" rx="24" fill="${RED}"/>` + W.T('MONDAY 4 JAN', 700, 502, 40, '#fff', { ls: 2 });
  ['9:00', '10:00', '11:00'].forEach((h, i) => {
    const y = 600 + i * 270, a = D.stagger(COST + .15, i, .2), k = seg(t, a, a + .25);
    sc += `<rect x="420" y="${y}" width="560" height="220" rx="20" fill="${PAPER}"/>` + W.T(h, 450, y + 90, 50, INK, { a: 'start', mono: 1, w: 700 }) + W.T('Lesson', 450, y + 160, 40, GREY, { a: 'start', ls: 0 });
    if (k > 0) sc += `<path d="M430 ${y + 110} L${f(430 + 540 * eo(k))} ${y + 110}" stroke="${RED}" stroke-width="16" stroke-linecap="round"/>` + Z.stamp(830, y + 110, 'NO SHOW', k, { size: 40, rot: -8 });
  });
  sc += `</g>`;
  sc += Ch.person(220, 1900, t, { ...owner, pose: 'idle', mood: 'sad', s: 1.75, headTilt: 8 + D.settle(t, COST + .8, 5, 1.6, 3) });
  sc += D.light(300, 1100, 560, .22);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.04, 540, 1100);
  s += `<rect y="0" width="1080" height="360" fill="${PALE}"/>`;
  s += S.head(t, COST + .05, 'Three lessons. | *Gone.*', { col: INK, acc: RED, size: 100, y: 110 });
  s += Z.chip(660, 1800, 'Lessons lost', 3, null, t, { w: 560, h: 132, bg: INK, ls: 44, ns: 100 });
  return s;
}

// ---------- 9.5–12.6 FIX: the day before, a reminder goes out by itself; two YES, one can't, refilled ----------
const KEPT = [10.35, 10.75, 11.55];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/><circle cx="540" cy="900" r="560" fill="${PALE}" opacity=".8"/>`;
  let inner = `<rect x="222" y="404" width="636" height="104" fill="${INK}"/>` + W.T('Sunday, 6 p.m.', 246, 472, 40, '#fff', { a: 'start' }) + E.timeTag(780, 470, 'by itself', PEACH, 24);
  const r1 = E.bubble(250, 536, 580, 'Lesson tomorrow 9:00.|Reply YES to confirm.', 'out', { size: 32, fill: INK });
  inner += E.rise(seg(t, FIX + .12, FIX + .37), r1.svg, 40);
  let y = 536 + r1.h + 20;
  const rows = [['YES ✓  (9:00)', 'in', KEPT[0] - .2], ['YES ✓  (10:00)', 'in', KEPT[1] - .2], ['Can\'t make it, sorry', 'in', 11.0], ['11:00 offered to your|waiting list: filled ✓', 'out', KEPT[2] - .2, GREEN]];
  rows.forEach(([m, side, a, col]) => { const b = E.bubble(250, y, 580, m, side, { size: 32, fill: col, fg: col ? '#fff' : INK }); inner += E.rise(seg(t, a, a + .22), b.svg, 40); y += b.h + 16; });
  const [n, last] = Z.count(t, KEPT);
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<rect x="250" y="1080" width="580" height="110" rx="24" fill="#e3f5ec"/>` + W.T('Lessons kept', 470, 1150, 40, GREEN, { ls: 0 });
  inner += `<g transform="translate(720 1136) scale(${f(bump)})">` + W.T(`${n} of 3`, 0, 14, 56, GREEN, { ls: -1 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(200, 340, 680, 900, inner, { demo: false }) + `</g>`;
  sc += `<rect x="0" y="1340" width="1080" height="580" fill="${INK}"/>`;
  sc += lcar(760, 1760, t, { s: .85 });
  sc += Ch.person(220, 2230, t, { ...owner, pose: t > 11.9 ? 'thumbs' : 'idle', mood: t > 10.5 ? 'happy' : 'sad', s: 1.7 });
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += `<rect y="0" width="1080" height="320" fill="${PAPER}"/>`;
  s += S.head(t, FIX + .1, 'A reminder goes out | *the* *day* *before.*', { col: INK, acc: RED, size: 80, y: 100 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, INK, 0.3) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, COST, PALE, 0.35) + S.wipe(t, FIX, PAPER, 0.4);
    s += V.endCard(t, END, 'dark', 'Comment REMIND', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
