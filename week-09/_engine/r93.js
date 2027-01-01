// WEEK-09 #3 · Sat 9 Jan · Fish and chip shop · NEW (rule 9) · Not on the map (sheet rows 118, 119, 5, 127) · Comment MAP
// Owner feels: Friday-night fryer hot, fish ready, and people walk straight past his window to next door. Worried,
//  confused (why not him?), then gutted. Customer feels: hungry, searches "chippy near me", follows the first pin.
// Story on paper: HOOK he's big behind his counter; above him the map everyone's looking at has a pin for "Chippy Next
//  Door" and nothing for him; people walk past his window following it; CUSTOMERS LOST 1→8 → STORY he checks on his own
//  phone, big: next door, a fish bar, a chip shop... "Your Chippy: not found" → TURN bright, his doorway: a woman stands
//  right outside, her phone says "Chippy Next Door · 1 min", she walks past him → COST eight portions on his counter
//  stamped LOST → FIX his pin lands on the map with "Open now · Menu"; people walk in 1→8; he serves, happy.
// Generic names only ("Your Chippy", "Chippy Next Door"). No brand names, no price. Brand colours; green only for open/in.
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
const owner = { hair: 'bald', hairCol: HAIR.grey, skin: SKIN[0], top: PAPER, bottom: INK, acc: { apron: RED, glasses: true }, blinkPh: .4 };
const LOST = [0.3, 0.62, 0.94, 1.26, 1.58, 1.9, 2.22, 2.54];
const PEOPLE = [['long', HAIR.brown, SKIN[1], RED, 1], ['short', HAIR.black, SKIN[3], INK, 0], ['pony', HAIR.blond, SKIN[0], PEACH, 1], ['curly', HAIR.dark, SKIN[4], GREY, 0], ['bun', HAIR.ginger, SKIN[1], INK, 1], ['buzz', HAIR.brown, SKIN[2], RED, 0], ['afro', HAIR.black, SKIN[3], PEACH, 1], ['spiky', HAIR.brown, SKIN[0], GREY, 0]];

// map card: roads, next door's pin, and (optionally) his
function mapCard(x, y, w, h, t, o = {}) {
  const id = 'mp' + x + y;
  let s = `<rect x="${x + 8}" y="${y + 12}" width="${w}" height="${h}" rx="30" fill="#000" opacity=".16"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="#efe9e2" stroke="${INK}" stroke-width="7"/>`;
  let m = `<path d="M${x} ${y + h * .62} H${x + w} M${x + w * .3} ${y} V${y + h} M${x + w * .72} ${y} V${y + h}" stroke="#fff" stroke-width="34"/><path d="M${x} ${y + h * .25} L${x + w} ${y + h * .4}" stroke="#fff" stroke-width="20"/>`;
  m += `<rect x="${x + w * .78}" y="${y + h * .7}" width="${w * .18}" height="${h * .22}" rx="8" fill="#d9eadf"/>`;
  const hx = o.hx ?? x + w * .3, hy = o.hy ?? y + h * .62;
  // people dots walking from near him to the next-door pin
  (o.walk || []).forEach(L => { const k = seg(t, L - .3, L + .25); if (k <= 0 || k >= 1) return; const px = hx + (x + w * .72 - hx) * D.eio(k); m += `<circle cx="${f(px)}" cy="${f(hy)}" r="20" fill="${PEACH}" stroke="#fff" stroke-width="6"/>`; });
  s += N.clip(id, x, y, w, h, m, 30);
  s += N.pin(x + w * .72, y + h * .62, RED, 1);
  s += N.card(x + w * .5, y + 24, w * .47, 96, 'Chippy Next Door', { size: 42, sw: 5, rx: 22 });
  if (o.him) s += N.pin(hx, hy, GREEN, o.him) + (o.him > .5 ? N.card(x + 24, y + 24, w * .44, 96, 'Your Chippy', { size: 42, bg: GREEN, fg: '#fff', sw: 5, rx: 22 }) : '');
  else s += `<circle cx="${hx}" cy="${hy}" r="46" fill="none" stroke="${GREY}" stroke-width="6" stroke-dasharray="14 10"/>` + N.card(x + 24, y + 24, w * .44, 96, 'Your Chippy: ?', { size: 42, bg: '#fff', fg: GREY, stroke: GREY, sw: 5, rx: 22 });
  return s;
}
// his shop inside: tiles, fryer, counter; him big behind the counter
function shop(t, o = {}) {
  let s = `<rect x="0" y="${o.y0 ?? 950}" width="1080" height="1000" fill="${PAPER}"/>`;
  for (let x = 0; x < 1080; x += 90) for (let y = o.y0 ?? 950; y < 1560; y += 90) s += `<rect x="${x + 4}" y="${y + 4}" width="82" height="82" fill="#fff" opacity=".6"/>`;
  s += `<rect x="40" y="1180" width="300" height="260" rx="14" fill="${MUTE}" stroke="${INK}" stroke-width="6"/><rect x="70" y="1210" width="240" height="70" rx="8" fill="#ffc23c" opacity=".8"/>`; // fryer
  return s;
}
function fryer(t, o = {}) {
  const x = o.x ?? 320, s = o.s ?? 1.9;
  return Ch.person(x, o.y ?? 2150, t, { ...owner, pose: o.pose || 'idle', mood: o.mood || 'sad', s, headTilt: o.tilt || 0, sweat: o.sweat, look: o.look || [1, 0], limbs: o.limbs });
}
const counter = (y = 1560) => `<rect x="0" y="${y}" width="1080" height="${1920 - y}" fill="${RED}"/><rect x="0" y="${y}" width="1080" height="34" fill="${INK}"/>`;
function walker(i, x, y, t, s = .82, o = {}) { const p = PEOPLE[i]; return Ch.person(x, y, t + i * .3, { hair: p[0], hairCol: p[1], skin: p[2], top: p[3], bottom: INK, female: !!p[4], pose: o.pose || 'phone', acc: { phone: '#fff' }, mood: 'smile', s, dir: o.dir ?? 1 }); }

