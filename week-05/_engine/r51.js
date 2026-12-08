// WEEK-05 #1 · Tue 8 Dec · WEBSITES · problem: no website, only Instagram (dog groomer)
// Hook: groomer washing a dog, likes popping on her phone, diary on the wall empty →
// story: a new customer googles a groomer, finds only her Instagram → real turn ~6 s: Instagram asks him to log in →
// he books the groomer with a website → payoff: her own site (prices, hours, Book) → end card Comment GOOGLE (spoken).
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const V = require('./w5');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.0, END = 13.85;
const STORY = 3.3, TURN = 6.1, CONS = 8.0, PAY = 10.1;
const G = 1500;

const owner = { female: true, hair: 'pony', hairCol: HAIR.brown, skin: SKIN[2], top: '#2a9d8f', bottom: '#2f3a4a', acc: { apron: '#3d5a80' }, blinkPh: .5 };
const cust = { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], top: '#e07b39', bottom: '#3d3a38', acc: { beard: 1 }, blinkPh: 1.2 };

// ---------- grooming room ----------
function room(t, o = {}) {
  let s = W.room(t, { wall: '#dff1f5', floor: '#b9c7cf', pattern: 'tiles', pcol: 'rgba(255,255,255,.55)', fy: G - 40 });
  // diary board on the wall
  s += `<rect x="70" y="560" width="330" height="420" rx="18" fill="#fff" stroke="${INK}" stroke-width="7"/>` + W.T('DIARY', 235, 625, 44, INK, { ls: 2 });
  ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((d, i) => {
    const y = 690 + i * 60;
    s += W.T(d, 100, y, 30, '#5f6368', { a: 'start', mono: 1, w: 700, ls: 0 });
    s += o.full ? `<rect x="190" y="${y - 30}" width="180" height="38" rx="10" fill="${C.green}" opacity="${f(clamp((t - o.full - i * .12) / .2))}"/>` : `<path d="M190 ${y - 10} H370" stroke="#d9d4cf" stroke-width="6" stroke-dasharray="14 12"/>`;
  });
  // grooming table + dog
  s += `<rect x="470" y="1210" width="460" height="34" rx="12" fill="#9aa3ad"/><rect x="520" y="1244" width="24" height="${G - 1244 - 40}" fill="#7d8794"/><rect x="860" y="1244" width="24" height="${G - 1244 - 40}" fill="#7d8794"/>`;
  s += `<path d="M900 1210 V820 H700" stroke="#7d8794" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M700 820 V900" stroke="${C.red}" stroke-width="8"/>`;
  s += V.dog(640, 1212, t, { s: 1.05, col: '#e2b77e', dark: '#b98a52', bubbles: o.bubbles !== false, happy: 1 });
  return s;
}
// her phone on the shelf: hearts popping up, likes counter racing
function likesPhone(t, x, y) {
  const n = Math.floor(120 + clamp(t / 3) * 380);
  const rise = 190;
  let s = `<rect x="${x - 120}" y="${y + 150}" width="260" height="18" rx="6" fill="#c9a26b"/>`;
  s += `<rect x="${x - 70}" y="${y - 40}" width="140" height="200" rx="22" fill="${INK}"/><rect x="${x - 60}" y="${y - 26}" width="120" height="172" rx="14" fill="#fde8ef"/>`;
  s += `<rect x="${x - 50}" y="${y - 14}" width="100" height="90" rx="8" fill="#e9d3b0"/><circle cx="${x + 18}" cy="${y + 18}" r="22" fill="#fff" opacity=".6"/>`;
  s += W.T('♥ ' + n, x, y + 120, 30, C.red, { ls: 0 });
  for (let i = 0; i < 6; i++) {
    const p = (t * .9 + i / 6) % 1;
    s += `<text x="${f(x - 40 + i * 18 + Math.sin(p * 8 + i) * 30)}" y="${f(y - 40 - p * rise)}" font-size="${f(40 + 20 * (i % 2))}" fill="${C.red}" opacity="${f(Math.sin(p * Math.PI))}" font-family="Archivo">♥</text>`;
  }
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = room(t);
  s += Ch.person(910, G + 30, t, { ...owner, pose: 'reach', mood: t > 2.2 ? 'sad' : 'smile', s: .95, dir: -1 });
  s += likesPhone(t, 230, 1150);
  if (t > 2.3) s += M.qmarks(235, 760, t, 2.3, 3);
  s += S.head(t, -2, 'Her dog photos get | *loads* *of* *likes…* | and her diary’s *empty.*', { col: INK, acc: C.red, size: 82, y: 130 });
  return s;
}

