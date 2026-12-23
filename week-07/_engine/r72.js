// WEEK-07 #2 · Thu 24 Dec · Dog groomer · no-shows on Christmas Eve (sheet rows 73, 60, 29) · Comment REMIND
// WINNER REMAKE (format of the 12 Dec nails no-show reel: a counted loss of bookings from no-shows), new business type and layout.
// Owner feels: towel over her arm, table ready, watching the door on her busiest day; slot after slot nobody comes. Gutted.
// Customer feels: nothing bad: booked weeks ago by message, Christmas took over, simply forgot.
// Story on paper: HOOK the clock runs 9 → 11:30, each slot on her Christmas Eve board gets NO SHOW, "No-shows today" 1→3
//  → STORY the three bookings were made weeks ago by message → TURN no reminder: the owner is wrapping presents, dog asleep
//  → COST she'd told four other dogs "fully booked" → FIX the day before, a reminder goes out by itself, "YES" comes back,
//  a cancelled slot is offered to the waiting list and filled. Built fresh 18 Dec 2026 (week-07 PM run) to the motion/sound brief.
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
const owner = { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[3], top: INK, bottom: GREY, acc: { apron: RED }, blinkPh: .7 };
const rise = (k, inner, d = 120) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;
const SLOTS = [['9:00', 'Biscuit'], ['10:00', 'Pepper'], ['11:00', 'Teddy']];
const tinsel = (y, t) => { let s = `<path d="M0 ${y} Q270 ${y + 50} 540 ${y} T1080 ${y}" stroke="${RED}" stroke-width="6" fill="none"/>`; for (let i = 0; i < 16; i++) { const x = i * 72 + 20, yy = y + 22 * Math.sin((x / 1080) * Math.PI * 2 + Math.PI) * -1; s += `<circle cx="${x}" cy="${f(yy + 14 + Math.sin(t * 3 + i) * 3)}" r="13" fill="${i % 2 ? PEACH : PAPER}" stroke="${INK}" stroke-width="3"/>`; } return s; };

