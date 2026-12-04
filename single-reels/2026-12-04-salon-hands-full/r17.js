// REHOOK · SALON · "She lost five bookings today… with both hands full of hair dye."
// Hook (0 s) → story (booking DMs pile up, unanswered) → real turn ~6 s ("Not one of them waited") →
// they booked the salon next door → payoff: an assistant answers the DMs and books while her hands are full → Comment REPLY.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 14.0;
const STORY = 3.3, TURN = 6.1, STREET = 8.0, PAY = 10.15;
const G = 1480;

const owner = { female: true, hair: 'long', hairCol: HAIR.ginger, skin: SKIN[1], top: '#e05a9a', bottom: '#2f3a4a', acc: { earrings: 1, apron: '#201e1d' }, blinkPh: .4 };
const client = { female: true, hair: 'bun', hairCol: HAIR.dark, skin: SKIN[3], top: '#8e7cc3', bottom: '#2f3a4a', blinkPh: 1.1 };
const cust = [
  { female: true, hair: 'curly', hairCol: HAIR.black, skin: SKIN[3], top: '#3a7bd5', bottom: '#2f3a4a', blinkPh: .2 },
  { hair: 'short', hairCol: HAIR.blond, skin: SKIN[0], top: '#3f9a5c', bottom: '#4a4a4a', collar: 1, blinkPh: .9 },
  { female: true, hair: 'bun', hairCol: HAIR.dark, skin: SKIN[4], top: C.gold, bottom: '#2f3a4a', acc: { earrings: 1 }, blinkPh: 1.6 },
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: '#e07b39', bottom: '#2f3a4a', blinkPh: 1.9 },
];

// ---------- salon: owner mid-colour, gloves on ----------
function salon(t) {
  let s = W.room(t, { wall: '#f7e1ea', floor: '#d9c7b5', pattern: 'stripes', pcol: 'rgba(255,255,255,.35)', fy: G - 40 });
  // mirror + chair
  s += `<rect x="330" y="560" width="420" height="520" rx="200" fill="#e8f6fb" stroke="#c9a26b" stroke-width="16"/>`;
  s += `<rect x="440" y="1080" width="200" height="40" rx="16" fill="${INK}"/><rect x="520" y="1120" width="40" height="220" fill="#9aa3ad"/><rect x="430" y="1340" width="220" height="24" rx="12" fill="#9aa3ad"/>`;
  s += Ch.head(540, 1010, t, { ...client, mood: 'smile', s: 1 });
  s += `<rect x="455" y="1060" width="170" height="120" rx="40" fill="#bfb8b2"/>`; // gown
  // owner beside, brushing colour on, gloved hands
  s += Ch.person(800, G - 20, t, { ...owner, pose: 'reach', mood: 'tired', sweat: t > 2.2, s: .9, dir: -1 });
  s += `<rect x="650" y="900" width="70" height="26" rx="8" fill="${INK}" transform="rotate(-30 685 913)"/><rect x="690" y="878" width="34" height="34" rx="6" fill="#7a3fa0" transform="rotate(-30 707 895)"/>`;
  // colour bowl on trolley
  s += `<rect x="140" y="1180" width="180" height="20" rx="8" fill="${INK}"/><rect x="220" y="1200" width="20" height="240" fill="#9aa3ad"/><ellipse cx="230" cy="1170" rx="70" ry="26" fill="#7a3fa0" stroke="${INK}" stroke-width="5"/>`;
  return s;
}
const BUZZ = [0.1, 0.8, 1.5, 2.2, 2.9];
function counterPhone(t, n) {
  const b = BUZZ.some(a => t >= a && t < a + .45);
  const jx = b ? Math.sin(t * 90) * 7 : 0;
  let s = `<rect x="60" y="1120" width="230" height="16" rx="6" fill="#c9a26b"/>`;
  s += `<g transform="translate(${f(175 + jx)} 1095) rotate(${f(b ? Math.sin(t * 70) * 4 : 0)})"><rect x="-70" y="-26" width="140" height="48" rx="10" fill="${INK}"/><rect x="-62" y="-20" width="124" height="36" rx="6" fill="${b ? '#bfe3f2' : '#5a6470'}"/></g>`;
  if (b) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s += `<path d="M${f(175 + sd * (100 + i * 22))} ${1065 + i * 12} q${sd * 12} 14 0 28" stroke="${C.red}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>`;
  if (n > 0) s += Ch.notifBadge(240, 1050, String(n), 1);
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = salon(t);
  const n = BUZZ.filter(a => t >= a).length;
  s += counterPhone(t, n);
  BUZZ.forEach(a => s += Ch.impact(175, 930, seg(t, a, a + .45), 'BZZ', { r: 64, fill: '#fff', stroke: INK, col: C.red }));
  if (t > 2.4) s += Ch.bubble(820, 760, 'Can’t touch it!', seg(t, 2.4, 2.6), { tail: -30, size: 42 });
  s += S.head(t, -2, 'She lost *five* *bookings* | today… with her hands | full of hair dye.', { col: INK, acc: C.red, size: 82, y: 190 });
  return s;
}

