// WEEK-06 #2 · Wed 16 Dec · Florist · website contact form doesn't send (sheet row 32) · Comment FORM
// Owner feels: puzzled, then gutted ("why is it so quiet?"). Customer feels: ignored.
// Beats: three quote requests sent, each falls into nowhere (quotes lost 1→3) → inbox empty all week → the site said
// "Sent!", the message never arrived (shown) → they ordered from another florist → every message lands on her phone + auto reply.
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
const PINK = '#fde4ea', LEAF = '#3f8f5a';
const flo = { female: true, hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[0], top: LEAF, bottom: '#2f3a4a', acc: { apron: '#f3c6d3', earrings: 1 }, blinkPh: .3 };
const CUS = [
  { female: true, hair: 'long', hairCol: HAIR.dark, skin: SKIN[3], top: '#8e7cc3' },
  { hair: 'short', hairCol: HAIR.blond, skin: SKIN[0], top: '#3a7bd5' },
  { female: true, hair: 'curly', hairCol: HAIR.black, skin: SKIN[4], top: C.gold },
];
const ASK = ['Wedding flowers?', 'Funeral wreath?', 'Office flowers?'];

function bouquet(x, y, s = 1, t = 0, droop = 0) {
  let g = `<path d="M-30 0 L0 120 L30 0 Z" fill="#f3c6d3" stroke="${INK}" stroke-width="5"/>`;
  const cols = [C.red, '#ff8fb1', C.gold, '#b48ae0', '#ff8360'];
  for (let i = 0; i < 7; i++) { const a = (-70 + i * 23) * Math.PI / 180, r = 60 - droop * 30; g += `<path d="M0 10 L${f(Math.sin(a) * r)} ${f(-Math.cos(a) * r + droop * 40)}" stroke="${LEAF}" stroke-width="6"/><circle cx="${f(Math.sin(a) * r)}" cy="${f(-Math.cos(a) * r + droop * 40)}" r="20" fill="${cols[i % 5]}"/>`; }
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${g}</g>`;
}
function envelope(x, y, rot, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})"><rect x="-60" y="-40" width="120" height="80" rx="8" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M-60 -40 L0 8 L60 -40" stroke="${INK}" stroke-width="6" fill="none"/></g>`;
}
function shopFront(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="#cfe3d6"/>`;
  s += `<rect x="60" y="1000" width="960" height="480" fill="#fff6f8" stroke="${INK}" stroke-width="8"/><rect x="40" y="960" width="1000" height="70" rx="10" fill="${LEAF}"/>` + W.T('YOUR FLORIST', 540, 1010, 44, '#fff', { ls: 4 });
  s += `<rect x="100" y="1070" width="520" height="300" rx="10" fill="#e9f5f9" stroke="${INK}" stroke-width="6"/>`;
  for (let i = 0; i < 4; i++) s += bouquet(170 + i * 125, 1300, .8, t, o.droop || 0);
  s += `<rect x="700" y="1080" width="250" height="400" rx="8" fill="#7a4b2f" stroke="${INK}" stroke-width="6"/><circle cx="920" cy="1290" r="12" fill="${C.gold}"/>`;
  s += `<rect y="1480" width="1080" height="440" fill="#b9b2aa"/>`;
  return s;
}

// ---------- 0–3.3 HOOK: three requests sent, each falls into nowhere ----------
const SENDS = [-0.2, 0.75, 1.7];
function hook(t) {
  let s = shopFront(t);
  // the florist, happily working, never sees it
  s += Ch.person(830, 1560, t, { ...flo, pose: 'phoneIdle', mood: 'happy', s: .95 });
  s += bouquet(905, 1290, .7, t);
  // the hole in the pavement
  s += `<ellipse cx="380" cy="1560" rx="190" ry="44" fill="${INK}"/><ellipse cx="380" cy="1552" rx="170" ry="34" fill="#000"/>`;
  SENDS.forEach((a, i) => {
    const x = 200 + i * 340, y = 620;
    const sent = t > a + .15, k = eb(seg(t, a - .3, a));
    s += W.pop(x, y, i === 0 ? 1 : k, `<rect x="${x - 145}" y="${y - 150}" width="290" height="290" rx="34" fill="${INK}"/><rect x="${x - 131}" y="${y - 126}" width="262" height="236" rx="20" fill="#fff"/>` + Ch.head(x, y - 60, t, { ...CUS[i], mood: 'smile', s: .5 }) + W.T(ASK[i], x, y + 20, 28, INK, { ls: 0 }) + `<rect x="${x - 80}" y="${y + 44}" width="160" height="54" rx="27" fill="${sent ? C.green : C.red}"/>` + W.T(sent ? 'Sent ✓' : 'Send', x, y + 81, 30, '#fff', { ls: 0 }));
    // envelope arc into the hole
    const lt = t - a - .15;
    if (lt > 0 && lt < 1.0) {
      const k2 = clamp(lt / .85), ex = x + (380 - x) * k2, ey = y + 160 + (1540 - y - 160) * k2 * k2 - Math.sin(k2 * Math.PI) * 120;
      s += envelope(ex, ey, k2 * 200, 1 - .5 * seg(lt, .7, 1));
    }
  });
  const [n, last] = Z.count(t, SENDS.map(a => a + 0.15));
  s += Z.chip(540, 870, 'QUOTES LOST', n, last, t, { w: 480, h: 120 });
  s += S.head(t, -2, '*Three* *people* asked | her for a quote. | She never knew.', { col: INK, acc: C.red, size: 80, y: 150 });
  return s;
}

// ---------- 3.3–6.1 STORY: empty inbox, quiet shop ----------
function story(t) {
  let s = `<rect width="1080" height="1920" fill="${PINK}"/>`;
  s += W.counter(60, 1260, 960, 260, '#c98f6b', '#a8704f');
  const droop = seg(t, STORY, TURN);
  s += bouquet(150, 1180, 1, t, droop) + bouquet(930, 1180, 1, t, droop);
  // laptop with the inbox
  s += `<rect x="250" y="700" width="580" height="400" rx="20" fill="${INK}"/><rect x="270" y="720" width="540" height="360" rx="10" fill="#fff"/><path d="M200 1100 h680 l-30 40 h-620 z" fill="#5a5552"/>`;
  s += `<rect x="270" y="720" width="540" height="80" fill="${LEAF}"/>` + W.T('Inbox', 300, 775, 40, '#fff', { a: 'start' });
  const spin = (t * 400) % 360;
  s += `<g transform="translate(760 760) rotate(${f(spin)})"><path d="M-18 0 a18 18 0 1 1 6 13" stroke="#fff" stroke-width="7" fill="none"/></g>`;
  s += W.T('0', 540, 960, 150, '#d9d4cf') + W.T('new messages', 540, 1030, 38, '#8a847f', { ls: 0 });
  s += Ch.head(540, 1390, t, { ...flo, mood: 'sad', s: .95 });
  // days ticking past
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], d = Math.min(4, Math.floor((t - STORY) / .5));
  s += W.T(days[d], 880, 620, 60, C.red, { mono: 1, w: 700, ls: 0 });
  s += S.head(t, STORY + .05, 'Her inbox: *empty.* | All week.', { col: INK, acc: C.red, size: 92, y: 230 });
  return s;
}

// ---------- 6.1–8.2 TURN: the site says Sent!, the message never arrives ----------
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="#2b2140"/>`;
  const lt = t - TURN;
  let inner = `<rect x="182" y="600" width="456" height="80" fill="${LEAF}"/>` + W.T('Your Florist · Contact', 204, 652, 30, '#fff', { a: 'start' });
  ['Name: Amy', 'Wedding, 14 June', '40 guests. Quote?'].forEach((v, i) => inner += `<rect x="204" y="${710 + i * 100}" width="412" height="76" rx="14" fill="#f3f2f2" stroke="#d9d4cf" stroke-width="3"/>` + W.T(v, 226, 758 + i * 100, 30, INK, { a: 'start', w: 800, ls: 0 }));
  const sent = lt > .5;
  inner += `<rect x="234" y="1020" width="352" height="90" rx="45" fill="${sent ? C.green : C.red}"/>` + W.T(sent ? 'Sent! ✓' : 'Send', 410, 1080, 44, '#fff');
  s += W.phone(160, 520, 500, 700, inner, { k: eb(seg(t, TURN, TURN + .25)), demo: false });
  if (lt > .25 && lt < .5) s += `<circle cx="410" cy="1060" r="${f(20 + (lt - .25) * 200)}" fill="none" stroke="#fff" stroke-width="6" opacity=".7"/>`;
  // the envelope sets off towards her shop… and drops
  if (lt > .6) {
    const k = clamp((lt - .6) / .7);
    const ex = 470 + 360 * Math.min(1, k * 1.6), ey = 1000 - 150 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) + Math.max(0, k - .62) * 1400;
    s += `<path d="M470 1000 Q650 820 830 860" stroke="#fff" stroke-width="5" stroke-dasharray="14 14" fill="none" opacity=".5"/>`;
    s += envelope(ex, ey, Math.max(0, k - .62) * 300, 1);
  }
  // her shop, waiting
  s += `<rect x="740" y="1240" width="280" height="260" rx="14" fill="#fff6f8" stroke="${INK}" stroke-width="6"/><rect x="730" y="1210" width="300" height="50" rx="8" fill="${LEAF}"/>` + W.T('HER SHOP', 880, 1246, 30, '#fff', { ls: 2 }) + bouquet(880, 1430, .7, t);
  if (lt > 1.4) s += Z.stamp(700, 1380, 'NEVER ARRIVED', seg(t, TURN + 1.4, TURN + 1.65), { size: 52, rot: -10 });
  s += S.head(t, TURN + .05, 'Her website said *‘Sent!’* | It never reached her.', { col: '#fff', acc: C.gold, size: 76, y: 220 });
  return s;
}