// ---------- 0–3.0 HOOK ----------
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  sc += shop(t) + fryer(t, { mood: n < 2 ? 'sad' : n < 5 ? 'shock' : 'sad', tilt: 8 + D.settle(t, last ?? 0, 8, 2, 4), sweat: n > 3, look: [1, -.2] });
  // next door's bright front on the right, inside the window line
  sc += `<rect x="760" y="950" width="320" height="610" fill="${PEACH}"/><rect x="760" y="950" width="320" height="120" fill="${INK}"/>` + W.T('NEXT DOOR', 920, 1030, 44, '#fff', { ls: 1 });
  sc += `<rect x="740" y="950" width="26" height="610" fill="${INK}"/>`;
  sc += counter(1700);
  for (let i = 0; i < 4; i++) sc += `<g transform="translate(${150 + i * 250} 1800) rotate(${(i % 3 - 1) * 4})"><path d="M-100 -46 L100 -54 L110 46 L-90 54 Z" fill="${PAPER}" stroke="${INK}" stroke-width="6"/><path d="M-80 -16 L90 -24" stroke="${MUTE}" stroke-width="5"/></g>`;
  // people walking past his window to next door, looking at their phones
  LOST.forEach((L, i) => { const k = seg(t, L - .45, L + .35); if (k <= 0 || k >= 1) return; sc += walker(i, -120 + 1240 * D.eio(k), 2000, t, .85); });
  sc += mapCard(40, 430, 1000, 360, t, { walk: LOST });
  sc += D.light(320, 1250, 560, .14);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.03, 400, 1250);
  s += `<rect y="0" width="1080" height="410" fill="${RED}"/>`;
  s += S.head(t, -2, 'He lost eight customers | tonight. *The* *map* *sent* | *them* *next* *door.*', { col: '#fff', acc: INK, size: 70, y: 38 });
  s += Z.chip(540, 870, 'CUSTOMERS LOST', n, last, t, { w: 620, h: 120, bg: RED, ls: 44, ns: 92 });
  return s;
}

