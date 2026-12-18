// WEEK-06 #4 · Fri 18 Dec · Café · few, old, unanswered reviews (sheet rows 19, 42) · Comment REVIEWS
// Owner feels: watching customers stop at her door, look at their phone and walk over to the café opposite. Helpless, gutted.
// Customer feels: wants the safe choice, trusts the place with lots of fresh reviews.
// Rebuilt 18 Dec 2026 (daily review), was built 12 Dec before Past mistakes 20–26:
//  - item 21: brand colours only (ink, red, paper, peach; green only for "done"). Was mint, navy, gold, cream.
//  - item 20: the hook was the 13 Dec café layout (top headline + red counter chip + two shopfronts). Now her own
//    chalk A-board on the pavement counts the customers she loses in tally marks; her café is on the right, dim,
//    with her worried face lit in the window; one slow push-in on her (dmotion).
//  - item 23/25: the empty-tables beat now shows, through her big front window, people walking past on their phones
//    into the café opposite, while she wipes an empty table (never a still empty room).
//  - item 20: ink end card (last three: red 17 Dec, peach 16 Dec, paper 15 Dec).
//  - motion/sound brief (17 Dec): eased moves, wind-up before people turn away, settle on the board and her head,
//    slide-ins instead of pops, staggered cards, one light spot per beat, director sound kit (cues/r64-sfx.json).
// Voice, timings, story, "I can fix this for you", CTA REVIEWS, caption and 17.4 s unchanged.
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
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', MUTE = '#9a948f', GREY = '#5f5a56', DRED = '#c4260e', CHALK = '#f3f2f2';
const owner = { female: true, hair: 'pony', hairCol: HAIR.black, skin: SKIN[3], top: RED, bottom: INK, acc: { apron: '#fff' }, blinkPh: .5 };
const PPL = [
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: PEACH, bottom: INK },
  { hair: 'short', hairCol: HAIR.black, skin: SKIN[4], top: GREY, bottom: INK },
  { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[2], top: RED, bottom: INK },
  { hair: 'buzz', hairCol: HAIR.brown, skin: SKIN[1], top: INK, bottom: GREY },
  { female: true, hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[0], top: PALE, bottom: INK },
  { hair: 'spiky', hairCol: HAIR.black, skin: SKIN[3], top: MUTE, bottom: INK },
];
// star row in brand peach (grey for missing stars)
const stars = (x, y, n, r) => Z.starRow(x, y, n, r, PEACH);
// slide in from below (no popping from nothing): k 0..1
const rise = (k, inner, d = 140) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;

