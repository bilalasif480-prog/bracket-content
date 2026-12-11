// WEEK-05 #4 · Fri 11 Dec · rebuilt 11 Dec (Bilal: "make it like the 1,700 salon story, simple")
// Same story as the winner (single-reels/2026-12-04-salon-hands-full): hands full → calls pile up unanswered →
// "not one called back" → they ordered next door → the fix works by itself → "I can fix this for you." Comment ORDER.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 13.85;
const STORY = 3.3, TURN = 6.1, STREET = 8.0, PAY = 10.15;
const G = 1480;

const chef = { hair: 'short', hairCol: HAIR.black, skin: SKIN[2], top: '#fff', bottom: '#2f3a4a', acc: { chef: 1, apron: C.red, beard: 1 }, blinkPh: .6 };
const cust = [
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: '#3a7bd5', bottom: '#2f3a4a', blinkPh: .2 },
  { hair: 'short', hairCol: HAIR.brown, skin: SKIN[2], top: '#3f9a5c', bottom: '#4a4a4a', blinkPh: .9 },
  { female: true, hair: 'curly', hairCol: HAIR.black, skin: SKIN[4], top: C.gold, bottom: '#2f3a4a', blinkPh: 1.6 },
];

// ---------- the kitchen: both hands on the wok ----------
function kitchen(t, o = {}) {
  let s = W.room(t, { wall: '#fbe3c8', floor: '#c9b7a3', pattern: 'tiles', pcol: 'rgba(255,255,255,.6)', fy: G - 40 });
  if (o.chef) s += o.chef; // the chef stands BEHIND the counter, at the wok
  s += W.counter(60, 1220, 960, 240, '#9aa3ad', '#7d8794');
  s += `<rect x="440" y="1160" width="320" height="40" rx="10" fill="${INK}"/>`;
  const fl = Math.sin(t * 20);
  if (!o.calm) for (let i = 0; i < 5; i++) s += `<path d="M${490 + i * 52} 1160 q${f(-20 + fl * 10)} -60 0 -${f(90 + 30 * Math.sin(t * 13 + i))} q${f(20 - fl * 10)} 50 0 90z" fill="${i % 2 ? '#ffc23c' : C.red}" opacity=".9"/>`;
  s += `<path d="M470 1130 q130 70 260 0" fill="${INK}"/>`;
  return s;
}
const RINGS = [0.1, 0.65, 1.2, 1.75, 2.3, 2.85];
function counterPhone(t, n) {
  const b = RINGS.some(a => t >= a && t < a + .45);
  const jx = b ? Math.sin(t * 90) * 7 : 0;
  let s = `<g transform="translate(${f(200 + jx)} 1180) rotate(${f(b ? Math.sin(t * 70) * 4 : 0)})"><rect x="-80" y="-30" width="160" height="56" rx="12" fill="${INK}"/><rect x="-70" y="-22" width="140" height="40" rx="7" fill="${b ? '#bfe3f2' : '#5a6470'}"/></g>`;
  if (b) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s += `<path d="M${f(200 + sd * (110 + i * 22))} ${1140 + i * 12} q${sd * 12} 14 0 28" stroke="${C.red}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>`;
  if (n > 0) s += Ch.notifBadge(275, 1120, String(n), 1);
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = kitchen(t, { chef: Ch.person(600, G - 40, t, { ...chef, pose: 'reach', mood: 'tired', sweat: t > 1.6, s: 1.0 }) });
  const n = RINGS.filter(a => t >= a).length;
  s += counterPhone(t, n);
  RINGS.forEach(a => s += Ch.impact(200, 1000, seg(t, a, a + .45), 'RING', { r: 64, fill: '#fff', stroke: INK, col: C.red }));
  if (t > 2.2) s += Ch.bubble(760, 640, 'Can’t stop now!', seg(t, 2.2, 2.4), { tail: -30, size: 42 });
  s += S.head(t, -2, 'He lost *six* *orders* | tonight. Both hands | on the wok.', { col: INK, acc: C.red, size: 84, y: 190 });
  return s;
}