// ---------- 3.3–6.1 STORY: a new customer searches ----------
function result(x, y, w, url, title, sub, o = {}) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="170" rx="18" fill="${o.hi ? '#fff8e1' : '#fff'}" stroke="${o.hi ? C.gold : '#e6e2de'}" stroke-width="${o.hi ? 6 : 3}"/>`;
  g += W.T(url, x + 26, y + 44, 24, '#4d5156', { a: 'start', mono: 1, w: 700, ls: 0 });
  g += W.T(title, x + 26, y + 96, 36, '#1a0dab', { a: 'start', w: 800, ls: -.5 });
  g += W.T(sub, x + 26, y + 140, 25, '#4d5156', { a: 'start', w: 800, ls: 0 });
  return g;
}
function search(t, x, y, w, rows, a) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="1000" fill="#fff"/>`;
  s += `<rect x="${x + 20}" y="${y + 30}" width="${w - 40}" height="80" rx="40" fill="#f1f3f4"/>`;
  const q = 'dog groomer near me', n = Math.floor(clamp((t - a) / .7) * q.length);
  s += W.T(q.slice(0, n) + (n < q.length && (t * 3) % 1 > .5 ? '|' : ''), x + 60, y + 82, 32, INK, { a: 'start', w: 800, ls: 0 });
  rows.forEach((r, i) => { const at = a + .8 + i * .25; if (t > at) s += W.pop(x + w / 2, y + 220 + i * 190, eb(seg(t, at, at + .3)), result(x + 20, y + 140 + i * 190, w - 40, ...r)); });
  return s;
}
function sofaMan(t, x, y, mood) {
  let s = `<rect x="${x - 170}" y="${y - 150}" width="340" height="150" rx="40" fill="#8e7cc3"/><rect x="${x - 190}" y="${y - 90}" width="380" height="100" rx="30" fill="#7a68b0"/>`;
  s += Ch.head(x - 40, y - 210, t, { ...cust, mood, s: .8 });
  s += V.dog(x + 90, y - 60, t, { s: .42, col: '#8a5a3c', dark: '#6b4329', happy: 1 });
  return s;
}
function story(t) {
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  const rows = [['instagram.com › yourgroomers', 'Your Groomers (@yourgroomers)', 'Instagram photos and videos', { hi: t > 5.2 }], ['facebook.com › groups', 'Dog owners Stockport', 'Who’s a good groomer?']];
  s += W.phone(300, 430, 700, 1080, search(t, 322, 494, 656, rows, STORY + .3), { k: eb(seg(t, STORY + .05, STORY + .35)), demo: false });
  if (t > 5.3) s += M.ripple(560, 760, t, 5.35);
  s += Ch.person(165, 1590, t, { ...cust, pose: 'phoneIdle', mood: 'smile', s: .85, acc: { ...cust.acc, phone: '#bfe3f2' } });
  s += V.dog(150, 1600, t, { s: .4, col: '#8a5a3c', dark: '#6b4329', happy: 1 });
  s += S.head(t, STORY + .05, 'A new customer | *found* *her* *page.*', { col: INK, acc: C.red, size: 92, y: 150 });
  return s;
}

