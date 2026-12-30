// WEEK-08 #2 · Thu 31 Dec · Barber · WINNER REMAKE (4 Dec salon "She lost five bookings today. With her hands full of hair dye.")
// New Year's Eve: booking messages go unanswered while his hands are full (sheet rows 11, 80, 97, 109) · Comment REPLY
// Owner feels: the busiest day of the year, clippers in one hand, comb in the other, and he can hear his phone buzzing and
//  can't touch it. Every buzz is a booking walking away. Frantic, then gutted. Customer feels: wants a cut before tonight,
//  messages, hears nothing, books whoever answers first.
// Story on paper: HOOK he's big, cutting; his phone on the shelf buzzes; "Cut before tonight?" then "Booked elsewhere";
//  he tallies the losses on his mirror in red marker 1→6 → STORY he stays big, still cutting, while his inbox fills with
//  "No reply" → TURN across the road a barber answers in seconds, "Booked ✓" → COST his New Year's Eve book: six slots
//  stamped LOST → FIX his phone answers each message by itself and books it while he cuts; "Booked while he cut" 1→6.
// Generic names only ("Barber Across The Road"). No price. Brand colours; green only for done/booked.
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
const owner = { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], top: PAPER, bottom: INK, acc: { beard: true, apron: INK }, blinkPh: .55 };
const client = { hair: 'spiky', hairCol: HAIR.brown, skin: SKIN[0], top: RED, bottom: INK };
const LOST = [0.4, 0.8, 1.2, 1.6, 2.0, 2.4];
const MSG = ['Cut before tonight?', 'Any space at 4?', 'Quick trim today?', 'Free at 5?', 'Beard tidy today?', 'Room for one more?'];
const CUT = { sa: 118, ea: -10, sb: 40, eb: 60 }; // front arm out at head height (clippers), back arm bent (comb)

// barbershop: ink wall with a red stripe, a mirror with bulbs, a shelf with his phone
function shop(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let x = -200; x < 1200; x += 160) s += `<path d="M${x} 1400 L${x + 160} 330" stroke="${RED}" stroke-width="40" opacity=".22"/>`;
  // mirror behind him
  s += `<rect x="40" y="380" width="560" height="820" rx="40" fill="${GREY}"/><rect x="66" y="406" width="508" height="768" rx="26" fill="#cfd6d9"/><path d="M120 460 L260 460 L120 640 Z" fill="#fff" opacity=".35"/>`;
  for (let i = 0; i < 6; i++) s += `<circle cx="${80 + i * 96}" cy="392" r="18" fill="${PEACH}" stroke="${INK}" stroke-width="4"/>`;
  // shelf + phone on the right
  s += `<rect x="640" y="1160" width="420" height="26" rx="8" fill="${MUTE}"/>`;
  if (!o.noPhone) {
    const buzz = o.buzz ? Math.sin(t * 90) * 7 : 0;
    s += `<g transform="translate(${f(900 + buzz)} 1060) rotate(${f(buzz * .6)})"><rect x="-58" y="-98" width="116" height="196" rx="20" fill="${INK}" stroke="${PAPER}" stroke-width="4"/><rect x="-46" y="-80" width="92" height="160" rx="10" fill="${o.lit ? '#fff' : '#3a3735'}"/></g>`;
    if (o.buzz) s += `<path d="M820 990 q-14 20 0 40 M800 980 q-22 30 0 60 M980 990 q14 20 0 40 M1000 980 q22 30 0 60" stroke="${PEACH}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  }
  // floor with cut hair
  s += `<rect x="0" y="1560" width="1080" height="360" fill="#3a3735"/>`;
  for (let i = 0; i < 9; i++) s += `<path d="M${120 + i * 110} ${1640 + (i % 3) * 60} q20 -14 40 0" stroke="${HAIR.brown}" stroke-width="6" fill="none"/>`;
  return s;
}
function chairClient(t, mood) {
  let s = `<rect x="560" y="1520" width="320" height="60" rx="20" fill="${RED}" stroke="${INK}" stroke-width="6"/><rect x="690" y="1580" width="60" height="200" fill="${MUTE}"/><ellipse cx="720" cy="1790" rx="160" ry="26" fill="${GREY}"/>`;
  s += Ch.person(720, 1800, t, { ...client, pose: 'sit', mood, s: 1.3 });
  // cape
  s += `<path d="M590 1340 Q720 1290 850 1340 L900 1640 Q720 1680 540 1640 Z" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>`;
  return s;
}
function barber(t, o = {}) {
  let s = Ch.person(o.x ?? 230, 2000, t, { ...owner, pose: 'idle', limbs: o.cut === false ? {} : CUT, mood: o.mood || 'sad', s: 2.15, headTilt: o.tilt || 0, sweat: o.sweat });
  if (o.cut !== false) { const j = Math.sin(t * 70) * 4; s += clippers(650 + j, 1150 + j, 55); }
  return s;
}
function clippers(x, y, rot) { let g = `<rect x="-26" y="-60" width="52" height="130" rx="20" fill="${INK}" stroke="${PAPER}" stroke-width="4"/><rect x="-30" y="-78" width="60" height="22" rx="4" fill="${MUTE}"/>`; for (let i = 0; i < 6; i++) g += `<rect x="${-27 + i * 10}" y="-90" width="5" height="14" fill="${MUTE}"/>`; return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${g}</g>`; }
// his loss tally, written on the mirror in red marker
function tally(n, last, t) {
  const k = last == null ? 1 : seg(t, last, last + .2);
  let s = W.T('LOST TODAY', 320, 520, 46, RED, { ls: 2, rot: -3 });
  for (let i = 0; i < n; i++) { const kk = i === n - 1 ? k : 1, x = 130 + i * 62; if (i < 4 || i === 5) s += `<path d="M${x} 560 L${x + 6} ${f(560 + 120 * kk)}" stroke="${RED}" stroke-width="14" stroke-linecap="round"/>`; else s += `<path d="M110 590 L${f(110 + 230 * kk)} ${f(590 + 70 * kk)}" stroke="${RED}" stroke-width="14" stroke-linecap="round"/>`; }
  return s;
}