// ---------- 3.3–6.1 STORY: missed calls pile up ----------
const MC = [3.55, 4.0, 4.45, 4.9, 5.35, 5.75];
const TIMES = ['7:02 PM', '7:05 PM', '7:09 PM', '7:12 PM', '7:16 PM', '7:21 PM'];
function callList(t, x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="900" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="96" fill="${INK}"/>` + W.T('Recent calls', x + 30, y + 62, 38, '#fff', { a: 'start' });
  MC.forEach((a, i) => {
    if (t < a) return;
    const k = eb(seg(t, a, a + .3)), yy = y + 116 + i * 128;
    let g = `<rect x="${x + 20}" y="${yy}" width="${w - 40}" height="112" rx="22" fill="#fdeee9"/><circle cx="${x + 78}" cy="${yy + 56}" r="34" fill="${['#3a7bd5', '#3f9a5c', C.gold, '#e07b39', '#8e7cc3', '#3a7bd5'][i]}"/>`;
    g += W.T('Missed call', x + 132, yy + 52, 34, C.red, { a: 'start', w: 800, ls: -.5 }) + W.T('Friday · ' + TIMES[i], x + 132, yy + 92, 24, '#8a847f', { a: 'start', mono: 1, w: 700, ls: 0 });
    s += W.pop(x + w / 2, yy + 56, k, g);
  });
  return s;
}
function story(t) {
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  s += W.phone(250, 470, 720, 1060, callList(t, 272, 534, 676), { k: eb(seg(t, STORY + .05, STORY + .35)), demo: false });
  s += `<circle cx="150" cy="1600" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(150, 1610, t, { ...chef, mood: 'tired', sweat: true, s: .9 });
  s += S.head(t, STORY + .05, 'Missed calls. | *Nobody* *answered.*', { col: INK, acc: C.red, size: 92, y: 190 });
  return s;
}

// ---------- 6.1–8.0 TURN ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = -4; i < 14; i++) { const x = i * 160 + ((t * 120) % 160); s += `<path d="M${f(x)} 0 l-500 1920 h70 l500 -1920 z" fill="#2c2927"/>`; }
  const k = eb(seg(lt, 0, .35)), sc = .6 + .4 * k;
  s += `<g transform="translate(540 560) scale(${f(sc)}) translate(-540 -560)" opacity="${f(clamp(k * 2))}">`;
  s += W.T('Not one of them', 540, 500, 100, '#fff', { ls: -4 }) + W.T('called back.', 540, 640, 120, C.peach, { ls: -4 }) + `</g>`;
  cust.forEach((c, i) => {
    if (lt < .6 + i * .2) return;
    const x = 230 + i * 310, kk = eb(seg(lt, .6 + i * .2, .85 + i * .2));
    s += W.pop(x, 1150, kk, `<circle cx="${x}" cy="1150" r="120" fill="#3d3552" stroke="#fff" stroke-width="6"/>` + Ch.head(x, 1158, t, { ...c, mood: 'smile', s: .95 }) + `<rect x="${x + 64}" y="1130" width="44" height="80" rx="9" fill="${INK}"/><rect x="${x + 70}" y="1138" width="32" height="60" rx="5" fill="#bfe3f2"/>`);
    s += W.T('Ordering…', x, 1340, 34, C.peach, { op: kk });
  });
  return s;
}