// ---------- 0–3.3 HOOK: they stop at her door, check their phone, cross to the café opposite; her chalk board counts ----------
const LOST = [0.12, 0.45, 0.78, 1.1, 1.42, 1.74, 2.06, 2.38, 2.7]; // moment each one reaches the door opposite
const WALKIN = .5, LOOK = .4, CROSS = .62;
function shopfronts(t, lastLost) {
  let s = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  // café opposite (left): lit, peach, busy
  s += `<rect x="30" y="660" width="490" height="800" fill="${PEACH}" stroke="${INK}" stroke-width="7"/><rect x="20" y="650" width="510" height="72" rx="8" fill="${INK}"/>` + W.T('CAFÉ OPPOSITE', 275, 702, 40, '#fff', { ls: 3 });
  for (let i = 0; i < 8; i++) s += `<path d="M${30 + i * 61.25} 722 h61.25 v62 q-30.6 28 -61.25 0 z" fill="${i % 2 ? '#fff' : RED}" stroke="${INK}" stroke-width="4"/>`;
  s += `<rect x="60" y="880" width="270" height="330" rx="10" fill="#fff4ea" stroke="${INK}" stroke-width="6"/>`;
  for (let i = 0; i < 4; i++) s += Ch.head(100 + i * 62, 1100 + (i % 2) * 26, t + i, { ...PPL[(i + 2) % 6], mood: 'happy', s: .42 });
  s += `<rect x="370" y="960" width="130" height="500" fill="${INK}" stroke="${INK}" stroke-width="6"/><rect x="380" y="970" width="110" height="480" fill="#ffd2b8"/>`;
  // her café (right): dim, quiet
  s += `<rect x="560" y="660" width="490" height="800" fill="#e4e1df" stroke="${INK}" stroke-width="7"/><rect x="550" y="650" width="510" height="72" rx="8" fill="${INK}"/>` + W.T('HER CAFÉ', 805, 702, 40, '#fff', { ls: 3 });
  for (let i = 0; i < 8; i++) s += `<path d="M${560 + i * 61.25} 722 h61.25 v62 q-30.6 28 -61.25 0 z" fill="${i % 2 ? PAPER : GREY}" stroke="${INK}" stroke-width="4"/>`;
  s += `<rect x="590" y="960" width="120" height="500" fill="${MUTE}" stroke="${INK}" stroke-width="6"/><circle cx="690" cy="1220" r="9" fill="${INK}"/>`;
  s += `<rect x="740" y="860" width="280" height="360" rx="10" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
  // her head follows each lost customer, then settles back
  const turn = lastLost == null ? 0 : -14 + D.settle(t, lastLost, 10, 2, 4);
  s += Ch.head(880 + turn, 1080, t, { ...owner, mood: 'sad', s: .95, dir: -1 });
  s += `<rect y="1460" width="1080" height="460" fill="#d9d4cf"/><rect y="1460" width="1080" height="14" fill="${MUTE}"/>`;
  return s;
}
function chalkBoard(t, n, last) {
  // A-board on the pavement in front of her window; swings a little each time a mark lands
  const sw = last == null ? 0 : D.settle(t, last, 1.6, 2.6, 5);
  let s = `<g transform="rotate(${f(sw)} 900 1830)">`;
  s += `<path d="M770 1830 L800 1500 M1030 1830 L1000 1500" stroke="${GREY}" stroke-width="16" stroke-linecap="round"/>`;
  s += `<rect x="760" y="1490" width="280" height="290" rx="14" fill="${INK}" stroke="${GREY}" stroke-width="12"/>`;
  s += W.T('LOST TODAY', 900, 1548, 34, CHALK, { ls: 2 });
  // tally marks: 4 upright + a slash per five
  for (let i = 0; i < n; i++) {
    const k = clamp((t - LOST[i]) / .12), grp = Math.floor(i / 5), j = i % 5, gx = 810 + grp * 130;
    let d;
    if (j < 4) d = `M${gx + j * 22} 1574 L${gx + j * 22} ${f(1574 + 96 * k)}`;
    else d = `M${gx - 12} 1650 L${f(gx - 12 + 100 * k)} ${f(1650 - 64 * k)}`;
    s += `<path d="${d}" stroke="${CHALK}" stroke-width="9" stroke-linecap="round"/>`;
  }
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  s += `<g transform="translate(900 1762) scale(${f(bump)})">` + W.T(String(n), 0, 0, 72, PEACH, { ls: -2 }) + `</g>`;
  return s + `</g>`;
}
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let scene = shopfronts(t, last);
  LOST.forEach((L, i) => {
    const a = L - CROSS - LOOK - WALKIN, lt = t - a; if (lt < 0 || t > L + .25) return;
    const c = PPL[i % PPL.length];
    let x, pose = 'walk', dir = -1, op = 1;
    if (lt < WALKIN) x = 1140 - 490 * eo(lt / WALKIN);                       // walks in from the right to her door
    else if (lt < WALKIN + LOOK) { x = 650; pose = 'phoneIdle'; }              // stops, checks the reviews on the phone
    else { const k = D.wind(t, a + WALKIN + LOOK, L, .1, .25); x = 650 - 220 * k; } // small step back, then over to the door opposite
    if (t > L) op = 1 - seg(t, L, L + .25);
    scene += `<g opacity="${f(op)}">` + Ch.person(x, 1560, t + i * .2, { ...c, pose, dir, mood: 'smile', s: .78, ph: i * .3 }) + `</g>`;
  });
  scene += D.light(880, 1060, 560, .14);
  let s = D.cam(scene, t, 0, STORY, 1.0, 1.06, 880, 1100);
  s += chalkBoard(t, n, last);
  s += S.head(t, -2, 'She lost *nine* | *customers* *today.* | To the café opposite.', { col: INK, acc: RED, size: 76, y: 150 });
  return s;
}

// ---------- 3.3–6.1 STORY: same coffee, empty tables, and through her window they all walk past to the café opposite ----------
function story(t) {
  const lt = t - STORY;
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  for (let i = 0; i < 9; i++) sc += `<rect x="${i * 130 - 10}" y="0" width="60" height="1460" fill="#ffd2b8" opacity=".55"/>`;
  // big front window: the street outside, people walking left with their phones, café opposite busy across the road
  sc += `<rect x="70" y="620" width="940" height="460" rx="14" fill="#fff4ea" stroke="${INK}" stroke-width="10"/>`;
  sc += `<rect x="80" y="630" width="420" height="300" fill="${PEACH}"/><rect x="80" y="630" width="420" height="44" fill="${INK}"/>` + W.T('CAFÉ OPPOSITE', 290, 662, 28, '#fff', { ls: 2 });
  for (let i = 0; i < 5; i++) sc += Ch.head(120 + i * 70, 840 + (i % 2) * 18, t + i, { ...PPL[i % 6], mood: 'happy', s: .36 });
  sc += `<rect x="80" y="930" width="920" height="140" fill="#d9d4cf"/>`;
  for (let i = 0; i < 4; i++) {
    const p = ((lt * .55 + i * .27) % 1), x = 1060 - p * 1000;
    sc += Ch.person(x, 1068, t + i, { ...PPL[(i + 1) % 6], pose: 'phone', dir: -1, mood: 'smile', s: .42, ph: i });
  }
  sc += `<path d="M540 620 V1080 M70 850 H1010" stroke="${INK}" stroke-width="10"/>`;
  sc += `<rect y="1440" width="1080" height="480" fill="${INK}"/>`;
  // her counter (right) with cakes
  sc += `<rect x="640" y="1150" width="400" height="290" fill="${GREY}" stroke="${INK}" stroke-width="6"/><rect x="630" y="1120" width="420" height="40" rx="8" fill="${INK}"/>`;
  for (let i = 0; i < 4; i++) sc += `<circle cx="${700 + i * 95}" cy="1094" r="30" fill="${[PEACH, PALE, '#7a4b2f', RED][i]}" stroke="${INK}" stroke-width="4"/>`;
  // two empty tables, she wipes one, worried, glancing at the window
  for (const tx of [180, 450]) sc += `<ellipse cx="${tx}" cy="1300" rx="110" ry="24" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="${tx - 8}" y="1310" width="16" height="140" fill="${GREY}"/>`;
  const wipe = Math.sin(t * 7) * 36;
  sc += Ch.person(270, 1510, t, { ...owner, pose: 'reach', mood: 'sad', s: 1.0 });
  sc += `<rect x="${f(360 + wipe)}" y="1264" width="70" height="24" rx="8" fill="${PEACH}" stroke="${INK}" stroke-width="3"/>`;
  sc += D.light(300, 1300, 520, .25);
  let s = D.cam(sc, t, STORY, TURN, 1.06, 1.0, 540, 1100);
  s += S.head(t, STORY + .05, 'Same coffee. | Same street. | Her tables: *empty.*', { col: INK, acc: RED, size: 84, y: 220 });
  return s;
}

// ---------- 6.1–8.2 TURN: before walking in, they check the reviews ----------
function card(x, y, name, n, line1, line2, good, k) {
  return rise(k, `<rect x="${x}" y="${y}" width="600" height="250" rx="26" fill="#fff" stroke="${good ? PEACH : '#d9d4cf'}" stroke-width="7"/>` + W.T(name, x + 30, y + 64, 42, INK, { a: 'start' }) + stars(x + 48, y + 112, n, 22) + W.T(line1, x + 30, y + 180, 30, good ? INK : RED, { a: 'start', w: 800, ls: 0 }) + W.T(line2, x + 30, y + 222, 26, GREY, { a: 'start', w: 800, ls: 0 }), 90);
}
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  sc += `<circle cx="540" cy="1000" r="560" fill="${GREY}" opacity=".35"/>`;
  let inner = `<rect x="210" y="580" width="660" height="90" fill="${INK}"/>` + W.T('cafés nearby', 250, 640, 34, '#fff', { a: 'start', mono: 1, w: 700, ls: 0 });
  inner += card(240, 700, 'Her café', 3, '3 reviews · newest 2 years ago', 'No replies from the owner', false, seg(t, TURN + .2, TURN + .6));
  inner += card(240, 990, 'Café Opposite', 5, 'Lots of new reviews', 'The owner replies to every one', true, seg(t, TURN + .5, TURN + .9));
  if (t > TURN + 1.3) inner += rise(seg(t, TURN + 1.3, TURN + 1.6), `<rect x="340" y="1290" width="400" height="96" rx="48" fill="${C.green}"/>` + W.T('Directions ▸', 540, 1352, 40, '#fff'), 60);
  const py = 260 * (1 - eo(seg(t, TURN, TURN + .5)));
  sc += `<g transform="translate(0 ${f(py)})"><rect x="172" y="492" width="736" height="1016" rx="70" fill="none" stroke="${PALE}" stroke-width="6" opacity=".6"/>` + W.phone(180, 500, 720, 1000, inner, { demo: false }) + `</g>`;
  // a thumb taps Directions on the opposite café
  if (t > TURN + 1.35) { const k = D.wind(t, TURN + 1.35, TURN + 1.75, .12, .3); sc += `<g transform="translate(${f(860 - 110 * k)} ${f(1680 - 230 * k)}) rotate(-24)"><path d="M-48 0 Q-52 -130 0 -150 Q52 -130 48 0 L54 240 H-54 Z" fill="${SKIN[1]}" stroke="${INK}" stroke-width="6"/></g>`; }
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.05, 540, 1100);
  s += S.head(t, TURN + .05, 'Before walking in, | they *check* *the* *reviews.*', { col: '#fff', acc: PEACH, size: 80, y: 230 });
  return s;
}

// ---------- 8.2–10.15 COST: hers had three, all old ----------
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  const R = [['“Nice cake.”', '2 years ago'], ['“Good coffee.”', '2 years ago'], ['“OK.”', '3 years ago']];
  R.forEach(([q, ago], i) => {
    const a = D.stagger(COST + .05, i, .14), y = 640 + i * 230, k = seg(t, a, a + .4);
    if (k <= 0) return;
    const x = (i % 2 ? 1 : -1) * 700 * (1 - eo(k)) + D.settle(t, a + .4, 14, 2.4, 6);
    sc += `<g transform="translate(${f(x)} 0) rotate(${[-3, 2, -1][i]} 540 ${y + 90})"><rect x="160" y="${y}" width="760" height="190" rx="24" fill="#fff" stroke="${INK}" stroke-width="6"/>` + stars(210, y + 56, [4, 3, 3][i], 22) + W.T(q, 200, y + 130, 44, INK, { a: 'start', w: 800, ls: -1 }) + W.T(ago, 880, y + 60, 28, RED, { a: 'end', mono: 1, w: 700, ls: 0 }) + `</g>`;
  });
  for (let i = 0; i < 3; i++) sc += W.cobweb(i % 2 ? 1080 : 0, 600 + i * 300, 160, seg(t, COST + .7, COST + 1.3), i % 2 ? -1 : 1);
  // her, gutted, watching the café opposite fill up
  sc += `<circle cx="540" cy="1470" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(540 + D.settle(t, COST + .6, 8, 1.8, 3), 1480, t, { ...owner, mood: 'sad', s: .85 });
  sc += D.light(540, 1100, 600, .18);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.05, 540, 1300);
  s += S.head(t, COST + .05, 'Hers had three. | *All* *old.*', { col: INK, acc: RED, size: 96, y: 260 });
  return s;
}

