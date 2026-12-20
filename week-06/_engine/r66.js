// WEEK-06 #6 · Sun 20 Dec · Bike repair shop · not showing on the map / in local search (sheet rows 55, 2) · Comment MAP
// Owner feels: gutted and baffled. He's open, ready, and watches customers who were right next to him go to shops miles away.
// Customer feels: stranded with a flat tyre, just wants the nearest fix.
// Rebuilt 20 Dec 2026 (daily review), was built 12 Dec before Past mistakes 20–26:
//  - item 21: brand colours only (ink, red, paper, peach; green only for "found him"). Was teal, mint map, mustard, sky blue.
//  - item 25: frame 1 counted searches ("SEARCHED NEARBY 1→40"). Now it counts what he loses: "CUSTOMERS LOST" 1→9,
//    each customer dot starting right beside his shop and travelling to a far pin. Voice line 1 re-recorded to match.
//  - item 26: the owner wasn't on screen in 0–3.3 s and looked neutral in 3.3–6 s. Now he stands big in his doorway in the
//    hook, worried, head following each lost customer, and paces worried in the story beat while people pass his window.
//  - item 20: last three hooks were red phone (17), paper street (18), peach board (19). This one is ink, split: map above,
//    his shop below. Turn on peach with an ink band; peach end card rising from below (last three: red, ink, paper).
//  - motion/sound brief (17 Dec): wind-up moves, pins land with a settle, staggered drops, one light spot and one slow
//    camera per beat, director sound kit (cues/r66-sfx.json), music hushed before the fix.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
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
const MAP = '#e8e4e1', BLOCK = '#d9d3ce';
const mech = { hair: 'short', hairCol: HAIR.ginger, skin: SKIN[0], top: PEACH, bottom: INK, acc: { beard: 1 }, blinkPh: .2 };
const rider = { female: true, hair: 'pony', hairCol: HAIR.dark, skin: SKIN[3], top: RED, bottom: INK, blinkPh: .8 };
const rise = (k, inner, d = 140) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;

function pin(x, y, col, o = {}) {
  const s = o.s ?? 1;
  let g = `<path d="M0 0 C-40 -50 -46 -70 -46 -92 A46 46 0 1 1 46 -92 C46 -70 40 -50 0 0 Z" fill="${col}" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="-92" r="17" fill="#fff"/>`;
  return `<g transform="translate(${f(x)} ${f(y + (o.dy || 0))}) scale(${f(s)} ${f(s * (1 + (o.sq || 0)))})">${g}</g>`;
}
function bike(x, y, s = 1, spin = 0, o = {}) {
  const fr = o.frame || RED;
  const w = (cx, flat) => flat
    ? `<g transform="translate(${cx} 0)"><ellipse cx="0" cy="12" rx="74" ry="56" fill="none" stroke="${INK}" stroke-width="10"/><path d="M-50 12 H50" stroke="${MUTE}" stroke-width="4"/></g>`
    : `<g transform="translate(${cx} 0) rotate(${f(spin)})"><circle r="70" fill="none" stroke="${INK}" stroke-width="10"/><path d="M-70 0 H70 M0 -70 V70 M-50 -50 L50 50 M-50 50 L50 -50" stroke="${MUTE}" stroke-width="4"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${w(-110, false)}${w(110, o.flat)}<path d="M-110 0 L-30 -100 H60 L110 0 M-30 -100 L0 0 L60 -100 M-40 -130 h40 M60 -100 l10 -50 h30" stroke="${fr}" stroke-width="12" fill="none" stroke-linejoin="round"/></g>`;
}
// his body (shoulders + apron) under a big head
function torso(x, y, w, col = PEACH) {
  return `<path d="M${x - w} 1920 Q${x - w + 10} ${y + 40} ${x - w * .45} ${y} L${x + w * .45} ${y} Q${x + w - 10} ${y + 40} ${x + w} 1920 Z" fill="${col}" stroke="${INK}" stroke-width="7"/>` +
    `<path d="M${x - w * .45} ${y + 60} H${x + w * .45} V1920 H${x - w * .45} Z" fill="${INK}" opacity=".85"/><path d="M${x - w * .45} ${y + 60} L${x - w * .3} ${y} M${x + w * .45} ${y + 60} L${x + w * .3} ${y}" stroke="${INK}" stroke-width="10"/>`;
}