// ---------- 0–3.0 HOOK ----------
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  const buzz = LOST.some(L => t > L - .32 && t < L - .05);
  let sc = shop(t, { buzz, lit: LOST.some(L => t > L - .32 && t < L + .3) }) + tally(n, last, t);
  sc += chairClient(t, 'happy');
  sc += barber(t, { mood: n < 2 ? 'sad' : 'shock', tilt: buzz ? 10 : 4, sweat: n > 1 });
  // the latest message, then "Booked elsewhere"
  LOST.forEach((L, i) => {
    const a = L - .32; if (t < a || t > L + .38) return;
    const gone = t >= L, k = seg(t, a, a + .18), out = seg(t, L + .25, L + .38);
    const cy = i % 2 ? 700 : 880;
    // 30 Dec daily review (item 30): the cause must read at a glance on a phone: 44 px, dark on white, then white on red
    const card = `<rect x="506" y="${cy - 14 + (gone ? 20 : 0)}" width="512" height="150" rx="32" fill="${gone ? RED : '#fff'}" stroke="${INK}" stroke-width="7"/>` +
      (gone ? W.T('✕ Booked elsewhere', 762, cy + 97, 44, '#fff', { ls: -1 }) : W.T(MSG[i], 762, cy + 76, 44, INK, { ls: -1 }));
    sc += `<g opacity="${f(1 - out)}">` + E.rise(k, card, 60) + `</g>`;
  });
  sc += D.light(330, 1150, 640, .18);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.04, 420, 1200);
  s += `<rect y="0" width="1080" height="350" fill="${PAPER}"/>`;
  s += S.head(t, -2, 'He lost six bookings today. | *Clippers* *in* *both* *hands.*', { col: INK, acc: RED, size: 72, y: 70 });
  return s;
}

