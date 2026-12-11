// WEEK-05 #4 · Fri 11 Dec · WEBSITES (online ordering) · problem: no online ordering (takeaway, Friday rush)
// Format: kitchen with a racing digital clock + missed-call counter → callers on hold (timers) → turn: they order online
// somewhere else → the rider runs past his window → payoff: orders on his own site, tickets printing → Comment ORDER (spoken).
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
const G = 1500;

const chef = { hair: 'short', hairCol: HAIR.black, skin: SKIN[2], top: '#fff', bottom: '#2f3a4a', acc: { chef: 1, apron: C.red, beard: 1 }, blinkPh: .6 };
const callers = [
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: '#3a7bd5' },
  { hair: 'spiky', hairCol: HAIR.brown, skin: SKIN[2], top: '#3f9a5c' },
  { female: true, hair: 'curly', hairCol: HAIR.black, skin: SKIN[4], top: C.gold },
  { hair: 'buzz', hairCol: HAIR.dark, skin: SKIN[1], top: '#8e7cc3', acc: { cap: '#e07b39' } },
];

function digital(t, x, y, mins, o = {}) {
  const m = Math.floor(mins), hh = 7 + Math.floor(m / 60), mm = String(m % 60).padStart(2, '0');
  return `<rect x="${x - 230}" y="${y - 75}" width="460" height="130" rx="22" fill="${INK}" stroke="${o.col || C.red}" stroke-width="6"/>` + W.T(`FRI ${hh}:${mm} PM`, x, y + 22, 66, o.col || C.red, { mono: 1, w: 700, ls: 0 });
}
function kitchen(t, o = {}) {
  let s = W.room(t, { wall: '#fbe3c8', floor: '#c9b7a3', pattern: 'tiles', pcol: 'rgba(255,255,255,.6)', fy: G - 40 });
  s += W.counter(80, 1240, 920, 220, '#9aa3ad', '#7d8794');
  // stove + wok with flames
  s += `<rect x="420" y="1180" width="300" height="40" rx="10" fill="${INK}"/>`;
  const fl = Math.sin(t * 20);
  if (!o.calm) for (let i = 0; i < 5; i++) s += `<path d="M${470 + i * 50} 1180 q${f(-20 + fl * 10)} -60 0 -${f(90 + 30 * Math.sin(t * 13 + i))} q${f(20 - fl * 10)} 50 0 90z" fill="${i % 2 ? '#ffc23c' : C.red}" opacity=".9"/>`;
  s += `<path d="M450 1150 q120 70 240 0" fill="${INK}"/><rect x="680" y="1130" width="140" height="18" rx="9" fill="${INK}" transform="rotate(-12 690 1140)"/>`;
  return s;
}
// wall phone ringing
function wallPhone(t, x, y, ring) {
  const b = ring && (t % .5) < .3, jx = b ? Math.sin(t * 90) * 6 : 0;
  let s = `<g transform="translate(${f(jx)} 0)"><rect x="${x - 60}" y="${y - 100}" width="120" height="200" rx="18" fill="${INK}"/><rect x="${x - 44}" y="${y - 80}" width="88" height="60" rx="8" fill="${b ? '#bfe3f2' : '#5a6470'}"/><rect x="${x - 76}" y="${y - 110}" width="36" height="200" rx="18" fill="#3a3735"/></g>`;
  if (b) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s += `<path d="M${f(x + sd * (90 + i * 22))} ${y - 30 + i * 12} q${sd * 12} 14 0 28" stroke="${C.red}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>`;
  return s;
}

// ---------- 0–3.3 HOOK ----------
const RINGS = [0.1, 0.7, 1.3, 1.9, 2.5];
function hook(t) {
  let s = kitchen(t);
  s += wallPhone(t, 180, 860, true);
  RINGS.forEach(a => s += Ch.impact(180, 700, seg(t, a, a + .45), 'RING', { r: 60, fill: '#fff', stroke: INK, col: C.red }));
  const n = RINGS.filter(a => t >= a).length + 3;
  s += Ch.notifBadge(260, 760, n + ' missed', 1);
  s += Ch.person(620, G + 30, t, { ...chef, pose: 'panic', mood: 'shock', sweat: 1, s: .95 });
  s += digital(t, 760, 600, t * 4);
  s += S.head(t, -2, 'Friday, 7 pm. | His phone won’t stop… | and he’s *losing* *orders.*', { col: INK, acc: C.red, size: 80, y: 110 });
  return s;
}