// ---------- 6.1–8.0 TURN: Instagram login wall ----------
function turn(t) {
  const lt = t - TURN;
  let inner = `<rect x="322" y="494" width="656" height="1000" fill="#fafafa"/>`;
  // blurred grid of her photos behind
  for (let i = 0; i < 9; i++) inner += `<rect x="${330 + (i % 3) * 216}" y="${700 + Math.floor(i / 3) * 216}" width="208" height="208" fill="${['#e9d3b0', '#cfe9f5', '#f2b8cc'][i % 3]}" opacity=".7"/>`;
  inner += `<rect x="322" y="494" width="656" height="1000" fill="#fff" opacity=".55"/>`;
  // her page: lovely photos, but no prices and no book button; he messages, no reply
  inner = `<rect x="322" y="494" width="656" height="1000" fill="#fff"/>` +
    `<circle cx="400" cy="560" r="44" fill="#f2b8cc"/>` + W.T('yourgroomers', 470, 572, 30, INK, { a: 'start', ls: 0 }) +
    `<rect x="340" y="630" width="620" height="54" rx="12" fill="#efefef"/>` + W.T('Bio: Dog grooming · Stockport · DM me', 650, 666, 24, '#555', { ls: 0 });
  for (let i = 0; i < 6; i++) inner += `<rect x="${336 + (i % 3) * 212}" y="${700 + Math.floor(i / 3) * 212}" width="204" height="204" rx="6" fill="${['#e9d3b0', '#cfe9f5', '#f2b8cc'][i % 3]}"/>` + `<circle cx="${438 + (i % 3) * 212}" cy="${790 + Math.floor(i / 3) * 212}" r="40" fill="#fff" opacity=".6"/>`;
  const k = eb(seg(lt, .25, .55));
  inner += W.pop(650, 1250, k, `<rect x="350" y="1140" width="600" height="230" rx="24" fill="#fff" stroke="#dbdbdb" stroke-width="4"/>` +
    `<rect x="440" y="1165" width="480" height="70" rx="35" fill="#3797f0"/>` + W.T('How much for a wash and cut?', 680, 1210, 26, '#fff', { ls: 0 }) +
    W.T(lt > 1.0 ? 'Sent · no reply' : 'Sent', 870, 1275, 24, '#8a8a8a', { ls: 0 }) +
    (lt > 1.0 ? W.T('No prices · No Book button', 650, 1335, 28, '#e0463a', { ls: 0 }) : ''));
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = 0; i < 20; i++) s += `<circle cx="${(i * 197) % 1080}" cy="${(i * 331) % 1920}" r="${4 + i % 3 * 3}" fill="#3a3634"/>`;
  s += W.phone(300, 430, 700, 1080, inner, { k: 1, demo: false });
  s += `<circle cx="180" cy="1640" r="130" fill="#fff" stroke="${C.peach}" stroke-width="8"/>` + Ch.head(180, 1650, t, { ...cust, mood: lt > .6 ? 'shock' : 'tired', s: 1 });
  if (lt > .9) s += Ch.bubble(250, 1400, 'How much|is it?', seg(lt, .9, 1.1), { tail: -40, size: 42 });
  s += S.head(t, TURN + .05, 'No prices. | *No* *reply.*', { col: '#fff', acc: C.peach, size: 88, y: 150 });
  return s;
}