// ---------- 3.0–5.95 STORY: still cutting; his inbox fills with "No reply" ----------
function story(t) {
  const lt = t - STORY;
  let sc = shop(t, { noPhone: true }) + tally(6, null, t) + chairClient(t, 'happy');
  sc += barber(t, { mood: lt < 1.7 ? 'sad' : 'shock', tilt: 12 + D.settle(t, STORY + 1.7, 7, 1.8, 3.5), sweat: true });
  const hh = 15 + Math.floor(lt / 2.95 * 2), mm = Math.floor((lt * 31) % 60);
  let inner = `<rect x="522" y="404" width="496" height="104" fill="${INK}"/>` + W.T('Messages', 548, 470, 40, '#fff', { a: 'start' }) + E.timeTag(940, 470, `${hh}:${String(mm).padStart(2, '0')}`, PEACH, 30);
  MSG.forEach((m, i) => {
    const a = D.stagger(STORY + .15, i, .14), k = seg(t, a, a + .25), y = 530 + i * 122;
    inner += E.rise(k, `<rect x="540" y="${y}" width="460" height="106" rx="18" fill="${PAPER}"/><circle cx="584" cy="${y + 53}" r="26" fill="${[RED, PEACH, GREY, INK, MUTE, RED][i]}"/>` + W.T(m, 624, y + 48, 30, INK, { a: 'start', ls: 0 }) +
      `<rect x="624" y="${y + 62}" width="132" height="34" rx="17" fill="${RED}" opacity="${f(seg(t, a + .2, a + .35))}"/>` + W.T('No reply', 690, y + 87, 22, '#fff', { ls: 0, op: seg(t, a + .2, a + .35) }), 40);
  });
  const py = 260 * (1 - eo(seg(t, STORY, STORY + .4)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(500, 340, 540, 1180, inner, { demo: false }) + `</g>`;
  sc += D.light(300, 1150, 600, .2);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.03, 540, 1200);
  s += `<rect y="0" width="1080" height="330" fill="${RED}"/>`;
  s += S.head(t, STORY + .05, 'Every message: | *no* *reply.*', { col: '#fff', acc: INK, size: 76, y: 90 });
  return s;
}

// ---------- 5.95–7.8 TURN: across the road a barber answers in seconds ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/><circle cx="560" cy="940" r="560" fill="${RED}" opacity=".25"/>`;
  let inner = `<rect x="222" y="404" width="636" height="110" fill="${GREY}"/>` + W.T('Barber Across The Road', 246, 474, 38, '#fff', { a: 'start' });
  const rows = [['Any space at 4?', 'out', TURN + .1, INK], ['Yes! 4:15 is free.|Shall I book you in?', 'in', TURN + .35], ['Yes please', 'out', TURN + .6, INK], ['Booked ✓ See you at 4:15', 'in', TURN + .85, GREEN]];
  let y = 560;
  rows.forEach(([txt, side, a, col]) => { const b = E.bubble(250, y, 580, txt, side, { size: 36, fill: col, fg: col ? '#fff' : INK }); inner += E.rise(seg(t, a, a + .22), b.svg, 40); y += b.h + 26; });
  const sw = 760 * (1 - eo(seg(t, TURN, TURN + .35)));
  sc += `<g transform="translate(${f(sw)} 0)">` + W.phone(200, 340, 680, 880, inner, { demo: false }) + `</g>`;
  // him, big at the bottom, still cutting; he sees it and freezes
  sc += `<rect x="0" y="1300" width="1080" height="620" fill="#3a3735"/>`;
  sc += Ch.person(300, 2160, t, { ...owner, pose: 'idle', mood: t > TURN + 1.2 ? 'shock' : 'sad', s: 1.9, headTilt: D.settle(t, TURN + 1.2, 8, 1.8, 3.5) });
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.04, 540, 900);
  s += S.head(t, TURN + .05, 'Across the road: | *they* *replied.*', { col: '#fff', acc: PEACH, size: 78, y: 120 });
  return s;
}

