// WEEK-06 #4 · Fri 18 Dec · Café · few, old, unanswered reviews (sheet rows 19, 42) · Comment REVIEWS
// Owner feels: watching customers walk past to the place opposite, helpless. Customer feels: wants the safe choice.
// Beats: people stop at her door, check their phone, walk across the road (lost 1→9) → same coffee, empty tables →
// before walking in, they check reviews (shown on a phone) → hers: three, all old → after each visit a review request goes out by itself.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 14.0;
const STORY = 3.3, TURN = 6.1, COST = 8.2, FIX = 10.15;
const MINT = '#8fd0c0', CREAM = '#fff1dc';
const owner = { female: true, hair: 'pony', hairCol: HAIR.black, skin: SKIN[3], top: MINT, bottom: '#2f3a4a', acc: { apron: '#fff' }, blinkPh: .5 };
const PPL = [
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: '#3a7bd5' }, { hair: 'short', hairCol: HAIR.black, skin: SKIN[4], top: C.gold },
  { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[2], top: '#8e7cc3' }, { hair: 'buzz', hairCol: HAIR.brown, skin: SKIN[1], top: '#3f9a5c' },
  { female: true, hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[0], top: '#e07b39' }, { hair: 'spiky', hairCol: HAIR.black, skin: SKIN[3], top: '#2f5fa8' },
];

function awning(x, w, col) { let s = ''; for (let i = 0; i < w / 60; i++) s += `<path d="M${x + i * 60} 760 h60 v70 q-30 30 -60 0 z" fill="${i % 2 ? '#fff' : col}" stroke="${INK}" stroke-width="4"/>`; return s; }
function street(t) {
  let s = `<rect width="1080" height="1920" fill="#ffe9c9"/>`;
  s += `<rect x="30" y="700" width="500" height="800" fill="${CREAM}" stroke="${INK}" stroke-width="7"/><rect x="20" y="690" width="520" height="70" rx="8" fill="${INK}"/>` + W.T('YOUR CAFÉ', 280, 740, 42, '#fff', { ls: 3 }) + awning(30, 500, MINT);
  s += `<rect x="70" y="900" width="260" height="340" rx="10" fill="#e9f5f9" stroke="${INK}" stroke-width="6"/><rect x="360" y="980" width="140" height="520" fill="#a36a43" stroke="${INK}" stroke-width="6"/>`;
  s += Ch.head(200, 1100, t, { ...owner, mood: 'sad', s: .8 });
  s += `<rect x="560" y="700" width="490" height="800" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="550" y="690" width="510" height="70" rx="8" fill="${INK}"/>` + W.T('CAFÉ OPPOSITE', 805, 740, 42, '#fff', { ls: 3 }) + awning(560, 490, C.red);
  s += `<rect x="600" y="900" width="240" height="340" rx="10" fill="#fff4c8" stroke="${INK}" stroke-width="6"/><rect x="870" y="980" width="140" height="520" fill="#3b2a22" stroke="${INK}" stroke-width="6"/>`;
  for (let i = 0; i < 3; i++) s += Ch.head(650 + i * 70, 1120 + (i % 2) * 20, t + i, { ...PPL[i + 3], mood: 'happy', s: .5 });
  s += `<rect y="1500" width="1080" height="420" fill="#c9c1b6"/><rect y="1500" width="1080" height="16" fill="#b0a79b"/>`;
  return s;
}

// ---------- 0–3.3 HOOK ----------
const GO = [-0.2, 0.15, 0.5, 0.85, 1.2, 1.55, 1.9, 2.25, 2.6];
function hook(t) {
  let s = street(t);
  GO.forEach((a, i) => {
    const lt = t - a; if (lt < -0.5 || lt > 1.05) return;
    const c = PPL[i % PPL.length];
    let x, pose = 'walk';
    if (lt < 0) { x = 300; pose = 'phone'; } else x = 300 + 640 * eo(clamp(lt / 1.0));
    const op = 1 - seg(lt, .85, 1.05);
    s += `<g opacity="${f(op)}">` + Ch.person(x, 1530, t + i * .2, { ...c, pose, mood: 'smile', s: .8, ph: i * .3 }) + `</g>`;
  });
  s += `<path d="M380 1440 C520 1380 700 1380 860 1440" stroke="${C.red}" stroke-width="10" fill="none" stroke-dasharray="20 16"/><path d="M860 1440 l-34 -6 l16 -30z" fill="${C.red}"/>`;
  const [n, last] = Z.count(t, GO.map(a => a + .15));
  s += Z.chip(540, 600, 'CUSTOMERS LOST', n, last, t, { w: 600, h: 120 });
  s += S.head(t, -2, 'She lost *nine* | *customers* *today.* | To the café opposite.', { col: INK, acc: C.red, size: 76, y: 150 });
  return s;
}