// ---------- 0–3.3 HOOK: ink; map above (customers right beside his shop all go to far pins), his shop below ----------
const CX = 540, CY = 880; // his shop on the map
const FAR = [[175, 700], [905, 710], [915, 1130], [165, 1120]];
const NEAR = [[370, 720], [705, 985], [425, 1030], [710, 735], [330, 890], [760, 880], [565, 1070], [560, 700], [330, 1060]];
const LOST = NEAR.map((_, i) => 0.12 + i * 0.31); // arrival at a far pin = one customer lost (last 2.6)
function mapCard(x0, y0, w, h, t) {
  let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="34" fill="${MAP}"/>`;
  for (const y of [y0 + 140, y0 + h - 100]) s += `<rect x="${x0}" y="${y - 22}" width="${w}" height="44" fill="#fff"/>`;
  for (const x of [x0 + 210, x0 + w - 230]) s += `<rect x="${x - 22}" y="${y0}" width="44" height="${h}" fill="#fff"/>`;
  for (let i = 0; i < 12; i++) { const bx = x0 + 40 + (i * 173) % (w - 120), by = y0 + 40 + (i * 251) % (h - 100); if (Math.abs(bx + 40 - CX) < 170 && Math.abs(by + 30 - CY) < 120) continue; s += `<rect x="${bx}" y="${by}" width="80" height="58" rx="8" fill="${BLOCK}"/>`; }
  return s;
}
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  // map card
  let m = mapCard(70, 470, 940, 690, t);
  // his shop, no pin: dashed red outline pulsing
  m += `<rect x="${CX - 110}" y="${CY - 65}" width="220" height="130" rx="12" fill="${PEACH}" stroke="${INK}" stroke-width="6"/>` + W.T('HIS SHOP', CX, CY + 14, 34, INK, { ls: 2 });
  m += `<rect x="${CX - 128}" y="${CY - 83}" width="256" height="166" rx="18" fill="none" stroke="${RED}" stroke-width="6" stroke-dasharray="16 12" opacity="${f(.55 + .45 * Math.sin(t * 7))}"/>`;
  // far pins: each one bounces as a customer lands on it
  FAR.forEach(([x, y], j) => {
    const hits = LOST.filter((L, i) => i % 4 === j && t >= L); const lh = hits.length ? hits[hits.length - 1] : null;
    m += pin(x, y, RED, { s: .8, sq: lh == null ? 0 : D.settle(t, lh, .14, 3, 6), dy: lh == null ? 0 : -Math.abs(D.settle(t, lh, 18, 2.5, 7)) });
  });
  // customers: appear right beside his shop, ping, then go (with a wind-up) to a far pin
  NEAR.forEach(([x, y], i) => {
    const L = LOST[i], a = L - .78; if (t < a || t > L + .05) return;
    const [px, py] = FAR[i % 4], k = D.wind(t, L - .42, L, .1, .3);
    const dx = x + (px - x) * k, dy = y + (py - 92 * .8 - y) * k;
    m += `<path d="M${x} ${y} L${f(dx)} ${f(dy)}" stroke="${PEACH}" stroke-width="7" stroke-dasharray="14 10" opacity="${f(k > 0 ? .9 : 0)}"/>`;
    const lp = clamp((t - a) / .4);
    m += `<circle cx="${x}" cy="${y}" r="${f(24 + 50 * lp)}" fill="none" stroke="${INK}" stroke-width="4" opacity="${f(1 - lp)}"/>`;
    m += `<circle cx="${f(dx)}" cy="${f(dy)}" r="22" fill="${INK}" stroke="#fff" stroke-width="5"/>`;
    if (t - a < .36) { const bx = Math.max(170, Math.min(910, x)); m += W.pop(bx, y - 52, eb(seg(t, a, a + .16)), `<rect x="${bx - 92}" y="${y - 88}" width="184" height="52" rx="16" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T('near me?', bx, y - 52, 28, INK, { ls: 0 })); }
  });
  sc += `<clipPath id="mc"><rect x="70" y="470" width="940" height="690" rx="34"/></clipPath><g clip-path="url(#mc)">${m}</g>`;
  // his shop at street level
  sc += `<rect x="0" y="1300" width="1080" height="90" fill="${INK}"/>` + W.T('BIKE REPAIRS', 540, 1362, 50, PEACH, { ls: 6 });
  sc += `<rect x="0" y="1390" width="1080" height="530" fill="${RED}"/>`;
  for (const wx of [40, 760]) { sc += `<rect x="${wx}" y="1440" width="280" height="300" rx="10" fill="${PALE}" stroke="${INK}" stroke-width="7"/>` + bike(wx + 140, 1650, .5, 0, { frame: INK }); }
  sc += `<rect x="360" y="1420" width="360" height="500" fill="${INK}"/>`;
  sc += `<g transform="rotate(${f(D.settle(t, last ?? 0, 6, 1.6, 2.5))} 180 1420)"><rect x="100" y="1420" width="160" height="64" rx="10" fill="${PEACH}" stroke="${INK}" stroke-width="5"/>` + W.T('OPEN', 180, 1465, 36, INK, { ls: 3 }) + `</g>`;
  // him in the doorway, worried, head following each customer out
  const look = last == null ? 0 : ((LOST.indexOf(last) % 4) % 3 === 0 ? -1 : 1) * 14 + D.settle(t, last, 8, 2, 4);
  sc += torso(540, 1760, 170);
  sc += Ch.head(540 + look, 1650, t, { ...mech, mood: 'sad', s: 1.25, dir: look < 0 ? -1 : 1 });
  sc += D.light(540, 1500, 620, .25);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.05, 540, 1100);
  s += Z.chip(540, 1215, 'CUSTOMERS LOST', n, last, t, { w: 640, h: 118, ns: 84, bg: RED });
  s += S.head(t, -2, 'He lost *nine* *customers* | *today.* | None of them found him.', { col: '#fff', acc: PEACH, size: 76, y: 140 });
  return s;
}