// ---------- 3.3–6.1 STORY: booking DMs pile up ----------
const DMS = [3.55, 4.05, 4.55, 5.05, 5.5];
const TXT = [['Any space Saturday?', '11:02 AM'], ['Can I book a trim?', '11:20 AM'], ['Free this week?', '11:41 AM'], ['Hello??', '12:05 PM'], ['Never mind x', '12:30 PM']];
function dmList(t, x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="840" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="96" fill="${INK}"/>` + W.T('Messages', x + 30, y + 62, 38, '#fff', { a: 'start' });
  DMS.forEach((a, i) => {
    if (t < a) return;
    const k = eb(seg(t, a, a + .3)), yy = y + 120 + i * 140;
    let g = `<rect x="${x + 20}" y="${yy}" width="${w - 40}" height="120" rx="24" fill="#f7f4f1"/><circle cx="${x + 80}" cy="${yy + 60}" r="36" fill="${['#3a7bd5', '#3f9a5c', C.gold, '#e07b39', '#8e7cc3'][i]}"/>`;
    g += W.T(TXT[i][0], x + 136, yy + 56, 34, INK, { a: 'start', w: 800, ls: -.5 }) + W.T('unread · ' + TXT[i][1], x + 136, yy + 96, 24, i >= 3 ? C.red : '#8a847f', { a: 'start', mono: 1, w: 700, ls: 0 });
    g += `<circle cx="${x + w - 60}" cy="${yy + 60}" r="12" fill="${C.red}"/>`;
    s += W.pop(x + w / 2, yy + 60, k, g);
  });
  return s;
}
function story(t) {
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  s += W.phone(250, 500, 720, 1020, dmList(t, 272, 564, 676), { k: eb(seg(t, STORY + .05, STORY + .35)), demo: false });
  // the owner, still gloved, can't pick it up
  s += `<circle cx="150" cy="1560" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(150, 1570, t, { ...owner, mood: 'tired', sweat: true, s: .9 });
  s += S.head(t, STORY + .05, 'Booking DMs. | *Unanswered.*', { col: INK, acc: C.red, size: 92, y: 190 });
  return s;
}

// ---------- 6.1–8.0 TURN ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = -4; i < 14; i++) { const x = i * 160 + ((t * 120) % 160); s += `<path d="M${f(x)} 0 l-500 1920 h70 l500 -1920 z" fill="#2c2927"/>`; }
  const k = eb(seg(lt, 0, .35)), sc = .6 + .4 * k;
  s += `<g transform="translate(540 560) scale(${f(sc)}) translate(-540 -560)" opacity="${f(clamp(k * 2))}">`;
  s += W.T('Not one of them', 540, 500, 100, '#fff', { ls: -4 }) + W.T('waited.', 540, 640, 130, C.peach, { ls: -4 }) + `</g>`;
  [0, 1, 2].forEach(i => {
    if (lt < .6 + i * .2) return;
    const x = 230 + i * 310, kk = eb(seg(lt, .6 + i * .2, .85 + i * .2));
    s += W.pop(x, 1150, kk, `<circle cx="${x}" cy="1150" r="120" fill="#3d3552" stroke="#fff" stroke-width="6"/>` + Ch.head(x, 1158, t, { ...cust[i], mood: 'smile', s: .95 }) + `<rect x="${x + 64}" y="1130" width="44" height="80" rx="9" fill="${INK}"/><rect x="${x + 70}" y="1138" width="32" height="60" rx="5" fill="#bfe3f2"/>`);
    s += W.T('Booking…', x, 1340, 34, C.peach, { op: kk });
  });
  return s;
}

