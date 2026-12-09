// WEEK-05 #2 · Wed 9 Dec · WEBSITES (online orders + deposits) · problem: custom cake ordered by message, no deposit, never collected (bakery)
// Rebuilt 8 Dec 2026 22:25 (Bilal: the old "hours" story was not a real problem; owners fix hours themselves).
// Format: empty shop, cake box waiting → the DM order with no deposit → turn: Saturday, he never came (stamp) →
// her wasted morning → payoff: order page takes a deposit up front, order confirmed → Comment DEPOSIT (spoken).
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const V = require('./w5');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.0, END = 13.85;
const STORY = 3.3, TURN = 6.1, CONS = 8.1, PAY = 10.1;

const owner = { female: true, hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[0], top: '#f2c14e', bottom: '#2f3a4a', acc: { apron: '#fff' }, blinkPh: .7 };
const WARM = '#ffe7c2';

// shop interior: back wall shelves + counter. cake = 0..1 (how much of the cake box shows)
function shop(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="${WARM}"/>`;
  for (let i = o.skipTop ? 1 : 0; i < 3; i++) s += `<rect x="90" y="${420 + i * 170}" width="900" height="16" rx="8" fill="#c98b5f"/>` +
    [0, 1, 2, 3, 4].map(j => `<rect x="${130 + j * 170}" y="${370 + i * 170}" width="90" height="50" rx="10" fill="${['#e05a9a', '#c98b5f', '#f2c14e', '#f6e3c6', '#e05a9a'][(i + j) % 5]}" opacity="${o.dim ? .35 : .9}"/>`).join('');
  s += `<rect x="0" y="1180" width="1080" height="740" fill="#7a4b2f"/><rect x="0" y="1150" width="1080" height="50" fill="#5c3721"/>`;
  return s;
}
function cakeBox(x, y, k = 1, label = 'Birthday cake') {
  return W.pop(x, y, k, `<rect x="${x - 150}" y="${y - 110}" width="300" height="200" rx="14" fill="#fff" stroke="${INK}" stroke-width="6"/>` +
    `<rect x="${x - 150}" y="${y - 110}" width="300" height="40" rx="14" fill="#f2b8cc" stroke="${INK}" stroke-width="6"/>` +
    `<path d="M${x - 40} ${y - 110} q40 -50 80 0" stroke="${C.red}" stroke-width="8" fill="none"/>` +
    W.T(label, x, y + 20, 30, INK, { ls: 0 }));
}

// ---------- 0–3.3 HOOK: the cake waits, the door never opens ----------
function hook(t) {
  let s = shop(t, { skipTop: true }); // top shelf hidden so the 3-line headline never sits on it
  // 9 Dec daily review: the first 3 s must visibly move (groomer v2 held 6.1 s with a near-static opening).
  // The day races past on the clock, 10:00 am -> 5:00 pm, while the cake waits.
  const mins = 600 + Math.round(eo(seg(t, .2, 3.0)) * 420), hh = Math.floor(mins / 60), mm = mins % 60;
  const lab = `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')} ${hh >= 12 ? 'pm' : 'am'}`;
  s += V.clock(880, 640, 95, hh % 12, mm);
  s += `<rect x="740" y="790" width="280" height="84" rx="42" fill="${mins > 640 ? '#e0463a' : INK}"/>` + W.T(lab, 880, 846, 44, '#fff', { ls: 0 });
  s += W.T('He said 10 am', 880, 920, 30, '#6b5a4a', { ls: 0 });
  s += Ch.person(300, 1170, t, { ...owner, pose: 'idle', mood: t > 1.6 ? 'sad' : 'tired', s: 1.05 });
  s += cakeBox(640, 1060, eb(seg(t, .1, .45)));
  if (t > 1.2) s += Ch.bubble(330, 620, 'Where is he?', seg(t, 1.2, 1.4), { tail: -20, size: 46 });
  s += S.head(t, -2, 'She baked his | birthday cake. | He *never* *came.*', { col: INK, acc: C.red, size: 88, y: 110 });
  return s;
}

// ---------- 3.3–6.1 STORY: the order came by message, no deposit ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="#f6dfe8"/>`;
  let inner = `<rect x="322" y="494" width="656" height="1000" fill="#fff"/><rect x="322" y="494" width="656" height="90" fill="#262626"/>` + W.T('Messages', 360, 552, 32, '#fff', { a: 'start', ls: 0 });
  const msgs = [[.15, 'left', 'Can I order a birthday cake for Saturday?'], [.7, 'right', 'Of course! See you Saturday x'], [1.25, 'note', 'No deposit taken']];
  msgs.forEach(([a, side, txt], i) => {
    if (lt < a) return; const k = eb(seg(lt, a, a + .25)), y = 660 + i * 170;
    if (side === 'note') inner += W.pop(650, y + 40, k, `<rect x="420" y="${y}" width="460" height="80" rx="40" fill="#fde4e1" stroke="#e0463a" stroke-width="4"/>` + W.T(txt, 650, y + 52, 32, '#e0463a', { ls: 0 }));
    else { const x = side === 'left' ? 350 : 470; inner += W.pop(x + 230, y + 50, k, `<rect x="${x}" y="${y}" width="480" height="110" rx="30" fill="${side === 'left' ? '#efefef' : '#8e6cf0'}"/>` + W.T(txt, x + 240, y + 64, 25, side === 'left' ? INK : '#fff', { w: 700, ls: 0 })); }
  });
  s += W.phone(300, 430, 700, 1080, inner, { k: 1, demo: false });
  s += `<circle cx="180" cy="1640" r="130" fill="#fff" stroke="${C.red}" stroke-width="8"/>` + Ch.head(180, 1650, t, { ...owner, mood: 'happy', s: 1 });
  s += S.head(t, STORY + .05, 'Ordered by message. | *No* *deposit.*', { col: INK, acc: C.red, size: 78, y: 150 });
  return s;
}