// ---------- 3.0–5.95 STORY: he checks himself: not found ----------
function story(t) {
  const lt = t - STORY;
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>` + shop(t, { y0: 330 });
  sc += fryer(t, { x: 280, pose: 'phoneIdle', mood: lt < 1.6 ? 'sad' : 'shock', tilt: 10 + D.settle(t, STORY + 1.6, 8, 1.8, 3.5), sweat: true, look: [1, -.4] });
  const x = 470, y = 380, w = 580, h = 1100;
  let inner = `<rect x="${x + 22}" y="${y + 64}" width="${w - 44}" height="120" fill="${INK}"/>` + W.T('chippy near me', x + 56, y + 142, 40, '#fff', { a: 'start', ls: 0, w: 800 });
  [['Chippy Next Door', '1 min'], ['Fish Bar', '6 min'], ['Chip Shop', '9 min']].forEach(([nm, d], i) => {
    const a = D.stagger(STORY + .2, i, .25), yy = y + 220 + i * 170;
    inner += E.rise(seg(t, a, a + .22), `<rect x="${x + 44}" y="${yy}" width="${w - 88}" height="146" rx="20" fill="${PAPER}"/>` + `<circle cx="${x + 96}" cy="${yy + 73}" r="30" fill="${RED}" stroke="${INK}" stroke-width="5"/><circle cx="${x + 96}" cy="${yy + 73}" r="11" fill="#fff"/>` + W.T(nm, x + 150, yy + 66, 40, INK, { a: 'start', ls: -1 }) + W.T(d, x + 150, yy + 118, 32, GREY, { a: 'start', ls: 0, w: 800 }), 40);
  });
  inner += E.rise(seg(t, STORY + 1.3, STORY + 1.55), N.card(x + 40, y + 750, w - 80, 150, '✕ Your Chippy:|not found', { bg: RED, fg: '#fff', size: 44 }), 60);
  const py = 240 * (1 - eo(seg(t, STORY, STORY + .4)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(x, y, w, h, inner, { demo: false }) + `</g>`;
  sc += counter(1620);
  sc += D.light(280, 1200, 560, .18);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 360, 1200);
  s += `<rect y="0" width="1080" height="330" fill="${INK}"/>`;
  s += S.head(t, STORY + .05, 'His shop? | *Not* *on* *the* *map.*', { col: '#fff', acc: PEACH, size: 84, y: 60 });
  return s;
}

// ---------- 5.95–7.8 TURN: she's right outside his door; the map sends her next door ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  // his shopfront: red awning, open door, him big in the doorway
  sc += `<rect x="0" y="560" width="620" height="1100" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>`;
  sc += `<path d="M-10 540 H640 L610 680 H0 Z" fill="${RED}" stroke="${INK}" stroke-width="6"/>` + W.T('YOUR CHIPPY', 310, 640, 56, '#fff', { ls: 1 });
  sc += `<rect x="120" y="760" width="400" height="900" fill="#fbe9dc" stroke="${INK}" stroke-width="6"/>`;
  sc += `<rect x="470" y="1000" width="170" height="100" rx="14" fill="${GREEN}" stroke="${INK}" stroke-width="5"/>` + W.T('OPEN', 555, 1065, 40, '#fff', { ls: 1 });
  const reach = t > TURN + .9;
  sc += Ch.person(320, 1660, t, { ...owner, pose: reach ? 'reach' : 'idle', mood: reach ? 'shock' : 'sad', s: 1.65, headTilt: D.settle(t, TURN + .9, 9, 1.8, 3.5), look: [1, 0] });
  sc += `<rect x="0" y="1660" width="1080" height="260" fill="${INK}"/>`;
  // her, right outside, then she walks off to the right
  const k = seg(t, TURN + .95, COST);
  sc += walker(2, 760 + 420 * D.eio(k), 1700, t, 1.05, { pose: k > 0 ? 'phone' : 'phoneIdle', dir: 1 });
  // her phone, big
  const px = 640, py2 = 560;
  let inner = `<rect x="${px + 22}" y="${py2 + 64}" width="376" height="90" fill="${INK}"/>` + W.T('Map', px + 50, py2 + 124, 36, '#fff', { a: 'start' });
  inner += `<rect x="${px + 22}" y="${py2 + 154}" width="376" height="300" fill="#efe9e2"/><path d="M${px + 80} ${py2 + 400} H${px + 340} V${py2 + 230}" stroke="${RED}" stroke-width="14" fill="none" stroke-dasharray="4 18" stroke-linecap="round"/>`;
  inner += `<circle cx="${px + 80}" cy="${py2 + 400}" r="18" fill="${PEACH}" stroke="#fff" stroke-width="5"/>` + N.pin(px + 340, py2 + 240, RED, 1);
  inner += W.T('Chippy Next Door', px + 44, py2 + 520, 38, INK, { a: 'start', ls: -1 }) + W.T('1 min →', px + 44, py2 + 574, 38, RED, { a: 'start', ls: 0 });
  const sw = 600 * (1 - eo(seg(t, TURN, TURN + .35)));
  sc += `<g transform="translate(${f(sw + 600 * D.eio(seg(t, TURN + 1.2, COST)))} 0)">` + W.phone(px, py2, 420, 640, inner, { demo: false }) + `</g>`;
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.03, 540, 1100);
  s += `<rect y="0" width="1080" height="330" fill="${PALE}"/>`;
  s += S.head(t, TURN + .05, 'She was right | *outside* *his* *door.*', { col: INK, acc: RED, size: 82, y: 70 });
  return s;
}

// ---------- 7.8–9.5 COST: eight portions, no one to sell them to ----------
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>` + shop(t, { y0: 330 });
  sc += fryer(t, { x: 300, y: 1830, mood: 'sad', s: 1.9, tilt: 8 + D.settle(t, COST + .9, 6, 1.6, 3) });
  sc += counter(1400);
  for (let i = 0; i < 8; i++) {
    const x = 130 + (i % 4) * 273, y = 1560 + Math.floor(i / 4) * 200, a = D.stagger(COST + .1, i, .1);
    sc += `<g transform="translate(${x} ${y}) rotate(${(i % 3 - 1) * 4})"><path d="M-110 -50 L110 -60 L120 50 L-100 60 Z" fill="${PAPER}" stroke="${INK}" stroke-width="6"/><path d="M-90 -20 L100 -28" stroke="${MUTE}" stroke-width="5"/></g>`;
    sc += Z.stamp(x, y + 6, 'LOST', seg(t, a, a + .22), { size: 40, rot: -8 });
  }
  sc += Z.chip(680, 560, 'Lost tonight', 8, null, t, { w: 600, h: 140, bg: RED, ls: 48, ns: 104 });
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.035, 540, 1300);
  s += `<rect y="0" width="1080" height="330" fill="${INK}"/>`;
  s += S.head(t, COST + .05, 'Eight customers. | *Gone.*', { col: '#fff', acc: PEACH, size: 100, y: 70 });
  return s;
}