// ---------- 8.0–10.15 STREET: the salon next door ----------
function street(t) {
  let s = `<rect width="1080" height="1920" fill="#bfe3f2"/>` + W.cloud(840, 560, .8, '#fff') + W.cloud(170, 620, .6, '#fff');
  const shopF = (x, w, name, col) => `<rect x="${x}" y="720" width="${w}" height="740" fill="${col}"/><rect x="${x - 10}" y="700" width="${w + 20}" height="40" rx="8" fill="${INK}"/>` + W.sign(x + w / 2, 800, w - 60, 80, name, { bg: INK, size: 34, ls: 1 }) + `<rect x="${x + 40}" y="880" width="${w - 80}" height="230" rx="10" fill="#e8f6fb" stroke="${INK}" stroke-width="6"/>`;
  s += shopF(20, 500, 'YOUR SALON', '#f2a3c4') + shopF(560, 500, 'SALON NEXT DOOR', '#9fd3b0');
  s += `<rect x="620" y="1180" width="150" height="280" rx="8" fill="#7a4b2f"/>`;
  s += `<rect y="${G - 20}" width="1080" height="460" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  // her window: she's still mid-colour
  s += Ch.head(170, 1000, t, { ...client, mood: 'smile', s: .7 }) + Ch.head(330, 990, t, { ...owner, mood: 'tired', s: .7 });
  cust.slice(0, 3).forEach((c, i) => {
    const x = S.tw(t, STREET + i * .12, STREET + 1.0 + i * .12, -160 - i * 190, 990 - i * 140, k => k);
    const arrived = t > STREET + 1.0 + i * .12;
    s += Ch.person(x, G + 30, t + i * .3, { ...c, pose: arrived ? 'thumbs' : 'walk', mood: arrived ? 'happy' : 'smile', s: .82, ph: i * .3 });
  });
  if (t > 9.05) s += W.pop(810, 960, eb(seg(t, 9.05, 9.35)), `<g transform="rotate(-6 810 960)"><rect x="640" y="900" width="340" height="110" rx="18" fill="${C.green}" stroke="${INK}" stroke-width="6"/>` + W.T('BOOKED ✓', 810, 975, 56, '#fff') + `</g>`);
  if (t > 9.4) s += Ch.bubble(330, 820, 'Wait… they’re|all going THERE?!', seg(t, 9.45, 9.65), { tail: -30, size: 40 });
  s += S.head(t, STREET + .05, 'They’d already booked | the *salon* *next* *door.*', { col: INK, acc: C.red, size: 84, y: 190 });
  return s;
}

// ---------- 10.15–14.0 PAYOFF ----------
function chatPage(t, x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="820" fill="#f6f3ef"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="96" fill="${INK}"/><circle cx="${x + 56}" cy="${y + 48}" r="28" fill="#e05a9a"/>` + W.T('Your Salon', x + 100, y + 46, 32, '#fff', { a: 'start' }) + W.T('replies in seconds', x + 100, y + 80, 22, '#bfb8b2', { a: 'start', mono: 1, w: 700, ls: 0 });
  const list = [
    { at: 10.6, text: 'Any space Saturday?', out: false, time: '11:02 AM' },
    { at: 11.3, text: 'Yes! 10:00 or 2:30?', out: true, time: 'Assistant · 11:02 AM' },
    { at: 12.0, text: '10 please!', out: false, time: '11:03 AM' },
  ];
  let yy = y + 140;
  for (const m of list) {
    if (t < m.at) { yy += 170; continue; }
    const k = eb(seg(t, m.at, m.at + .3)), size = 36;
    const tw = Math.min(w - 40, m.text.length * size * .56 + 60), bx = m.out ? x + w - tw - 20 : x + 20;
    let g = `<rect x="${f(bx)}" y="${yy}" width="${f(tw)}" height="86" rx="30" fill="${m.out ? C.green : '#e4e0dc'}"/>` + W.T(m.text, bx + tw / 2, yy + 56, size, m.out ? '#fff' : INK, { w: 800, ls: -.5 });
    g += W.T(m.time, m.out ? bx + tw - 10 : bx + 10, yy + 118, 22, '#8a847f', { a: m.out ? 'end' : 'start', mono: 1, w: 700, ls: 0 });
    s += W.pop(bx + tw / 2, yy + 43, k, g);
    yy += 170;
  }
  if (t > 12.5) s += W.pop(x + w / 2, y + 700, eb(seg(t, 12.5, 12.75)), `<rect x="${x + 40}" y="${y + 655}" width="${w - 80}" height="90" rx="45" fill="${C.green}"/>` + W.T('Booked ✓ · Sat 10:00', x + w / 2, y + 714, 38, '#fff', { w: 900, ls: 0 }));
  return s;
}
function payoff(t) {
  let s = salon(t) + `<rect width="1080" height="1920" fill="${INK}" opacity=".78"/>`;
  s += W.phone(330, 430, 700, 1000, chatPage(t, 352, 494, 656), { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  if (t > 12.55) s += confetti(680, 1200, 12.6, t, 24);
  if (t > 12.9) s += W.pop(200, 1300, eb(seg(t, 12.9, 13.2)), `<circle cx="200" cy="1300" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(200, 1310, t, { ...owner, mood: 'happy', s: .9 }));
  if (t > 13.25) s += Ch.bubble(220, 1110, 'Free check?', seg(t, 13.25, 13.45), { tail: 0, size: 52, fill: C.peach });
  s += S.head(t, PAY + .1, 'Now, when her hands | are full, an assistant | *answers* *and* *books.*', { col: '#fff', acc: C.peach, size: 78, y: 170 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < STREET ? turn(t) : t < PAY ? street(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, STREET, '#bfe3f2', 0.4) + S.wipe(t, PAY, C.red, 0.45);
    s += S.endOnly(t, END, 'dark', 'Comment REPLY', 'free check · no sales call');
    return s;
  },
};
