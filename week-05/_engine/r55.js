// WEEK-05 #5 · Sat 12 Dec · AI AGENTS (reminders + confirmations) · problem: no-shows (nail tech)
// Format: a big wall clock racing over an empty chair → the DM booking from Tuesday → turn: the client asleep, nobody
// reminded her → an hour she can't sell again → payoff: a reminder the day before, "YES", chair filled → Comment REMIND (spoken).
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
const WALL = '#efe4f7';

const tech = { female: true, hair: 'long', hairCol: HAIR.black, skin: SKIN[3], top: '#8e7cc3', bottom: '#2f3a4a', acc: { earrings: 1 }, blinkPh: .4 };
const client = { female: true, hair: 'bun', hairCol: HAIR.blond, skin: SKIN[0], top: '#e07b39', bottom: '#3d3a38', blinkPh: 1.3 };

function studio(t, o = {}) {
  let s = W.room(t, { wall: WALL, floor: '#d8c9e6', pattern: 'dots', pcol: 'rgba(142,124,195,.18)', fy: G - 40 });
  // shelf of polish
  s += `<rect x="560" y="640" width="440" height="16" rx="6" fill="#c9a26b"/>`;
  ['#e05a9a', C.red, '#8e7cc3', '#2a9d8f', C.gold, '#3a7bd5'].forEach((c, i) => s += `<rect x="${585 + i * 70}" y="570" width="40" height="70" rx="10" fill="${c}"/><rect x="${595 + i * 70}" y="540" width="20" height="34" rx="4" fill="${INK}"/>`);
  // nail desk + lamp
  s += `<rect x="240" y="1150" width="600" height="36" rx="12" fill="#f7f4f1" stroke="${INK}" stroke-width="5"/><rect x="290" y="1186" width="24" height="${G - 1226}" fill="#9aa3ad"/><rect x="770" y="1186" width="24" height="${G - 1226}" fill="#9aa3ad"/>`;
  s += `<path d="M330 1150 V960 L440 900" stroke="${INK}" stroke-width="10" fill="none"/><path d="M420 880 l70 -10 l20 70 z" fill="${C.gold}" stroke="${INK}" stroke-width="5"/>`;
  s += `<rect x="560" y="1110" width="120" height="40" rx="10" fill="#fde3ef"/>`; // hand cushion
  // client chair (right of desk)
  s += `<rect x="880" y="1180" width="160" height="40" rx="16" fill="#e05a9a"/><rect x="880" y="1020" width="40" height="200" rx="16" fill="#e05a9a"/><rect x="950" y="1220" width="20" height="${G - 1260}" fill="#9aa3ad"/>`;
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = studio(t);
  const mins = clamp(t / 3.2) * 22;
  s += V.clock(250, 640, 140, 10, mins);
  s += W.T('10:' + String(Math.floor(mins)).padStart(2, '0'), 250, 860, 52, C.red, { mono: 1, w: 700, ls: 0 });
  s += Ch.person(180, G + 30, t, { ...tech, pose: 'idle', mood: t > 2 ? 'grumpy' : 'tired', s: .95 });
  // foot tap
  if ((t * 4) % 1 < .5) s += `<path d="M90 ${G + 20} q-20 -14 -34 0" stroke="${INK}" stroke-width="5" fill="none"/>`;
  s += Ch.impact(960, 960, (t % 1.1) / 1.1, 'EMPTY', { r: 70, fill: '#fff', stroke: C.red, col: C.red });
  // daily review 12 Dec: a counted loss growing in the first 2.5 s (lesson from 9–11 Dec reels)
  const hits = [0.3, 1.0, 1.7, 2.4], n = hits.filter(h => t >= h).length;
  if (n > 0) {
    const last = hits[n - 1], b = n === 1 ? eb(seg(t, last, last + .25)) : 1 + .12 * Math.sin(Math.PI * clamp((t - last) / .25));
    s += W.pop(800, 775, b, `<rect x="560" y="675" width="480" height="200" rx="32" fill="${INK}"/>` + W.T('No-shows this month', 800, 732, 40, '#fff', { ls: -.5 }) + W.T(String(n), 800, 850, 120, C.red, { ls: 0 }));
  }
  s += S.head(t, -2, 'Saturday, 10 a.m. | Her best slot… | *empty.* *Again.*', { col: INK, acc: C.red, size: 80, y: 110 });
  return s;
}