// ---------- 6.1–8.1 TURN: Saturday came. He didn't. ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = 0; i < 12; i++) s += `<rect x="${i * 90}" y="0" width="45" height="1920" fill="#262321"/>`;
  s += V.clock(540, 640, 150, 5, 17 + lt * 4);
  s += W.T('SATURDAY', 540, 880, 64, '#fff', { ls: 4 });
  s += cakeBox(540, 1180, eb(seg(lt, .1, .4)));
  if (lt > .9) s += M.stamp(540, 1450, t, TURN + .9, 'NEVER COLLECTED', { w: 760, size: 64, rot: -6 });
  s += S.head(t, TURN + .05, 'Saturday came. | *He* *didn’t.*', { col: '#fff', acc: C.peach, size: 96, y: 170 });
  return s;
}

// ---------- 8.1–10.1 CONSEQUENCE: her morning and her ingredients, gone ----------
function cons(t) {
  const lt = t - CONS;
  let s = shop(t, { dim: true });
  s += Ch.person(320, 1170, t, { ...owner, pose: 'idle', mood: 'sad', s: 1.05 });
  s += cakeBox(720, 1060, 1, 'Not collected');
  const items = [['5 am start', .2], ['Ingredients', .5], ['A Saturday slot', .8]];
  items.forEach(([n, a], i) => { if (lt < a) return; const y = 1300 + i * 140;
    s += W.pop(540, y + 50, eb(seg(lt, a, a + .25)), `<rect x="190" y="${y}" width="700" height="100" rx="50" fill="#fff"/>` + W.T(n, 260, y + 64, 42, INK, { a: 'start', ls: -.5 }) +
      `<circle cx="820" cy="${y + 50}" r="34" fill="#e0463a"/><path d="M806 ${y + 36} l28 28 M834 ${y + 36} l-28 28" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`); });
  s += S.head(t, CONS + .05, 'Her time and | ingredients. *Wasted.*', { col: INK, acc: C.red, size: 86, y: 150 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF: order page with a deposit ----------
function payoff(t) {
  const lt = t - PAY;
  let s = `<rect width="1080" height="1920" fill="#2a9d8f"/>`;
  let inner = `<rect x="322" y="494" width="656" height="1000" fill="#fffaf3"/>` + W.T('Your Bakery', 650, 580, 44, INK, { ls: -1 }) + W.T('Order a celebration cake', 650, 630, 28, '#6b6b6b', { ls: 0 });
  const rows = [['Birthday cake', .2], ['Saturday · collect 10am', .45], ['Name and mobile', .7]];
  rows.forEach(([n, a], i) => { if (lt < a) return; const y = 690 + i * 120;
    inner += W.pop(650, y + 45, eb(seg(lt, a, a + .25)), `<rect x="360" y="${y}" width="580" height="90" rx="18" fill="#fff" stroke="#e2ddd8" stroke-width="4"/>` + W.T(n, 390, y + 58, 32, INK, { a: 'start', ls: 0 }) +
      `<circle cx="900" cy="${y + 45}" r="22" fill="${C.green}"/><path d="M890 ${y + 45} l8 9 l14 -16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`); });
  const paid = lt > 2.0;
  if (lt > 1.1) inner += W.pop(650, 1130, eb(seg(lt, 1.1, 1.35)), `<rect x="360" y="1085" width="580" height="100" rx="50" fill="${paid ? C.green : '#e05a9a'}"/>` + W.T(paid ? 'Deposit paid ✓' : 'Pay deposit to confirm', 650, 1148, 36, '#fff', { ls: 0 }));
  if (lt > 1.6 && lt < 2.1) inner += `<circle cx="650" cy="1135" r="${f(30 + (lt - 1.6) * 80)}" fill="#fff" opacity="${f(.5 - (lt - 1.6))}"/>`;
  if (paid) inner += W.pop(650, 1300, eb(seg(lt, 2.1, 2.4)), W.T('Order confirmed. See you Saturday!', 650, 1300, 30, '#188038', { ls: 0 }));
  s += W.phone(300, 430, 700, 1080, inner, { k: 1, demo: false });
  if (paid) s += confetti(540, 700, PAY + 2.1, t, 16);
  s += S.head(t, PAY + .1, 'Cake orders now come | *with* *a* *deposit.*', { col: '#fff', acc: '#ffe28a', size: 74, y: 160 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, '#f6dfe8', 0.4) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, CONS, WARM, 0.4) + S.wipe(t, PAY, '#2a9d8f', 0.45);
    s += V.endCard(t, END, 'red', 'Comment DEPOSIT', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