// ---------- 3.3–6.1 STORY: same coffee, empty tables ----------
function story(t) {
  let s = W.room(t, { wall: '#f9e3c6', floor: '#b58a63', pattern: 'bricks', pcol: 'rgba(0,0,0,.05)', fy: 1440, boards: 1 });
  s += W.counter(560, 1100, 460, 340, '#8f5c3b', '#6e4329');
  s += `<rect x="580" y="940" width="420" height="160" rx="10" fill="#e9f5f9" stroke="${INK}" stroke-width="5" opacity=".9"/>`;
  for (let i = 0; i < 4; i++) s += `<circle cx="${640 + i * 100}" cy="1060" r="36" fill="${['#c9853f', '#f3c6d3', '#7a4b2f', '#ffd27a'][i]}" stroke="${INK}" stroke-width="4"/>`;
  // empty tables
  for (const tx of [180, 400]) s += `<ellipse cx="${tx}" cy="1260" rx="110" ry="26" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="${tx - 8}" y="1270" width="16" height="170" fill="${INK}"/>`;
  const wipe = Math.sin(t * 9) * 40;
  s += Ch.person(220, 1480, t, { ...owner, pose: 'reach', mood: 'sad', s: 1.0 });
  s += `<rect x="${f(310 + wipe)}" y="1222" width="70" height="26" rx="8" fill="${C.gold}"/>`;
  s += S.head(t, STORY + .05, 'Same coffee. | Same street. | Her tables: *empty.*', { col: INK, acc: C.red, size: 84, y: 220 });
  return s;
}