// ---------- 3.3–6.1 STORY: open all day; people pass his window with their bikes; he paces, worried ----------
function story(t) {
  const lt = t - STORY;
  let sc = W.room(t, { wall: PAPER, floor: GREY, pattern: 'bricks', pcol: 'rgba(32,30,29,.05)', fy: 1500 });
  // big shop window with the street outside; people pass with bikes, none come in
  sc += `<rect x="50" y="520" width="560" height="600" rx="12" fill="${INK}"/><clipPath id="wn"><rect x="66" y="536" width="528" height="568"/></clipPath>`;
  let out = `<rect x="66" y="536" width="528" height="568" fill="${PALE}"/><rect x="66" y="1010" width="528" height="94" fill="${MUTE}"/>`;
  [0, .9, 1.8].forEach((d, i) => { const k = seg(lt, d - .3, d + 1.3); if (k <= 0 || k >= 1) return; const x = 700 - k * 780; out += bike(x - 70, 990, .42, -t * 160, { frame: [RED, INK, PEACH][i] }) + Ch.person(x, 1040, t, { ...rider, top: [INK, RED, GREY][i], female: i !== 1, hair: ['pony', 'short', 'long'][i], pose: 'walk', mood: 'smile', s: .5, dir: -1 }); });
  sc += `<g clip-path="url(#wn)">${out}</g><path d="M330 520 V1120" stroke="${INK}" stroke-width="12"/>`;
  sc += `<rect x="90" y="560" width="200" height="70" rx="12" fill="${PEACH}" stroke="${INK}" stroke-width="5"/>` + W.T('OPEN', 190, 608, 40, INK, { ls: 4 });
  // wall clock, hours racing by
  const hr = 10 + Math.floor(seg(t, STORY + .1, TURN - .2) * 7.99);
  const ang = seg(t, STORY, TURN) * 360 * 7;
  sc += `<circle cx="850" cy="640" r="120" fill="#fff" stroke="${INK}" stroke-width="10"/><path d="M850 640 L${f(850 + 80 * Math.sin(ang * Math.PI / 180))} ${f(640 - 80 * Math.cos(ang * Math.PI / 180))}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M850 640 L${f(850 + 50 * Math.sin(ang / 12 * Math.PI / 180 + 5.2))} ${f(640 - 50 * Math.cos(ang / 12 * Math.PI / 180 + 5.2))}" stroke="${RED}" stroke-width="11" stroke-linecap="round"/><circle cx="850" cy="640" r="12" fill="${INK}"/>`;
  sc += W.T(`${hr > 12 ? hr - 12 : hr}:00 ${hr >= 12 ? 'PM' : 'AM'}`, 850, 830, 54, RED, { mono: 1, w: 700, ls: 0 });
  // bikes waiting on the rail, repair stand
  sc += `<rect x="640" y="900" width="400" height="16" fill="${INK}"/>` + bike(840, 1010, .62, 0, { frame: INK });
  sc += `<rect x="60" y="1230" width="520" height="40" rx="8" fill="${INK}"/><rect x="80" y="1270" width="30" height="230" fill="${INK}"/><rect x="530" y="1270" width="30" height="230" fill="${INK}"/>` + bike(320, 1200, .7, t * 90, { frame: RED });
  // him: paces a step, looks at the door, worried
  const px = 800 + 40 * Math.sin(lt * 2.2);
  sc += Ch.person(px, 1640, t, { ...mech, pose: lt < 1.3 ? 'shrug' : 'phoneIdle', mood: 'sad', s: 1.05, dir: -1 });
  sc += D.light(px, 1250, 560, .25);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.06, 700, 1250);
  s += S.head(t, STORY + .05, 'Open all day. | *Nobody* *came* *in.*', { col: INK, acc: RED, size: 92, y: 240 });
  return s;
}

