// REHOOK · EVERY OWNER · "11pm. Three businesses. Three new customers… all three missed."
// Hook: three owners asleep (salon, plumber, café) — each phone lights up with a new enquiry →
// story: the three messages, unanswered → real turn ~6 s: 8am, they all reply… "Already sorted, thanks" →
// the business that replied first won → payoff: an instant reply at 11pm books it → Comment REPLY.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 14.0;
const STORY = 3.3, TURN = 6.1, FIRST = 8.0, PAY = 10.15;

const OWN = [
  { label: 'SALON', col: '#e05a9a', p: { female: true, hair: 'long', hairCol: HAIR.ginger, skin: SKIN[1], blinkPh: .3 }, msg: 'Any space Saturday?', reply: 'Yes! 10am?' },
  { label: 'PLUMBER', col: '#3a7bd5', p: { hair: 'short', hairCol: HAIR.black, skin: SKIN[4], blinkPh: .8 }, msg: 'Leak under my sink!', reply: 'Can come at 9!' },
  { label: 'CAFÉ', col: C.gold, p: { female: true, hair: 'bun', hairCol: HAIR.dark, skin: SKIN[2], blinkPh: 1.4 }, msg: 'Birthday cake for Sun?', reply: 'Of course!' },
];
const BAND_Y = [560, 1000, 1440], BAND_H = 400;

function band(t, i, night, o = {}) {
  const y = BAND_Y[i], w = OWN[i];
  let s = `<rect x="40" y="${y}" width="1000" height="${BAND_H}" rx="36" fill="${night ? '#1d2440' : '#fff4dc'}"/>`;
  s += `<rect x="40" y="${y}" width="16" height="${BAND_H}" rx="8" fill="${w.col}"/>` + W.T(w.label, 90, y + 60, 34, night ? '#fff' : INK, { a: 'start', ls: 2 });
  // bed + sleeping head
  s += `<rect x="90" y="${y + 250}" width="460" height="90" rx="30" fill="${night ? '#3d4a75' : '#e8d3b0'}"/><ellipse cx="200" cy="${y + 240}" rx="90" ry="40" fill="#fff" opacity="${night ? .9 : 1}"/>`;
  s += Ch.head(210, y + 205, t, { ...w.p, mood: o.mood || (night ? 'snore' : 'smile'), s: .8 });
  if (night && !o.awake) s += Ch.zzz(300, y + 140, t + i * .3, '#fff', .8);
  return s;
}
function phoneCard(x, y, text, k, o = {}) {
  if (k <= 0) return '';
  return W.pop(x + 210, y + 60, k, `<rect x="${x}" y="${y}" width="420" height="120" rx="28" fill="${o.bg || '#fff'}" stroke="${INK}" stroke-width="5"/>` +
    W.T(o.top || 'New message · 23:04', x + 30, y + 42, 24, o.topCol || '#8a7f73', { a: 'start', mono: 1, w: 700, ls: 0 }) +
    W.T(text, x + 30, y + 92, 32, o.col || INK, { a: 'start', w: 800, ls: -.5 }));
}

// ---------- 0–3.3 HOOK: three owners asleep, three phones light up ----------
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="#2d3a5c"/>`;
  OWN.forEach((w, i) => {
    s += band(t, i, true);
    const a = .4 + i * .55;
    s += phoneCard(590, BAND_Y[i] + 140, w.msg, eb(seg(t, a, a + .3)));
    if (t > a && t < a + .5) s += `<circle cx="1000" cy="${BAND_Y[i] + 150}" r="${f(20 + 60 * seg(t, a, a + .5))}" fill="none" stroke="#fff" stroke-width="5" opacity="${f(1 - seg(t, a, a + .5))}"/>`;
  });
  s += S.head(t, -2, '11pm. | Three new customers. | *All* *three* *missed.*', { col: '#fff', acc: C.peach, size: 74, y: 140 });
  return s;
}

// ---------- 3.3–6.1 STORY: the messages sit there ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="#2d3a5c"/>`;
  OWN.forEach((w, i) => {
    s += band(t, i, true);
    s += phoneCard(590, BAND_Y[i] + 140, w.msg, 1);
    const a = .5 + i * .4;
    if (lt > a) s += W.pop(800, BAND_Y[i] + 310, eb(seg(lt, a, a + .3)), `<rect x="660" y="${BAND_Y[i] + 280}" width="280" height="60" rx="30" fill="${C.red}"/>` + W.T('No reply', 800, BAND_Y[i] + 322, 30, '#fff', { ls: 0 }));
  });
  // clock ticking through the night
  s += `<rect x="760" y="${440}" width="260" height="90" rx="45" fill="${INK}"/>` + W.T(lt < 1 ? '23:30' : lt < 1.8 ? '01:00' : '03:00', 890, 500, 44, '#fff', { mono: 1, w: 700, ls: 0 });
  s += S.head(t, STORY + .05, 'Nobody | *answered.*', { col: '#fff', acc: C.peach, size: 92, y: 160 });
  return s;
}