// ---------- 3.3–6.1 STORY: callers on hold ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="#3a3552"/>`;
  callers.forEach((c, i) => {
    const a = .1 + i * .3; if (lt < a) return;
    const x = i % 2 ? 760 : 320, y = 680 + Math.floor(i / 2) * 420;
    const held = 40 + (lt - a) * 25 + i * 20, mm = Math.floor(held / 60), ss = String(Math.floor(held % 60)).padStart(2, '0');
    const red = held > 75;
    s += W.pop(x, y, eb(seg(lt, a, a + .3)), `<circle cx="${x}" cy="${y}" r="150" fill="#4b4566" stroke="#fff" stroke-width="6"/>` + Ch.head(x - 10, y + 10, t, { ...c, mood: red ? 'grumpy' : 'tired', s: 1.05 }) +
      `<rect x="${x + 60}" y="${y - 20}" width="50" height="90" rx="10" fill="${INK}"/><rect x="${x + 66}" y="${y - 12}" width="38" height="70" rx="6" fill="#bfe3f2"/>` +
      `<rect x="${x - 135}" y="${y + 170}" width="270" height="70" rx="35" fill="${red ? C.red : '#fff'}"/>` + W.T(`On hold ${mm}:${ss}`, x, y + 218, 34, red ? '#fff' : INK, { mono: 1, w: 700, ls: 0 }));
  });
  s += digital(t, 540, 1560, 13 + lt * 3, { col: C.peach });
  s += S.head(t, STORY + .05, 'Every caller | *on* *hold.*', { col: '#fff', acc: C.peach, size: 100, y: 150 });
  return s;
}