// ---------- 8.0–10.1 CONSEQUENCE: he books the one with a website ----------
function cons(t) {
  const lt = t - CONS;
  let s = `<rect width="1080" height="1920" fill="#fff4dc"/>`;
  let inner = `<rect x="322" y="494" width="656" height="1000" fill="#fff"/>`;
  inner += `<rect x="322" y="494" width="656" height="120" fill="#3f9a5c"/>` + W.T('Groomer down the road', 650, 570, 36, '#fff', { ls: -.5 });
  ['Prices', 'Opening hours', 'Photos'].forEach((x, i) => inner += W.T('✓ ' + x, 380, 690 + i * 70, 36, INK, { a: 'start', w: 800, ls: 0, op: clamp((lt - .2 - i * .15) / .2) }));
  inner += `<rect x="380" y="930" width="540" height="110" rx="55" fill="#3f9a5c"/>` + W.T(lt > 1.1 ? 'Booked ✓ Sat 10:00' : 'Book a slot', 650, 1000, 40, '#fff', { ls: 0 });
  if (lt > .9) inner += M.ripple(650, 985, t, CONS + .95);
  s += W.phone(300, 430, 700, 1080, inner, { k: eb(seg(lt, .0, .3)), demo: false });
  if (lt > 1.15) s += confetti(650, 1000, CONS + 1.15, t, 18);
  // her, sad, in a little circle
  s += `<circle cx="170" cy="1660" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(170, 1670, t, { ...owner, mood: 'sad', s: .95 });
  s += S.head(t, CONS + .05, 'So he booked the one | *with* *a* *website.*', { col: INK, acc: C.red, size: 88, y: 150 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF: her own website ----------
function site(t, x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="1000" fill="#fff"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="300" fill="#2a9d8f"/>` + W.T('Your Groomers', x + w / 2, y + 120, 52, '#fff', { ls: -1.5 }) + W.T('Dog grooming · Stockport', x + w / 2, y + 175, 28, '#d6f2ee', { w: 800, ls: 0 });
  s += V.dog(x + w / 2 - 20, y + 300, t, { s: .42, happy: 1 });
  const items = [['Price list', 10.6], ['Opening hours', 10.9], ['Reviews', 11.2]];
  items.forEach(([n, a], i) => { if (t > a) s += W.pop(x + w / 2, y + 375 + i * 100, eb(seg(t, a, a + .25)), `<rect x="${x + 40}" y="${y + 335 + i * 100}" width="${w - 80}" height="80" rx="20" fill="#f1f7f6"/>` + W.T(n, x + 80, y + 388 + i * 100, 36, INK, { a: 'start', w: 800, ls: 0 }) + `<circle cx="${x + w - 90}" cy="${y + 375 + i * 100}" r="26" fill="${C.green}"/><path d="M${x + w - 102} ${y + 375 + i * 100} l9 10 l17 -19" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`); });
  if (t > 11.6) s += W.pop(x + w / 2, y + 735, eb(seg(t, 11.6, 11.9)), `<rect x="${x + 40}" y="${y + 680}" width="${w - 80}" height="110" rx="55" fill="${C.red}"/>` + W.T(t > 12.4 ? 'Booked ✓' : 'Book a slot', x + w / 2, y + 750, 44, '#fff', { ls: 0 }));
  if (t > 12.2) s += M.ripple(x + w / 2, y + 735, t, 12.25);
  return s;
}
function payoff(t) {
  let s = room(t, { full: 12.5 }) + `<rect width="1080" height="1920" fill="${INK}" opacity="${f(.78 * (1 - seg(t, 12.6, 12.9)))}"/>`;
  if (t < 12.75) s += W.phone(330, 460, 680, 1000, site(t, 352, 524, 636), { k: eb(seg(t, PAY + .05, PAY + .35)) * (1 - seg(t, 12.6, 12.75)), demo: false });
  else { s += Ch.person(910, G + 30, t, { ...owner, pose: 'celebrate', mood: 'happy', s: .95, dir: -1 }); s += confetti(240, 800, 12.8, t, 20); }
  s += S.head(t, PAY + .1, 'Now he’d find her | *prices,* *hours* *and* *a* | *Book* *button.*', t < 12.75 ? { col: '#fff', acc: C.peach, size: 80, y: 120 } : { col: INK, acc: C.red, size: 80, y: 120 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, CONS, '#fff4dc', 0.4) + S.wipe(t, PAY, '#2a9d8f', 0.45);
    s += V.endCard(t, END, 'dark', 'Comment GOOGLE', 'Free check · no sales call');
    return s;
  },
};