// ---------- 6.1–8.2 TURN: on her phone's map, three far pins land; where his shop is, nothing ----------
function turn(t) {
  const lt = t - TURN;
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  const X0 = 210, Y0 = 500, PW = 660, PH = 1000;
  let inner = `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" fill="${MAP}"/>`;
  for (const y of [720, 960, 1200, 1400]) inner += `<rect x="${X0}" y="${y}" width="${PW}" height="28" fill="#fff"/>`;
  for (const x of [380, 650]) inner += `<rect x="${x}" y="${Y0}" width="28" height="${PH}" fill="#fff"/>`;
  for (let i = 0; i < 8; i++) inner += `<rect x="${250 + (i * 137) % 560}" y="${760 + (i * 211) % 600}" width="70" height="50" rx="8" fill="${BLOCK}"/>`;
  inner += `<rect x="${X0 + 40}" y="${Y0 + 90}" width="${PW - 80}" height="84" rx="42" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T('bike repair near me', X0 + PW / 2, Y0 + 145, 34, INK, { ls: 0 });
  // her: you are here
  inner += `<circle cx="540" cy="1080" r="${f(46 + 8 * Math.sin(t * 6))}" fill="${PEACH}" opacity=".45"/><circle cx="540" cy="1080" r="24" fill="${INK}" stroke="#fff" stroke-width="7"/>`;
  [[300, 800, '2.1 mi'], [750, 840, '1.8 mi'], [330, 1400, '2.4 mi']].forEach(([x, y, d], i) => {
    const dr = D.drop(t, D.stagger(TURN + .2, i, .14), .3, 200); if (!dr) return;
    inner += `<g opacity="${f(dr.op)}">` + pin(x, y, RED, { dy: dr.y, sq: dr.sq }) + `</g>`;
    if (t > TURN + .6 + i * .14) inner += rise(seg(t, TURN + .6 + i * .14, TURN + .8 + i * .14), `<rect x="${x - 70}" y="${y + 14}" width="140" height="50" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T(d, x, y + 50, 30, INK, { ls: 0 }), 30);
  });
  // where his shop is: right next to her, nothing
  if (t > TURN + .85) { const k = eb(seg(t, TURN + .85, TURN + 1.1)); inner += W.pop(610, 1180, k, `<circle cx="610" cy="1180" r="${f(74 + 8 * Math.sin(t * 8))}" fill="none" stroke="${RED}" stroke-width="8" stroke-dasharray="14 10"/>` + `<rect x="520" y="1280" width="180" height="56" rx="16" fill="${RED}"/>` + W.T('his shop?', 610, 1319, 32, '#fff', { ls: 0 })); }
  const py = 240 * (1 - eo(seg(t, TURN, TURN + .4)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(X0, Y0, PW, PH, inner, { demo: false }) + `</g>`;
  if (lt > 1.1) sc += Z.stamp(540, 1660, 'NOT ON THE MAP', seg(lt, 1.1, 1.3), { size: 58, rot: -6, col: RED, fill: '#fff' });
  sc += D.light(540, 1150, 620, .16);
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.05, 540, 1150);
  s += `<rect x="0" y="110" width="1080" height="330" fill="${INK}"/>`;
  s += S.head(t, TURN + .05, 'On her map, | *his* *shop* *wasn’t* *there.*', { col: '#fff', acc: PEACH, size: 80, y: 230 });
  return s;
}