// ---------- 6.1–8.2 TURN: they check the reviews ----------
function card(x, y, name, stars, line1, line2, good, k) {
  return W.pop(x + 300, y + 120, k, `<rect x="${x}" y="${y}" width="600" height="250" rx="26" fill="#fff" stroke="${good ? C.green : '#d9d4cf'}" stroke-width="6"/>` + W.T(name, x + 30, y + 64, 42, INK, { a: 'start' }) + Z.starRow(x + 48, y + 112, stars, 22) + W.T(line1, x + 30, y + 180, 30, good ? C.green : C.red, { a: 'start', w: 800, ls: 0 }) + W.T(line2, x + 30, y + 222, 26, '#8a847f', { a: 'start', w: 800, ls: 0 }));
}
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="#28323e"/>`;
  let inner = `<rect x="210" y="580" width="660" height="90" fill="${INK}"/>` + W.T('cafés nearby', 250, 640, 34, '#fff', { a: 'start', mono: 1, w: 700, ls: 0 });
  inner += card(240, 700, 'Your Café', 3, '3 reviews · newest 2 years ago', 'No replies from the owner', false, eb(seg(t, TURN + .2, TURN + .45)));
  inner += card(240, 990, 'Café Opposite', 5, 'Lots of new reviews', 'The owner replies to every one', true, eb(seg(t, TURN + .6, TURN + .85)));
  if (t > TURN + 1.4) inner += W.pop(540, 1340, eb(seg(t, TURN + 1.4, TURN + 1.6)), `<rect x="340" y="1290" width="400" height="96" rx="48" fill="${C.green}"/>` + W.T('Directions ▸', 540, 1352, 40, '#fff'));
  s += W.phone(180, 500, 720, 1000, inner, { k: eb(seg(t, TURN, TURN + .3)), demo: false });
  s += S.head(t, TURN + .05, 'Before walking in, | they *check* *the* *reviews.*', { col: '#fff', acc: C.gold, size: 80, y: 230 });
  return s;
}

// ---------- 8.2–10.15 COST: hers had three, all old ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="${CREAM}"/>`;
  const R = [['“Nice cake.”', '2 years ago'], ['“Good coffee.”', '2 years ago'], ['“OK.”', '3 years ago']];
  R.forEach(([q, ago], i) => {
    const a = COST + .2 + i * .3, y = 680 + i * 230;
    s += W.pop(540, y + 90, eb(seg(t, a, a + .25)), `<g transform="rotate(${[-3, 2, -1][i]} 540 ${y + 90})"><rect x="160" y="${y}" width="760" height="190" rx="24" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Z.starRow(210, y + 56, [4, 3, 3][i], 22) + W.T(q, 200, y + 130, 44, INK, { a: 'start', w: 800, ls: -1 }) + W.T(ago, 880, y + 60, 28, '#8a847f', { a: 'end', mono: 1, w: 700, ls: 0 }) + `</g>`);
  });
  for (let i = 0; i < 3; i++) s += W.cobweb(i % 2 ? 1080 : 0, 620 + i * 300, 160, seg(t, COST + .9, COST + 1.4), i % 2 ? -1 : 1);
  s += `<circle cx="540" cy="1480" r="100" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(540, 1490, t, { ...owner, mood: 'sad', s: .8 });
  s += S.head(t, COST + .05, 'Hers had three. | *All* *old.*', { col: INK, acc: C.red, size: 96, y: 260 });
  return s;
}

// ---------- 10.15–14 FIX: a review request goes out by itself after each visit ----------
const NEW = [11.4, 11.9, 12.4, 12.9];
function fix(t) {
  let s = `<rect width="1080" height="1920" fill="${MINT}"/>`;
  let inner = `<rect x="212" y="520" width="656" height="96" fill="${INK}"/>` + W.T('After her visit · sent by itself', 236, 580, 30, '#fff', { a: 'start' });
  const r1 = Z.chatRow(240, 650, 600, 'Thanks for coming in!|Got a minute to leave|a quick review?', 'out', { size: 34, col: C.green });
  inner += W.pop(540, 650 + r1.h / 2, eb(seg(t, FIX + .3, FIX + .55)), r1.svg);
  if (t > 10.95) inner += W.pop(540, 920, eb(seg(t, 10.95, 11.2)), `<rect x="250" y="860" width="580" height="120" rx="24" fill="#fff" stroke="${INK}" stroke-width="5"/>` + Z.starRow(330, 920, 5, 34));
  const [n, last] = Z.count(t, NEW);
  inner += `<rect x="250" y="1020" width="580" height="210" rx="24" fill="#f3f2f2"/>` + W.T('Your Café', 540, 1080, 40, INK) + W.T('reviews', 540, 1212, 34, '#5f5a56', { ls: 0 });
  inner += `<g transform="translate(540 1162) scale(${f(last && t - last < .25 ? 1.2 : 1)})">` + W.T(String(3 + n * 6), 0, 6, 80, C.green) + `</g>`;
  if (t > 12.4) inner += W.pop(540, 1300, eb(seg(t, 12.4, 12.7)), `<rect x="250" y="1260" width="580" height="84" rx="20" fill="${C.gold}"/>` + W.T('Reply drafted for you ✓', 540, 1314, 34, INK, { ls: 0 }));
  s += `<g transform="translate(0 40)">` + W.phone(190, 440, 700, 1040, inner, { k: eb(seg(t, FIX + .05, FIX + .35)), demo: false }) + `</g>`;
  if (t > 12.9) s += confetti(540, 1545, 12.9, t, 22);
  s += S.head(t, FIX + .1, 'Now every happy | customer gets asked. | *By* *itself.*', { col: INK, acc: '#fff', size: 72, y: 140 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, '#f9e3c6', 0.4) + S.wipe(t, TURN, '#28323e', 0.4) + S.wipe(t, COST, CREAM, 0.4) + S.wipe(t, FIX, MINT, 0.45);
    s += V.endCard(t, END, 'peach', 'Comment REVIEWS', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