// ---------- 7.8–9.5 COST: his New Year's Eve book: six slots stamped LOST ----------
const SLOT = ['3:00', '3:30', '4:00', '4:30', '5:00', '5:30'];
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  sc += `<g transform="rotate(-3 560 1000)"><rect x="330" y="470" width="680" height="1060" rx="24" fill="#fff" stroke="${INK}" stroke-width="8"/><rect x="330" y="470" width="680" height="110" rx="24" fill="${INK}"/>` + W.T('31 DEC · NEW YEAR\'S EVE', 670, 540, 36, '#fff', { ls: 2 });
  SLOT.forEach((h, i) => {
    const y = 620 + i * 145, a = D.stagger(COST + .15, i, .13);
    sc += `<path d="M360 ${y + 120} H980" stroke="${MUTE}" stroke-width="3"/>` + W.T(h, 380, y + 80, 44, GREY, { a: 'start', mono: 1, w: 700 });
    sc += Z.stamp(760, y + 66, 'LOST', seg(t, a, a + .25), { size: 52, rot: -6 });
  });
  sc += `</g>`;
  sc += Ch.person(210, 1860, t, { ...owner, pose: 'idle', mood: 'sad', s: 1.75, headTilt: 6 + D.settle(t, COST + .9, 5, 1.6, 3) });
  sc += D.light(300, 1100, 560, .22);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.04, 540, 1100);
  s += `<rect y="0" width="1080" height="340" fill="${PEACH}"/>`;
  s += S.head(t, COST + .05, 'Six bookings. | *Gone.*', { col: INK, acc: '#fff', size: 100, y: 100 });
  s += Z.chip(560, 1790, 'Bookings lost today', 6, null, t, { w: 760, h: 140, bg: INK, ls: 44, ns: 104 });
  return s;
}

// ---------- 9.5–12.6 FIX: his phone answers and books each message by itself while he cuts ----------
const BK = [10.3, 10.6, 10.9, 11.2, 11.5, 11.8];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/><circle cx="560" cy="900" r="560" fill="#fff" opacity=".6"/>`;
  let inner = `<rect x="222" y="404" width="636" height="104" fill="${INK}"/>` + W.T('Your Barber', 246, 472, 40, '#fff', { a: 'start' });
  const rows = [['Cut before tonight?', 'in', FIX + .15], ['Yes, 4:15 is free.|Shall I book you in?', 'out', FIX + .4, INK], ['Yes!', 'in', FIX + .65], ['Booked ✓ See you at 4:15', 'out', FIX + .9, GREEN]];
  let y = 540;
  rows.forEach(([txt, side, a, col]) => { const b = E.bubble(250, y, 580, txt, side, { size: 34, fill: col, fg: col ? '#fff' : INK }); inner += E.rise(seg(t, a, a + .22), b.svg, 40); y += b.h + 22; });
  const [n, last] = Z.count(t, BK);
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<rect x="250" y="1010" width="580" height="160" rx="24" fill="#e3f5ec"/>` + W.T('Booked while he cut', 540, 1062, 32, GREEN, { ls: 0 });
  inner += `<g transform="translate(540 1142) scale(${f(bump)})">` + W.T(String(n), 0, 0, 72, GREEN, { ls: -2 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(200, 340, 680, 880, inner, { demo: false }) + `</g>`;
  BK.forEach(a => { if (t > a && t < a + .5) sc += `<g opacity="${f(1 - seg(t, a + .25, a + .5))}" transform="translate(880 ${f(1330 - 110 * seg(t, a, a + .5))})"><rect x="-130" y="-40" width="260" height="70" rx="22" fill="${GREEN}"/>` + W.T('+1 booking', 0, 8, 32, '#fff', { ls: 0 }) + `</g>`; });
  // him, below, cutting, relaxed now
  sc += `<rect x="0" y="1300" width="1080" height="620" fill="${INK}"/>`;
  sc += Ch.person(300, 2160, t, { ...owner, pose: 'idle', limbs: CUT, mood: t > 10.4 ? 'happy' : 'sad', s: 1.9, headTilt: 3 * Math.sin(t * 3) });
  sc += Ch.head(760, 1560, t, { ...client, mood: 'happy', s: 1.1 }) + `<path d="M600 1700 Q760 1640 920 1700 L960 1920 H560 Z" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>`;
  { const j = Math.sin(t * 70) * 4; sc += clippers(690 + j, 1430 + j, 55); }
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += `<rect y="0" width="1080" height="320" fill="${PALE}"/>`;
  s += S.head(t, FIX + .1, 'Every message | *gets* *booked.*', { col: INK, acc: RED, size: 80, y: 110 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, RED, 0.3) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, COST, PEACH, 0.35) + S.wipe(t, FIX, PALE, 0.4);
    s += V.endCard(t, END, 'paper', 'Comment REPLY', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