// ---------- 9.5–12.6 FIX: his pin lands; people walk in ----------
const IN = [10.15, 10.45, 10.75, 11.05, 11.35, 11.65, 11.95, 12.25];
function fix(t) {
  const [n, last] = Z.count(t, IN);
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/>` + shop(t, { y0: 950 });
  sc += fryer(t, { x: 300, y: 2020, mood: t > 10.3 ? 'happy' : 'sad', pose: t > 10.3 ? 'point' : 'idle', s: 1.9, tilt: 3 * Math.sin(t * 3) });
  sc += counter(1620);
  // customers arriving at his counter (heads over the counter, right side)
  for (let i = 0; i < Math.min(n, 4); i++) sc += walker(i, 640 + i * 110, 2150, t, 1.0, { pose: 'idle', dir: -1 });
  sc += mapCard(40, 380, 1000, 420, t, { him: eo(seg(t, FIX + .3, FIX + .7)), walk: [] });
  // dots arrive at his pin
  IN.forEach(a => { const k = seg(t, a - .45, a); if (k <= 0 || k >= 1) return; sc += `<circle cx="${f(1000 - 700 * D.eio(k))}" cy="${f(380 + 420 * .62 + 120 * (1 - D.eio(k)))}" r="20" fill="${PEACH}" stroke="#fff" stroke-width="6"/>`; });
  sc += E.rise(seg(t, FIX + .6, FIX + .9), N.card(40, 820, 1000, 100, 'Open now · Menu · Directions', { bg: '#fff', fg: INK, size: 42, sw: 6 }), 30);
  if (n > 0) sc += Z.chip(720, 1040, 'Walked in', n, last, t, { w: 480, h: 124, bg: GREEN, ls: 44, ns: 92 });
  let s = D.cam(sc, t, FIX, END, 1.0, 1.03, 540, 1000);
  s += `<rect y="0" width="1080" height="330" fill="${PEACH}"/>`;
  s += S.head(t, FIX + .1, 'Now he’s | *on* *the* *map.*', { col: INK, acc: '#fff', size: 90, y: 60 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PEACH, 0.3) + S.wipe(t, TURN, PALE, 0.35) + S.wipe(t, COST, INK, 0.35) + S.wipe(t, FIX, PEACH, 0.4);
    s += V.endCard(t, END, 'dark', 'Comment MAP', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