// ---------- 8.2–10.15 COST: they ordered from another florist ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  s += `<rect x="90" y="620" width="900" height="300" rx="20" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="70" y="590" width="940" height="70" rx="12" fill="#4a6fa5"/>` + W.T('ANOTHER FLORIST', 540, 640, 44, '#fff', { ls: 3 });
  for (let i = 0; i < 5; i++) s += bouquet(200 + i * 170, 860, .8, t);
  CUS.forEach((c, i) => {
    const a = COST + .15 + i * .25, x = S.tw(t, a, a + .7, 1300, 220 + i * 320);
    s += Ch.person(x, 1500, t + i * .3, { ...c, pose: t > a + .7 ? 'thumbs' : 'walk', mood: 'happy', s: .85, dir: -1, ph: i * .2 });
    if (t > a + .7) s += bouquet(x - 50, 1150, .75, t) + W.pop(x, 1020, eb(seg(t, a + .7, a + .95)), `<rect x="${x - 110}" y="975" width="220" height="70" rx="20" fill="${C.green}"/>` + W.T('Ordered ✓', x, 1022, 34, '#fff', { ls: 0 }));
  });
  s += S.head(t, COST + .05, 'So they asked | *another* *florist.*', { col: INK, acc: '#fff', size: 92, y: 230 });
  return s;
}