// ---------- 3.3–6.1 STORY: booked by DM on Tuesday ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="#fde3ef"/>`;
  let inner = `<rect x="292" y="474" width="656" height="1000" fill="#fff"/><rect x="292" y="474" width="656" height="100" fill="${INK}"/>` + W.T('Messages', 330, 540, 36, '#fff', { a: 'start' });
  inner += W.T('TUESDAY', 620, 640, 26, '#8a847f', { mono: 1, w: 700, ls: 2 });
  inner += W.msgs(t, 312, 680, 616, [
    { at: STORY + .3, text: 'Sat 10am free? x', out: false },
    { at: STORY + .8, text: 'Booked! See you then x', out: true },
  ], { size: 42, gap: 120, outCol: '#8e7cc3' });
  if (lt > 1.4) inner += W.T('SATURDAY', 620, 960, 26, '#8a847f', { mono: 1, w: 700, ls: 2, op: clamp((lt - 1.4) / .2) });
  if (lt > 1.7) inner += W.T('…nothing.', 620, 1060, 60, '#cfcac5', { ls: -1, op: clamp((lt - 1.7) / .3) });
  s += W.phone(270, 410, 700, 1100, inner, { k: eb(seg(lt, 0, .3)), demo: false });
  s += `<circle cx="170" cy="1560" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(170, 1570, t, { ...tech, mood: 'tired', s: .95 });
  s += S.head(t, STORY + .05, 'Customer booked | *on* *Tuesday.*', { col: INK, acc: C.red, size: 96, y: 160 });
  return s;
}

// ---------- 6.1–8.1 TURN: the client asleep; nobody reminded her ----------
function turn(t) {
  const lt = t - TURN;
  let s = W.room(t, { wall: '#2b3150', floor: '#3d3552', pattern: 'dots', pcol: '#363d63', fy: 1440 });
  s += W.windowNight(700, 560, 260, 240, t, { sky: '#7cc4ff', moon: false });
  s += `<circle cx="900" cy="610" r="40" fill="#ffd23c"/>`; // sun: it's morning
  // bed
  s += `<rect x="80" y="1180" width="860" height="160" rx="30" fill="#8e7cc3"/><rect x="60" y="1060" width="60" height="320" rx="20" fill="#5b4a3a"/><rect x="130" y="1120" width="200" height="80" rx="34" fill="#fff"/>`;
  const up = lt > 1.0;
  s += up ? Ch.head(230, 1060, t, { ...client, mood: 'shock', hairUp: 1, s: 1 }) : Ch.head(230, 1120, t, { ...client, mood: 'snore', s: 1 }) + Ch.zzz(300, 1040, t, '#fff');
  s += `<path d="M300 1190 Q600 1130 930 1190 V1240 H300 Z" fill="#b7a9e0"/>`;
  // bedside phone: no reminder
  s += `<rect x="960" y="1180" width="100" height="200" fill="#5b4a3a"/><rect x="975" y="1140" width="70" height="40" rx="8" fill="${INK}"/><rect x="981" y="1146" width="58" height="28" rx="5" fill="#5a6470"/>`;
  if (up) s += Ch.bubble(420, 860, 'It’s TODAY?!', seg(lt, 1.0, 1.2), { tail: -60, size: 50 });
  s += S.head(t, TURN + .05, 'No reminder. | *The* *customer* | *forgot.*', { col: '#fff', acc: C.peach, size: 80, y: 110 });
  return s;
}

// ---------- 8.1–10.1 CONSEQUENCE: an hour she can't sell again ----------
function cons(t) {
  const lt = t - CONS;
  let s = studio(t) + `<rect width="1080" height="1920" fill="${WALL}" opacity=".35"/>`;
  s += Ch.person(180, G + 30, t, { ...tech, pose: 'facepalm', mood: 'sad', s: .95 });
  // hourglass running out over the empty chair
  const k = seg(lt, 0, 1.8);
  s += `<g transform="translate(960 880)"><path d="M-60 -110 H60 L10 0 L60 110 H-60 L-10 0 Z" fill="#fff" stroke="${INK}" stroke-width="7"/>`;
  s += `<path d="M${f(-50 * (1 - k))} ${f(-100 + 100 * k)} H${f(50 * (1 - k))} L0 0 Z" fill="${C.gold}"/><path d="M${f(-50 * k)} ${f(100 - 100 * k * .9)} H${f(50 * k)} L50 100 H-50 Z" fill="${C.gold}"/></g>`;
  s += S.head(t, CONS + .05, 'An hour she | *can’t* *sell* *again.*', { col: INK, acc: C.red, size: 96, y: 150 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF: reminder the day before → YES → chair filled ----------
function payoff(t) {
  let s = studio(t);
  if (t < 12.3) {
    s += `<rect width="1080" height="1920" fill="${INK}" opacity=".8"/>`;
    let inner = `<rect x="292" y="474" width="656" height="1000" fill="#f6f3ef"/><rect x="292" y="474" width="656" height="100" fill="#8e7cc3"/>` + W.T('Your Nail Studio', 330, 536, 34, '#fff', { a: 'start' }) + W.T('assistant', 330, 562, 20, '#e6e0f5', { a: 'start', mono: 1, w: 700, ls: 0 });
    inner += W.T('FRIDAY', 620, 640, 26, '#8a847f', { mono: 1, w: 700, ls: 2 });
    if (t > 10.5) inner += W.pop(620, 800, eb(seg(t, 10.5, 10.8)), `<rect x="312" y="670" width="610" height="270" rx="34" fill="#8e7cc3"/>` + W.T('See you tomorrow at 10!', 340, 740, 37, '#fff', { a: 'start', w: 800, ls: -.5 }) + W.T('Reply YES to confirm', 340, 805, 37, '#fff', { a: 'start', w: 800, ls: -.5 }) + W.T('or CHANGE to move it.', 340, 870, 37, '#fff', { a: 'start', w: 800, ls: -.5 }));
    if (t > 11.3) inner += W.pop(820, 1020, eb(seg(t, 11.3, 11.6)), `<rect x="700" y="975" width="230" height="90" rx="36" fill="#e4e0dc"/>` + W.T('YES ✓', 815, 1035, 40, INK, { ls: 0 }));
    if (t > 11.8) inner += W.pop(620, 1180, eb(seg(t, 11.8, 12.05)), `<rect x="352" y="1130" width="536" height="96" rx="48" fill="${C.green}"/>` + W.T('Confirmed · Sat 10:00', 620, 1192, 36, '#fff', { ls: 0 }));
    s += W.phone(270, 410, 700, 1100, inner, { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
    s += S.head(t, PAY + .1, 'A reminder now goes | *by* *itself,* *a* *day* *before.*', { col: '#fff', acc: C.peach, size: 86, y: 150 });
  } else {
    // the chair is full: client sitting, hand on the cushion, tech painting
    s += Ch.person(180, G + 30, t, { ...tech, pose: 'reach', mood: 'happy', s: .95 });
    s += Ch.person(960, G + 30, t, { ...client, pose: 'sit', mood: 'happy', s: .95, dir: -1 });
    s += V.clock(250, 640, 140, 10, 2);
    s += confetti(600, 800, 12.4, t, 18);
    s += S.head(t, 12.3, 'Saturday, 10 a.m. | *Chair* *full.*', { col: INK, acc: C.red, size: 92, y: 140 });
  }
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, '#fde3ef', 0.4) + S.wipe(t, TURN, '#2b3150', 0.4) + S.wipe(t, CONS, WALL, 0.4) + S.wipe(t, PAY, '#8e7cc3', 0.45) + S.wipe(t, 12.3, WALL, 0.35);
    s += V.endCard(t, END, 'dark', 'Comment REMIND', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