// ---------- 10.15–14 FIX: after each visit a review request goes out by itself; reply drafted for her ----------
const NEW = [11.4, 11.9, 12.4, 12.9];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  sc += `<circle cx="540" cy="1000" r="520" fill="${PALE}" opacity=".55"/>`;
  let inner = `<rect x="212" y="520" width="656" height="96" fill="${INK}"/>` + W.T('After her visit · sent by itself', 236, 580, 30, '#fff', { a: 'start' });
  const r1 = Z.chatRow(240, 650, 600, 'Thanks for coming in!|Got a minute to leave|a quick review?', 'out', { size: 34, col: C.green });
  inner += rise(seg(t, FIX + .3, FIX + .65), r1.svg, 80);
  if (t > 10.95) inner += rise(seg(t, 10.95, 11.3), `<rect x="250" y="860" width="580" height="120" rx="24" fill="#fff" stroke="${INK}" stroke-width="5"/>` + stars(330, 920, 5, 34), 60);
  const [n, last] = Z.count(t, NEW);
  inner += `<rect x="250" y="1020" width="580" height="210" rx="24" fill="${PAPER}"/>` + W.T('Her café', 540, 1080, 40, INK) + W.T('reviews', 540, 1212, 34, GREY, { ls: 0 });
  const bump = last == null ? 1 : 1 + .18 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<g transform="translate(540 1162) scale(${f(bump)})">` + W.T(String(3 + n * 6), 0, 6, 80, C.green) + `</g>`;
  if (t > 12.4) inner += rise(seg(t, 12.4, 12.75), `<rect x="250" y="1260" width="580" height="84" rx="20" fill="${INK}"/>` + W.T('Reply drafted for you ✓', 540, 1314, 34, '#fff', { ls: 0 }), 60);
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .5)));
  sc += `<g transform="translate(0 ${f(40 + py)})">` + W.phone(190, 440, 700, 1040, inner, { demo: false }) + `</g>`;
  // she's busy again, smiling only now, once it's fixed
  if (t > 12.6) sc += rise(seg(t, 12.6, 13.0), `<circle cx="900" cy="1660" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(900, 1670, t, { ...owner, mood: 'happy', s: .85 }), 120);
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += S.head(t, FIX + .1, 'Now every happy | customer gets asked. | *By* *itself.*', { col: INK, acc: '#fff', size: 72, y: 140 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PALE, 0.4) + S.wipe(t, TURN, INK, 0.4) + S.wipe(t, COST, PAPER, 0.4) + S.wipe(t, FIX, PEACH, 0.45);
    s += V.endCard(t, END, 'dark', 'Comment REVIEWS', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