// ---------- 0–3.3 HOOK: Christmas Eve, clock runs, each slot stamped NO SHOW; no-shows today 1→3 ----------
const NS = [0.35, 1.25, 2.15];
function hook(t) {
  const [n, last] = Z.count(t, NS);
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  sc += `<rect y="1400" width="1080" height="520" fill="${INK}"/><rect y="1400" width="1080" height="16" fill="${GREY}"/>`;
  sc += tinsel(470, t);
  // clock: 9:00 → 11:30 over the hook
  const mins = 9 * 60 + 150 * clamp(t / 3.1), h = Math.floor(mins / 60), m = mins % 60;
  sc += V.clock(170, 650, 110, h, m, { face: PAPER });
  sc += W.T(`${h}:${String(Math.floor(m)).padStart(2, '0')}`, 170, 820, 44, INK, { mono: 1, w: 700, ls: 0 });
  // shop door with bell, shut
  sc += `<rect x="40" y="900" width="250" height="510" fill="${PAPER}" stroke="${INK}" stroke-width="7"/><rect x="66" y="930" width="198" height="200" fill="#cfe7f5" stroke="${INK}" stroke-width="5"/><circle cx="260" cy="1190" r="12" fill="${INK}"/>`;
  sc += W.T('OPEN', 165, 1050, 44, RED, { ls: 2 });
  // grooming table, ready, empty; towel folded on it
  sc += `<rect x="350" y="1150" width="380" height="40" rx="10" fill="${INK}"/><path d="M380 1190 L360 1410 M700 1190 L720 1410" stroke="${INK}" stroke-width="16"/>`;
  sc += `<path d="M690 1150 V880 H560" stroke="${GREY}" stroke-width="14" fill="none"/><path d="M560 880 v60" stroke="${GREY}" stroke-width="6"/><circle cx="560" cy="950" r="14" fill="none" stroke="${GREY}" stroke-width="6"/>`;
  sc += `<rect x="400" y="1118" width="150" height="34" rx="8" fill="${PALE}" stroke="${INK}" stroke-width="4"/>`;
  // her: towel over her arm, watching the door; head snaps back to the door each time a slot is missed
  const look = last == null ? 0 : D.settle(t, last, 9, 2.2, 4);
  sc += Ch.person(880, 1460, t, { ...owner, pose: 'idle', dir: -1, mood: n >= 2 ? 'sad' : 'tired', s: 1.15, headTilt: look });
  sc += `<rect x="760" y="1110" width="80" height="150" rx="12" fill="#fff" stroke="${INK}" stroke-width="4" transform="rotate(8 800 1180)"/>`;
  sc += D.light(820, 1100, 520, .14);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.05, 700, 1100);
  // her Christmas Eve board: three bookings, stamped NO SHOW one by one (drawn on top)
  s += `<g transform="rotate(-2 560 700)"><rect x="380" y="560" width="400" height="320" rx="18" fill="#fff" stroke="${INK}" stroke-width="7"/>` + W.T('CHRISTMAS EVE', 580, 615, 32, RED, { mono: 1, w: 700, ls: 2 });
  SLOTS.forEach(([tm, nm], i) => {
    const y = 650 + i * 72;
    s += W.T(tm, 410, y + 50, 38, INK, { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T(nm, 560, y + 50, 40, INK, { a: 'start', ls: -.5 });
    if (t > NS[i]) s += `<path d="M400 ${y + 36} H760" stroke="${RED}" stroke-width="7" opacity=".8"/>`;
  });
  s += `</g>`;
  NS.forEach((a, i) => { if (t > a) s += Z.stamp(700, 690 + i * 72, 'NO SHOW', seg(t, a, a + .22), { size: 34, rot: -8 }); });
  // counter: what she loses
  s += Z.chip(540, 1460, 'No-shows today', n, last, t, { w: 600, h: 140, bg: RED, ls: 48, ns: 110 });
  s += S.head(t, -2, 'Christmas Eve. | Three dogs *never* *came.*', { col: INK, acc: RED, size: 76, y: 150 });
  return s;
}

// ---------- 3.3–6.1 STORY: they booked weeks ago, by message ----------
const MSG = [['Biscuit', 'Can we book the 24th?', '3 weeks ago'], ['Pepper', 'Christmas Eve trim please!', '4 weeks ago'], ['Teddy', '11am on the 24th?', '2 weeks ago']];
// 23 Dec 2026 daily review (Past mistakes 27 + 28): she stays BIG and gutted in her own shop, phone in hand,
// while the three bookings land on it; the frame is as full as the hook (no small inset, no empty phone).
function story(t) {
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  sc += `<rect y="1600" width="1080" height="320" fill="${INK}"/><rect y="1600" width="1080" height="16" fill="${GREY}"/>`;
  sc += tinsel(430, t);
  // the empty grooming table behind her, towel still folded
  sc += `<rect x="20" y="1330" width="330" height="36" rx="10" fill="${INK}" opacity=".55"/><path d="M50 1366 L36 1610 M320 1366 L334 1610" stroke="${INK}" stroke-width="14" opacity=".55"/>`;
  let inner = `<rect x="470" y="578" width="560" height="92" fill="${INK}"/>` + W.T('Messages', 496, 638, 36, '#fff', { a: 'start' });
  MSG.forEach(([dog, q, ago], i) => {
    const a = D.stagger(STORY + .2, i, .45), k = seg(t, a, a + .35), y = 700 + i * 262;
    inner += rise(k, `<rect x="482" y="${y}" width="536" height="236" rx="24" fill="#fff" stroke="#e4e1df" stroke-width="4"/>` + W.T(dog + "'s owner", 506, y + 54, 32, INK, { a: 'start', ls: -.5 }) + W.T(ago, 996, y + 54, 24, RED, { a: 'end', mono: 1, w: 700, ls: 0 }) + `<rect x="506" y="${y + 76}" width="${q.length * 17 + 36}" height="62" rx="20" fill="#ecebea"/>` + W.T(q, 524, y + 118, 28, INK, { a: 'start', w: 800, ls: 0 }) + `<rect x="814" y="${y + 156}" width="182" height="58" rx="20" fill="${GREEN}"/>` + W.T('Booked!', 905, y + 195, 30, '#fff', { ls: 0 }), 70);
  });
  // her, big: holding the phone (phone drawn over her hand so every line stays readable), slow head shake
  const shake = Math.sin((t - STORY) * 5) * 3 * clamp((t - STORY - .6) / .4);
  sc += Ch.person(220, 1700, t, { ...owner, pose: 'phoneIdle', dir: 1, mood: (t > 4.7 && t < 5.4) ? 'shock' : 'sad', s: 1.9, headTilt: shake });
  const py = 260 * (1 - eo(seg(t, STORY, STORY + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(450, 500, 600, 1040, inner, { demo: false }) + `</g>`;
  sc += D.light(300, 1150, 560, .14);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.045, 420, 1150);
  s += S.head(t, STORY + .05, 'Booked weeks ago. | *By* *message.*', { col: INK, acc: '#fff', size: 88, y: 170 });
  return s;
}

// ---------- 6.1–8.2 TURN: no reminder. The owner is wrapping presents; Biscuit asleep on the sofa ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  sc += `<rect x="60" y="560" width="960" height="900" rx="30" fill="#2c2a40"/>`;
  // sofa with the sleeping dog
  sc += `<rect x="560" y="1060" width="440" height="200" rx="40" fill="${RED}" stroke="${INK}" stroke-width="6"/><rect x="540" y="980" width="70" height="280" rx="30" fill="${RED}" stroke="${INK}" stroke-width="6"/><rect x="560" y="1250" width="440" height="60" rx="16" fill="#b8240e"/>`;
  sc += V.dog(760, 1075, 0, { s: .9, sleepy: true, col: '#e9d3b0', dark: '#c9a679' }) + Ch.zzz(880, 900, t, PALE, .9);
  // the customer on the floor wrapping presents, busy, happy, no idea
  sc += Ch.person(300, 1440, t, { female: true, hair: "bun", hairCol: HAIR.blond, skin: SKIN[0], top: PEACH, bottom: INK, pose: 'reach', mood: 'smile', s: 1.05 });
  for (let i = 0; i < 3; i++) { const a = D.stagger(TURN + .2, i, .35), dr = D.drop(t, a, .3, 160); if (!dr) continue; sc += `<g transform="translate(0 ${f(dr.y)})" opacity="${f(dr.op)}"><rect x="${120 + i * 110}" y="${1350 - i * 20}" width="100" height="${90 + i * 20}" fill="${[RED, PEACH, PAPER][i]}" stroke="${INK}" stroke-width="5"/><path d="M${170 + i * 110} ${1350 - i * 20} v${90 + i * 20}" stroke="${INK}" stroke-width="5"/></g>`; }
  // her to-do list: everything but the groomer
  sc += `<g transform="rotate(4 820 700)"><rect x="660" y="590" width="320" height="300" fill="${PAPER}" stroke="${INK}" stroke-width="5"/>` + W.T('To do', 690, 650, 36, INK, { a: 'start' });
  ['Presents ✓', 'Turkey ✓', 'Cards ✓'].forEach((x, i) => { const k = seg(t, TURN + .5 + i * .3, TURN + .7 + i * .3); sc += W.T(x, 690, 710 + i * 56, 34, GREY, { a: 'start', ls: -.5, op: k }); });
  sc += `</g>`;
  // her phone on the table: no reminder ever came
  sc += `<rect x="420" y="1020" width="90" height="160" rx="16" fill="${INK}" stroke="${GREY}" stroke-width="4"/><rect x="430" y="1040" width="70" height="120" rx="8" fill="#3a3735"/>`;
  if (t > TURN + 1.1) sc += rise(seg(t, TURN + 1.1, TURN + 1.4), `<rect x="560" y="1360" width="400" height="90" rx="28" fill="#fff"/>` + W.T('No reminder ✕', 760, 1420, 44, RED, { ls: -.5 }), 40);
  sc += D.light(320, 1200, 560, .25);
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.05, 400, 1150);
  s += S.head(t, TURN + .05, 'No reminder. | So they *forgot.*', { col: '#fff', acc: PEACH, size: 92, y: 200 });
  return s;
}

// ---------- 8.2–10.15 COST: she'd turned four dogs away ----------
const AWAY = [8.45, 8.8, 9.15, 9.5];
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${RED}"/>`;
  sc += `<circle cx="540" cy="1100" r="520" fill="#ff5a3c" opacity=".5"/>`;
  const [n, last] = Z.count(t, AWAY);
  AWAY.forEach((a, i) => {
    const k = seg(t, a - .15, a), y = 570 + i * 172;
    sc += rise(k, `<rect x="120" y="${y}" width="560" height="80" rx="26" fill="#fff"/>` + W.T('Any space on the 24th?', 150, y + 52, 32, INK, { a: 'start', w: 800, ls: 0 }) + `<rect x="400" y="${y + 92}" width="540" height="76" rx="26" fill="${INK}"/>` + W.T('Sorry, fully booked', 920, y + 142, 32, '#fff', { a: 'end', w: 800, ls: 0 }), 60);
  });
  // gutted, watching four dogs go elsewhere
  sc += `<circle cx="880" cy="1400" r="130" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(880 + D.settle(t, last ?? 99, 7, 2, 4), 1410, t, { ...owner, mood: 'sad', s: 1.0 });
  sc += D.light(540, 1100, 600, .18);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.05, 540, 1100);
  s += Z.chip(330, 1420, 'Turned away', n, last, t, { w: 480, h: 130, bg: INK, ls: 40 });
  s += S.head(t, COST + .05, 'She’d turned | *four* *dogs* away.', { col: '#fff', acc: INK, size: 96, y: 200 });
  return s;
}

// ---------- 10.15–14 FIX: the day before, a reminder goes out by itself; YES; a gap filled from the waiting list ----------
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/><circle cx="540" cy="1000" r="520" fill="${PALE}" opacity=".7"/>`;
  sc += tinsel(470, t);
  let inner = `<rect x="212" y="500" width="616" height="96" fill="${INK}"/>` + W.T('23 Dec · sent by itself', 236, 562, 32, '#fff', { a: 'start' });
  const r1 = Z.chatRow(236, 630, 580, "Biscuit's groom is|tomorrow at 9:00.|Reply YES to confirm.", 'out', { size: 32, col: GREEN });
  inner += rise(seg(t, FIX + .3, FIX + .65), r1.svg, 70);
  const y2 = 630 + r1.h + 16;
  if (t > 11.0) inner += rise(seg(t, 11.0, 11.25), Z.chatRow(236, y2, 580, 'YES', 'in', { size: 36 }).svg, 40);
  const y3 = y2 + 92;
  if (t > 11.5) inner += rise(seg(t, 11.5, 11.8), `<rect x="236" y="${y3}" width="560" height="70" rx="20" fill="#fde8e3"/>` + W.T('10:00 cancelled · offered to waiting list', 516, y3 + 46, 24, RED, { ls: 0 }), 40);
  // her board, slots go green
  const SL = [[11.2, 'Confirmed ✓'], [12.1, 'Filled ✓'], [12.6, 'Confirmed ✓']];
  inner += `<rect x="236" y="1000" width="560" height="270" rx="22" fill="${PAPER}"/>`;
  SL.forEach(([a, lab], i) => {
    const y = 1030 + i * 80, k = seg(t, a, a + .25);
    inner += W.T(SLOTS[i][0] + '  ' + SLOTS[i][1], 262, y + 46, 34, INK, { a: 'start', ls: -.5 });
    inner += `<rect x="${560}" y="${y + 6}" width="214" height="58" rx="18" fill="${k > 0 ? GREEN : '#d9d4cf'}" opacity="${f(.35 + .65 * eo(k))}"/>` + W.T(k > 0 ? lab : '…', 667, y + 46, 28, '#fff', { ls: 0 });
  });
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .5)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(190, 420, 700, 1020, inner, { demo: false }) + `</g>`;
  // only now she smiles, a happy dog on the table
  if (t > 12.7) sc += rise(seg(t, 12.7, 13.1), `<circle cx="890" cy="1600" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(890, 1610, t, { ...owner, mood: 'happy', s: .9 }), 120);
  if (t > 12.9) sc += rise(seg(t, 12.9, 13.3), V.dog(250, 1720, t, { s: .75, happy: true }), 120);
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += S.head(t, FIX + .1, 'A reminder the day before. | *By* *itself.*', { col: INK, acc: RED, size: 70, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PEACH, 0.4) + S.wipe(t, TURN, INK, 0.4) + S.wipe(t, COST, RED, 0.4) + S.wipe(t, FIX, PAPER, 0.45);
    // 23 Dec daily review (item 20): the peach end card rising from below copied the 20 Dec bike-shop reel; now paper
    // (the one brand colour not in the last three end cards) with a soft edge shadow and her happy dog trotting in under the CTA.
    if (t >= END) {
      const lt = t - END, ey = 1920 * (1 - eo(seg(lt, 0, 0.3)));
      s += `<rect x="0" y="${f(ey - 24)}" width="1080" height="24" fill="${INK}" opacity="${f(.12 * (1 - seg(lt, .25, .35)))}"/>`;
      s += V.endCard(t, END, 'paper', 'Comment REMIND', 'Free check · no sales call', { reveal: 'up' });
      const k = seg(lt, .9, 1.6);
      if (k > 0) s += V.dog(f(-160 + 700 * eo(k)), 1420, t, { s: .8, happy: true, hop: k < 1 });
    }
    return s;
  },
};