// ---------- 10.15–14 FIX: every message lands on her phone; the customer gets a reply ----------
const NOTE = [[10.55, 'Wedding, 14 June · 40 guests'], [11.25, 'Funeral wreath · Friday'], [11.95, 'Office flowers · weekly']];
function fix(t) {
  let s = `<rect width="1080" height="1920" fill="${PINK}"/>`;
  s += W.counter(60, 1380, 960, 200, '#c98f6b', '#a8704f') + bouquet(140, 1300, .9, t) + bouquet(950, 1300, .9, t);
  let inner = `<rect x="212" y="460" width="656" height="1000" fill="#1d2b3a"/>` + W.T('12:41', 540, 620, 110, '#fff', { ls: -2 }) + W.T('Wednesday', 540, 680, 32, '#cfd8e3', { ls: 0 });
  NOTE.forEach(([a, txt], i) => {
    if (t < a) return; const k = eo(seg(t, a, a + .3)), y = 740 + i * 170 - (1 - k) * 80;
    inner += `<g opacity="${f(k)}"><rect x="236" y="${f(y)}" width="608" height="150" rx="26" fill="#fff"/><circle cx="290" cy="${f(y + 52)}" r="26" fill="${LEAF}"/>` + W.T('New quote request', 334, y + 62, 32, INK, { a: 'start', w: 900, ls: 0 }) + W.T(txt, 262, y + 116, 28, '#5f5a56', { a: 'start', w: 800, ls: 0 }) + `</g>`;
  });
  if (t > 12.6) {
    const k = eb(seg(t, 12.6, 12.9));
    inner += W.pop(540, 1340, k, `<rect x="236" y="1270" width="608" height="140" rx="26" fill="${C.green}"/>` + W.T('Auto reply sent to each:', 540, 1322, 28, '#e6f6ee', { ls: 0 }) + W.T('“Thanks! Your quote today.”', 540, 1378, 32, '#fff', { ls: 0 }));
  }
  s += W.phone(190, 400, 700, 1080, inner, { k: eb(seg(t, FIX + .05, FIX + .35)), demo: false, screen: '#1d2b3a' });
  s += `<circle cx="900" cy="1600" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(900, 1610, t, { ...flo, mood: 'happy', s: .85 });
  if (t > 12.6) s += confetti(540, 1560, 12.6, t, 20);
  s += S.head(t, FIX + .1, 'Now every message | *lands* *on* *her* *phone.*', { col: INK, acc: C.red, size: 80, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PINK, 0.4) + S.wipe(t, TURN, '#2b2140', 0.4) + S.wipe(t, COST, C.peach, 0.4) + S.wipe(t, FIX, LEAF, 0.45);
    s += V.endCard(t, END, 'paper', 'Comment FORM', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