// ---------- 8.2–10.15 COST: she pushes her flat-tyre bike right past his door, following her phone; he watches, gutted ----------
function cost(t) {
  const lt = t - COST;
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  // building: upper floor, fascia, shop
  sc += `<rect x="40" y="430" width="640" height="300" fill="${PALE}" stroke="${INK}" stroke-width="7"/><rect x="110" y="490" width="170" height="180" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="440" y="490" width="170" height="180" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
  sc += `<rect x="20" y="730" width="680" height="96" fill="${INK}"/>` + W.T('BIKE REPAIRS', 360, 795, 52, PEACH, { ls: 5 });
  sc += `<rect x="40" y="826" width="640" height="754" fill="${RED}" stroke="${INK}" stroke-width="7"/>`;
  sc += `<rect x="80" y="890" width="330" height="360" rx="10" fill="${PALE}" stroke="${INK}" stroke-width="7"/>`;
  // him at the window, gutted, eyes following her
  const fx = clamp(S.tw(t, COST, FIX, 0, 1, k => k));
  sc += `<path d="M150 1250 Q160 1150 245 1140 Q330 1150 340 1250 Z" fill="${PEACH}" stroke="${INK}" stroke-width="6"/>` + Ch.head(245 + 16 * fx, 1080, t, { ...mech, mood: 'sad', s: .95 });
  sc += `<rect x="450" y="930" width="190" height="650" fill="${INK}"/><rect x="470" y="1290" width="150" height="56" rx="10" fill="${PEACH}"/>` + W.T('OPEN', 545, 1330, 32, INK, { ls: 3 });
  // lamp post
  sc += `<rect x="930" y="700" width="22" height="900" fill="${INK}"/><path d="M941 700 q0 -60 -70 -60 h-30" stroke="${INK}" stroke-width="16" fill="none"/><rect x="810" y="640" width="70" height="44" rx="10" fill="${PEACH}" stroke="${INK}" stroke-width="5"/>`;
  sc += `<rect y="1580" width="1080" height="340" fill="${MUTE}"/><rect y="1580" width="1080" height="14" fill="${GREY}"/>`;
  // her: walking past, eyes on her phone, pushing a bike with a flat tyre
  const x = S.tw(t, COST - .1, FIX + .1, 60, 1010, k => k);
  sc += bike(x + 175, 1575, .72, 0, { frame: INK, flat: true }) + Ch.person(x, 1700, t, { ...rider, pose: 'walk', mood: 'tired', s: .9 });
  // her phone, leading her away
  sc += rise(seg(t, 8.95, 9.2), `<g transform="translate(${f(x)} 0)"><rect x="-150" y="1010" width="300" height="110" rx="24" fill="#fff" stroke="${INK}" stroke-width="5"/>` + pin(-95, 1095, RED, { s: .5 }) + W.T('2.1 miles', 30, 1060, 36, INK, { ls: 0 }) + W.T('that way →', 30, 1100, 28, RED, { ls: 0 }) + `<path d="M-10 1120 l10 26 l10 -26" fill="#fff" stroke="${INK}" stroke-width="5"/></g>`, 40);
  sc += D.light(245, 1080, 560, .2);
  let s = D.cam(sc, t, COST, FIX, 1.04, 1.0, 540, 1150);
  s += S.head(t, COST + .05, 'She walked | *right* *past* *his* *door.*', { col: INK, acc: RED, size: 88, y: 210 });
  return s;
}

// ---------- 10.15–14 FIX: his pin lands on the map, "Open now"; people nearby come to him; he's busy and happy ----------
const COME = [11.0, 11.4, 11.8, 12.2, 12.6];
const FROM = [[150, 640], [930, 760], [880, 1300], [170, 1250], [540, 1380]];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  let m = mapCard(60, 430, 960, 1040, t);
  FAR.forEach(([x, y]) => m += `<g opacity=".5">${pin(x, y + 60, MUTE, { s: .8 })}</g>`);
  m += `<rect x="${CX - 110}" y="${CY - 65}" width="220" height="130" rx="12" fill="${PEACH}" stroke="${INK}" stroke-width="6"/>` + W.T('HIS SHOP', CX, CY + 14, 34, INK, { ls: 2 });
  COME.forEach((a, i) => {
    if (t < a) return; const [x, y] = FROM[i], k = eo(seg(t, a, a + .55));
    m += `<path d="M${x} ${y} L${f(x + (CX - x) * k)} ${f(y + (CY - y) * k)}" stroke="${C.green}" stroke-width="8" stroke-dasharray="16 12"/>`;
    m += `<circle cx="${f(x + (CX - x) * k * .85)}" cy="${f(y + (CY - y) * k * .85)}" r="22" fill="${INK}" stroke="#fff" stroke-width="5" opacity="${f(1 - seg(k, .8, 1))}"/>`;
  });
  const dr = D.drop(t, FIX + .3, .32, 260);
  if (dr) {
    m += `<g opacity="${f(dr.op)}">` + pin(CX, CY - 70, C.green, { dy: dr.y, sq: dr.sq, s: 1.1 }) + `</g>`;
    if (t > FIX + .7) m += W.pop(CX, CY - 300, eb(seg(t, FIX + .7, FIX + .95)), `<rect x="${CX - 140}" y="${CY - 340}" width="280" height="76" rx="20" fill="#fff" stroke="${INK}" stroke-width="5"/>` + W.T('Open now ★', CX, CY - 288, 36, INK, { ls: 0 }));
  }
  sc += `<clipPath id="mf"><rect x="60" y="430" width="960" height="1040" rx="34"/></clipPath><g clip-path="url(#mf)">${m}</g>`;
  const [n, last] = Z.count(t, COME.map(a => a + .55));
  sc += rise(seg(t, 11.3, 11.55), Z.chip(700, 1600, 'FOUND HIM', n, last, t, { bg: C.green, w: 520, h: 120, ns: 84 }), 60);
  // him, happy now, bottom left, a bike in for repair
  sc += torso(250, 1800, 140) + Ch.head(250, 1700, t, { ...mech, mood: 'happy', s: .95 });
  if (t > 13.0) sc += confetti(540, 900, 13.0, t, 20);
  sc += D.light(CX, CY, 620, .14);
  let s = D.cam(sc, t, FIX, END, 1.04, 1.0, 540, 1000);
  s += S.head(t, FIX + .1, 'Now locals find him | *when* *they* *search.*', { col: INK, acc: RED, size: 80, y: 200 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PAPER, 0.4) + S.wipe(t, TURN, PEACH, 0.4) + S.wipe(t, COST, PAPER, 0.4) + S.wipe(t, FIX, PALE, 0.45);
    s += V.endCard(t, END, 'peach', 'Comment MAP', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