// ---------- 6.1–8.1 TURN: they ordered online, somewhere else ----------
function orderPage(t, x, y, w, a) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="900" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="140" fill="#3f9a5c"/>` + W.T('Other takeaway', x + w / 2, y + 88, 38, '#fff', { ls: -.5 });
  ['Chicken curry', 'Chips', 'Garlic naan'].forEach((n, i) => s += `<rect x="${x + 24}" y="${y + 170 + i * 120}" width="${w - 48}" height="100" rx="18" fill="#f2f7f3"/>` + W.T(n, x + 50, y + 232 + i * 120, 34, INK, { a: 'start', w: 800, ls: 0 }) + `<circle cx="${x + w - 70}" cy="${y + 220 + i * 120}" r="28" fill="#3f9a5c"/>` + W.T('+', x + w - 70, y + 234 + i * 120, 44, '#fff', { ls: 0 }));
  s += `<rect x="${x + 30}" y="${y + 560}" width="${w - 60}" height="110" rx="55" fill="#3f9a5c"/>` + W.T(t > a ? 'Ordered ✓' : 'Order now', x + w / 2, y + 630, 42, '#fff', { ls: 0 });
  return s;
}
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = -4; i < 14; i++) { const x = i * 160 + ((t * 120) % 160); s += `<path d="M${f(x)} 0 l-500 1920 h70 l500 -1920 z" fill="#2c2927"/>`; }
  [[60, -6], [570, 5]].forEach(([px, rot], i) => {
    const a = .2 + i * .3;
    if (lt < a) return;
    s += `<g transform="rotate(${rot} ${px + 225} 1050)">` + W.phone(px, 620, 450, 860, orderPage(t, px + 22, 684, 406, TURN + 1.2 + i * .25), { k: eb(seg(lt, a, a + .3)), demo: false }) + `</g>`;
  });
  if (lt > 1.2) s += M.ripple(285, 1300, t, TURN + 1.2) + M.ripple(795, 1300, t, TURN + 1.45);
  s += S.head(t, TURN + .05, 'So they ordered online… | *from* *someone* *else.*', { col: '#fff', acc: C.peach, size: 80, y: 170 });
  return s;
}

// ---------- 8.1–10.1 CONSEQUENCE: the rider runs past his window ----------
function cons(t) {
  const lt = t - CONS;
  let s = `<rect width="1080" height="1920" fill="#20243d"/>`;
  for (let i = 0; i < 14; i++) s += `<circle cx="${(i * 233) % 1080}" cy="${120 + (i * 97) % 380}" r="4" fill="#fff" opacity=".7"/>`;
  s += `<rect x="60" y="640" width="960" height="${G - 640}" fill="#fbe3c8"/>` + W.sign(540, 690, 560, 80, 'YOUR TAKEAWAY', { bg: C.red, size: 40, ls: 2 });
  s += `<rect x="140" y="790" width="800" height="420" rx="12" fill="#fff4c8" stroke="${INK}" stroke-width="7"/>`;
  s += Ch.head(540, 1020, t, { ...chef, mood: 'sad', s: 1.1 }) + `<rect x="430" y="1100" width="220" height="110" rx="40" fill="#fff"/>`;
  s += `<rect y="${G - 20}" width="1080" height="440" fill="#5f6770"/>`;
  const x = S.tw(t, CONS + .1, CONS + 1.4, -200, 1300, k => k);
  s += Ch.person(x, G + 40, t, { hair: 'short', hairCol: HAIR.brown, skin: SKIN[1], top: '#3f9a5c', bottom: INK, pose: 'run', mood: 'happy', s: 1, acc: { helmet: '#3f9a5c', backpack: '#3f9a5c' } });
  s += Ch.speedLines(x - 60, G - 100, 1, t, { col: '#fff', n: 4 });
  s += S.head(t, CONS + .05, 'Right past | *his* *window.*', { col: '#fff', acc: C.peach, size: 96, y: 150 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF: his own order page + tickets printing ----------
function payoff(t) {
  let s = kitchen(t, { calm: true });
  s += Ch.person(560, G + 30, t, { ...chef, pose: 'thumbs', mood: 'happy', s: .95 });
  s += wallPhone(t, 180, 860, false);
  // ticket printer on the counter, tickets pouring out
  s += `<rect x="780" y="1110" width="190" height="110" rx="16" fill="${INK}"/>`;
  [11.6, 12.2, 12.8, 13.3].forEach((a, i) => { if (t < a) return; const k = eo(seg(t, a, a + .4));
    s += `<g transform="translate(${800 + i * 4} ${f(1110 - 160 * k - i * 20)}) rotate(${-4 + i * 3})"><rect width="150" height="170" rx="6" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T('ORDER ✓', 75, 50, 28, C.green, { ls: 0 }) + `<path d="M20 80 H130 M20 110 H110 M20 140 H120" stroke="#cfcac5" stroke-width="8"/></g>`; });
  s += `<rect width="1080" height="1920" fill="${INK}" opacity="${f(.78 * (1 - seg(t, 11.3, 11.6)))}"/>`;
  if (t < 11.55) {
    let inner = `<rect x="352" y="474" width="636" height="900" fill="#fff"/><rect x="352" y="474" width="636" height="140" fill="${C.red}"/>` + W.T('Your Takeaway', 670, 560, 44, '#fff', { ls: -1 });
    ['Chicken curry', 'Chips', 'Garlic naan'].forEach((n, i) => { const on = t > 10.6 + i * .25;
      inner += `<rect x="376" y="${644 + i * 120}" width="588" height="100" rx="18" fill="${on ? '#fdeee9' : '#f6f4f2'}"/>` + W.T(n, 400, 706 + i * 120, 34, INK, { a: 'start', w: 800, ls: 0 }) + `<circle cx="914" cy="${694 + i * 120}" r="28" fill="${on ? C.green : C.red}"/>` + W.T(on ? '✓' : '+', 914, 708 + i * 120, 40, '#fff', { ls: 0 }); });
    inner += `<rect x="382" y="1034" width="576" height="110" rx="55" fill="${C.red}"/>` + W.T(t > 11.25 ? 'Order sent ✓' : 'Order now', 670, 1104, 42, '#fff', { ls: 0 });
    s += W.phone(330, 410, 680, 1000, inner, { k: eb(seg(t, PAY + .05, PAY + .35)) * (1 - seg(t, 11.35, 11.55)), demo: false });
  }
  s += S.head(t, PAY + .1, 'Now they order on | *his* *own* *website.*', t < 11.45 ? { col: '#fff', acc: C.peach, size: 86, y: 150 } : { col: INK, acc: C.red, size: 86, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, '#3a3552', 0.4) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, CONS, '#20243d', 0.4) + S.wipe(t, PAY, C.red, 0.45);
    s += V.endCard(t, END, 'peach', 'Comment ORDER', 'Free check · no sales call');
    return s;
  },
};