// ---------- 6.1–8.0 TURN: 8am, they all reply… too late ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="#ffe7b8"/><circle cx="980" cy="485" r="45" fill="#ffc94a"/>`;
  OWN.forEach((w, i) => {
    s += band(t, i, false, { mood: lt > 1.0 + i * .2 ? 'shock' : 'smile' });
    s += phoneCard(590, BAND_Y[i] + 110, w.reply, eb(seg(lt, .2 + i * .15, .45 + i * .15)), { top: 'You · 08:02', bg: '#2a9d8f', col: '#fff', topCol: '#d9f2ee' });
    const a = 1.0 + i * .2;
    s += phoneCard(590, BAND_Y[i] + 250, 'Already sorted, thanks', eb(seg(lt, a, a + .3)), { top: 'Customer · 08:03', bg: '#ece9e6' });
  });
  s += S.head(t, TURN + .05, 'By 8am… they’d | *all* *booked* *elsewhere.*', { col: INK, acc: C.red, size: 82, y: 160 });
  return s;
}

// ---------- 8.0–10.15 FIRST: the one that replied first ----------
function first(t) {
  const lt = t - FIRST;
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  // a stopwatch-style comparison: 23:04 → 23:04 reply vs 08:02 reply
  const rows = [['Them', '23:04', '23:04 · instant reply', C.green], ['You', '23:04', '08:02 · 9 hours later', C.red]];
  rows.forEach(([who, at, rep, col], i) => {
    const y = 720 + i * 420, a = .2 + i * .5;
    if (lt < a) return;
    s += W.pop(540, y + 150, eb(seg(lt, a, a + .3)), `<rect x="90" y="${y}" width="900" height="320" rx="40" fill="#fff" stroke="${INK}" stroke-width="7"/>` +
      W.T(who, 150, y + 90, 60, INK, { a: 'start', ls: -2 }) + W.T('Message in: ' + at, 150, y + 170, 38, '#5f6368', { a: 'start', mono: 1, w: 700, ls: 0 }) +
      `<rect x="150" y="${y + 205}" width="780" height="80" rx="40" fill="${col}"/>` + W.T(rep, 540, y + 260, 40, '#fff', { ls: 0 }));
  });
  if (lt > 1.4) s += W.pop(810, 790, eb(seg(lt, 1.4, 1.7)), `<rect x="680" y="742" width="260" height="96" rx="48" fill="${INK}"/>` + W.T('BOOKED', 810, 807, 44, '#fff', { ls: 2 }));
  s += S.head(t, FIRST + .05, 'The one that replied | *first* *won.*', { col: INK, acc: C.red, size: 86, y: 200 });
  return s;
}

// ---------- 10.15–14.0 PAYOFF: instant reply at 11pm ----------
function payoff(t) {
  let s = `<rect width="1080" height="1920" fill="#2d3a5c"/>`;
  let inner = `<rect x="352" y="474" width="656" height="100" fill="#f6f4f2"/>` + W.T('Your Business · 23:04', 680, 540, 36, INK, { ls: -.5 });
  inner += W.msgs(t, 380, 610, 600, [
    { at: 10.6, text: 'Any space Saturday?' },
    { at: 10.95, text: 'Hi! Yes, 10am or 2pm?', out: true },
    { at: 11.45, text: '10am please' },
    { at: 11.8, text: 'Booked ✓ See you Sat!', out: true },
  ], { size: 34, gap: 100, outCol: '#2a9d8f' });
  s += W.phone(330, 410, 700, 880, inner, { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  // the owner still asleep, happily
  s += `<circle cx="190" cy="1500" r="120" fill="#1d2440" stroke="#fff" stroke-width="6"/>` + Ch.head(190, 1515, t, { ...OWN[0].p, mood: 'snore', s: .9 }) + Ch.zzz(260, 1390, t, '#fff', .8);
  ['Salon: booked ✓', 'Plumber: details taken ✓', 'Café: order taken ✓'].forEach((txt, i) => {
    const a = 12.2 + i * .25; if (t < a) return;
    s += W.pop(660, 1420 + i * 100, eb(seg(t, a, a + .25)), `<rect x="360" y="${1378 + i * 100}" width="600" height="80" rx="40" fill="${C.green}"/>` + W.T(txt, 660, 1432 + i * 100, 36, '#fff', { ls: 0 }));
  });
  if (t > 12.9) s += confetti(660, 1100, 12.95, t, 22);
  if (t > 13.3) s += Ch.bubble(200, 1720, 'Free check?', seg(t, 13.3, 13.5), { tail: 0, size: 48, fill: C.peach });
  s += S.head(t, PAY + .1, 'Now an instant reply | answers at 11pm… | *and* *it’s* *booked.*', { col: '#fff', acc: C.peach, size: 76, y: 120 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < FIRST ? turn(t) : t < PAY ? first(t) : payoff(t);
    s += S.wipe(t, TURN, '#ffc94a', 0.45) + S.wipe(t, FIRST, C.peach, 0.4) + S.wipe(t, PAY, '#2d3a5c', 0.45);
    s += S.endOnly(t, END, 'dark', 'Comment REPLY', 'free check · no sales call');
    return s;
  },
};