// ---------- 8.0–10.15 STREET: the takeaway next door ----------
function street(t) {
  let s = `<rect width="1080" height="1920" fill="#20243d"/>`;
  for (let i = 0; i < 14; i++) s += `<circle cx="${(i * 233) % 1080}" cy="${90 + (i * 97) % 420}" r="4" fill="#fff" opacity=".7"/>`;
  const shopF = (x, w, name, col) => `<rect x="${x}" y="720" width="${w}" height="740" fill="${col}"/><rect x="${x - 10}" y="700" width="${w + 20}" height="40" rx="8" fill="${INK}"/>` + W.sign(x + w / 2, 800, w - 60, 80, name, { bg: INK, size: 32, ls: 1 }) + `<rect x="${x + 40}" y="880" width="${w - 80}" height="230" rx="10" fill="#fff4c8" stroke="${INK}" stroke-width="6"/>`;
  s += shopF(20, 500, 'YOUR TAKEAWAY', '#f2b38a') + shopF(560, 500, 'TAKEAWAY NEXT DOOR', '#9fd3b0');
  s += `<rect x="620" y="1180" width="150" height="280" rx="8" fill="#7a4b2f"/>`;
  s += `<rect y="${G - 20}" width="1080" height="460" fill="#5f6770"/><rect y="${G - 20}" width="1080" height="14" fill="#4c535b"/>`;
  s += Ch.head(270, 1000, t, { ...chef, mood: 'tired', s: .75 });
  cust.forEach((c, i) => {
    const x = S.tw(t, STREET + i * .12, STREET + 1.0 + i * .12, -160 - i * 190, 990 - i * 140, k => k);
    const arrived = t > STREET + 1.0 + i * .12;
    s += Ch.person(x, G + 30, t + i * .3, { ...c, pose: arrived ? 'thumbs' : 'walk', mood: arrived ? 'happy' : 'smile', s: .82, ph: i * .3 });
  });
  if (t > 9.05) s += W.pop(810, 960, eb(seg(t, 9.05, 9.35)), `<g transform="rotate(-6 810 960)"><rect x="640" y="900" width="340" height="110" rx="18" fill="${C.green}" stroke="${INK}" stroke-width="6"/>` + W.T('ORDERED ✓', 810, 975, 54, '#fff') + `</g>`);
  s += S.head(t, STREET + .05, 'They’d ordered from | the *place* *next* *door.*', { col: '#fff', acc: C.peach, size: 84, y: 190 });
  return s;
}

// ---------- 10.15–13.85 PAYOFF: orders come in by themselves ----------
function orderFeed(t, x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="860" fill="#f6f3ef"/><rect x="${x}" y="${y}" width="${w}" height="96" fill="${C.red}"/>` + W.T('Your Takeaway · orders', x + 30, y + 60, 34, '#fff', { a: 'start' });
  const O = [[10.6, 'Chicken curry + chips', '7:02 PM'], [11.15, 'Garlic naan x2', '7:05 PM'], [11.7, 'Family meal', '7:09 PM'], [12.25, 'Lamb kebab', '7:12 PM']];
  O.forEach(([a, item, tm], i) => {
    if (t < a) return;
    const k = eb(seg(t, a, a + .3)), yy = y + 120 + i * 150;
    s += W.pop(x + w / 2, yy + 62, k, `<rect x="${x + 20}" y="${yy}" width="${w - 40}" height="124" rx="22" fill="#fff" stroke="${C.green}" stroke-width="5"/>` + W.T('New order ✓', x + 50, yy + 50, 32, C.green, { a: 'start', w: 800, ls: 0 }) + W.T(item + ' · ' + tm, x + 50, yy + 96, 28, INK, { a: 'start', w: 700, ls: 0 }));
  });
  return s;
}
function payoff(t) {
  let s = kitchen(t, { chef: Ch.person(600, G - 40, t, { ...chef, pose: 'reach', mood: 'happy', s: 1.0 }) }) + `<rect width="1080" height="1920" fill="${INK}" opacity=".72"/>`;
  s += W.phone(250, 440, 640, 1000, orderFeed(t, 272, 504, 596), { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  if (t > 12.6) s += confetti(570, 1560, 12.6, t, 22);
  s += S.head(t, PAY + .1, 'Now orders come in | *by* *themselves.*', { col: '#fff', acc: C.peach, size: 84, y: 190 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < STREET ? turn(t) : t < PAY ? street(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, STREET, '#20243d', 0.4) + S.wipe(t, PAY, C.red, 0.45);
    s += V.endCard(t, END, 'peach', 'Comment ORDER', 'Free check · no sales call');
    return s;
  },
};
