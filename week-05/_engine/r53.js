// WEEK-05 #3 · Thu 10 Dec · GEO · problem: not in AI answers (dental clinic)
// Format: full-screen AI chat (dark) → street: she walks past his clinic → turn: his website says almost nothing →
// she books two miles away → payoff: pages that say what he does and where; she walks in his door → Comment AI (spoken).
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const V = require('./w5');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 13.85;
const STORY = 3.4, TURN = 6.1, CONS = 8.2, PAY = 10.1;
const G = 1520;
const CHAT = '#1e1f22';

const her = { female: true, hair: 'afro', hairCol: HAIR.black, skin: SKIN[4], top: '#e05a9a', bottom: '#2f3a4a', acc: { earrings: 1 }, blinkPh: .3 };
const doc = { hair: 'short', hairCol: HAIR.grey, skin: SKIN[1], top: '#ffffff', bottom: '#2f3a4a', collar: 1, acc: { glasses: 1 }, blinkPh: 1.1 };

// AI chat screen. answer = list of [text, hi]
function chat(t, a, y0, o = {}) {
  let s = `<rect width="1080" height="1920" fill="${CHAT}"/>`;
  s += `<rect x="60" y="${y0}" width="960" height="1" fill="#3a3b3f"/>`;
  s += `<circle cx="110" cy="${y0 + 60}" r="26" fill="#6f6af8"/>` + W.T('AI assistant', 160, y0 + 72, 32, '#e8e8ea', { a: 'start', w: 800, ls: 0 });
  // her question
  const qy = y0 + 140;
  const q = o.q || 'Good dentist near Didsbury?';
  s += `<rect x="230" y="${qy}" width="790" height="150" rx="40" fill="#3b3d44"/>` + W.T(q, 270, qy + 64, 40, '#fff', { a: 'start', w: 800, ls: -.5 }) + W.T(o.q2 !== undefined ? o.q2 : 'Just moved here.', 270, qy + 118, 40, '#fff', { a: 'start', w: 800, ls: -.5 });
  const ay = qy + 210;
  if (t < a) { // typing dots
    for (let i = 0; i < 3; i++) s += `<circle cx="${100 + i * 40}" cy="${ay + 30}" r="${f(12 + 5 * Math.max(0, Math.sin(t * 10 - i)))}" fill="#9a9aa2"/>`;
    return s;
  }
  s += W.T('Here are three well-reviewed options:', 70, ay + 40, 38, '#e8e8ea', { a: 'start', w: 800, ls: -.5 });
  (o.list || []).forEach(([txt, hi], i) => {
    const at = a + .2 + i * .3; if (t < at) return;
    const y = ay + 90 + i * 130, k = eb(seg(t, at, at + .25));
    s += W.pop(540, y + 50, k, `<rect x="60" y="${y}" width="960" height="104" rx="22" fill="${hi ? '#1f3d2c' : '#2a2b30'}" stroke="${hi ? C.green : '#2a2b30'}" stroke-width="5"/>` + W.T((i + 1) + '.', 100, y + 66, 40, '#9a9aa2', { a: 'start', ls: 0 }) + W.T(txt, 160, y + 66, 40, '#fff', { a: 'start', w: 800, ls: -.5 }));
  });
  return s;
}
const LIST = [['A clinic on the high road'], ['A clinic in West Didsbury'], ['A clinic in Withington']];

// ---------- 0–3.4 HOOK ----------
function hook(t) {
  // every owner's customers ask AI now: the question flips café → plumber → dentist in the first second
  const Q = t < .45 ? ['Best café in Ancoats?', 'Open now.'] : t < .9 ? ['Plumber near me tonight?', 'Boiler’s gone.'] : ['Good dentist near Didsbury?', 'Just moved here.'];
  let s = chat(t, 1.3, 560, { list: LIST, q: Q[0], q2: Q[1] });
  // the loss, growing: customers going elsewhere
  if (t > 1.7) { const n = Math.min(3, 1 + Math.floor((t - 1.7) / .45));
    s += W.pop(350, 1625, eb(seg(t, 1.7, 1.95)), `<rect x="70" y="1570" width="560" height="110" rx="55" fill="${C.red}"/>` + W.T("Booked elsewhere: " + n, 350, 1643, 46, '#fff', { ls: -.5 })); }
  // small reaction window: the dentist, looking at the screen
  s += `<rect x="740" y="1240" width="280" height="280" rx="40" fill="#cfe9f5" stroke="#fff" stroke-width="6"/>` + Ch.head(880, 1400, t, { ...doc, mood: t > 2.4 ? 'shock' : 'smile', s: .95 });
  s += S.head(t, -2, 'They asked ChatGPT | who to book. It | *never* *named* *him.*', { col: '#fff', acc: C.peach, size: 80, y: 110 });
  return s;
}

// ---------- 3.4–6.1 STORY: she walks past his clinic ----------
function clinic(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="#dceefa"/>` + W.cloud(880, 470, .6, '#fff');
  s += `<rect x="80" y="620" width="760" height="${G - 620}" fill="#f3f2f2"/><rect x="70" y="590" width="780" height="44" rx="10" fill="${INK}"/>`;
  s += W.sign(460, 700, 600, 80, 'YOUR DENTAL CLINIC', { bg: '#2a9d8f', size: 40, ls: 2 });
  s += `<rect x="130" y="790" width="380" height="330" rx="12" fill="#e8f6fb" stroke="${INK}" stroke-width="6"/>`;
  // tooth logo in the window
  s += `<path d="M270 880 q50 -30 100 0 q20 40 -10 90 q-10 40 -25 60 q-10 -40 -15 -50 q-5 10 -15 50 q-15 -20 -25 -60 q-30 -50 -10 -90z" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  s += `<rect x="580" y="1150" width="160" height="${G - 1150}" rx="8" fill="#5b7c99"/>` + (o.open ? `<rect x="580" y="1150" width="50" height="${G - 1150}" fill="#3f5a73"/>` : '');
  s += `<rect y="${G - 20}" width="1080" height="420" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  return s;
}
function story(t) {
  const lt = t - STORY;
  let s = clinic(t);
  s += Ch.head(320, 1010, t, { ...doc, mood: lt > 1.4 ? 'sad' : 'smile', s: .75 });
  if (lt > .3 && lt < 1.6) s += Ch.bubble(320, 860, 'Hello!', seg(lt, .3, .5), { tail: 0, size: 40 });
  const x = S.tw(t, STORY, STORY + 2.6, -150, 1250, k => k);
  s += Ch.person(x, G + 30, t, { ...her, pose: 'phone', mood: 'smile', s: .95, acc: { ...her.acc, phone: '#6f6af8' } });
  s += S.head(t, STORY + .05, 'His clinic was | *right* *there.*', { col: INK, acc: C.red, size: 96, y: 160 });
  return s;
}

// ---------- 6.1–8.2 TURN: his website says almost nothing ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${C.paper}"/>`;
  // browser window
  s += `<rect x="90" y="520" width="900" height="900" rx="30" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="90" y="520" width="900" height="80" rx="30" fill="${INK}"/><rect x="90" y="570" width="900" height="30" fill="${INK}"/>`;
  [0, 1, 2].forEach(i => s += `<circle cx="${140 + i * 40}" cy="560" r="12" fill="${['#ff5f57', '#febc2e', '#28c840'][i]}"/>`);
  s += `<rect x="130" y="640" width="820" height="360" rx="16" fill="#d9e3ea"/>` + W.T('Welcome!', 540, 850, 110, '#9aa8b4', { ls: -3 });
  s += W.T('Call us to book.', 540, 1080, 40, '#5f6368', { w: 800, ls: 0 });
  const miss = ['What treatments?', 'Which area?', 'Taking new patients?'];
  miss.forEach((m, i) => {
    const a = .4 + i * .3; if (lt < a) return;
    const y = 1140 + i * 90;
    s += W.pop(540, y, eb(seg(lt, a, a + .25)), `<rect x="190" y="${y - 38}" width="700" height="76" rx="38" fill="#fde3df"/>` + W.T(m, 250, y + 14, 38, INK, { a: 'start', w: 800, ls: -.5 }) + `<circle cx="840" cy="${y}" r="26" fill="${C.red}"/><path d="M829 ${y - 11} l22 22 M851 ${y - 11} l-22 22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`);
  });
  s += S.head(t, TURN + .05, 'His website didn’t say | *what* *he* *does.*', { col: INK, acc: C.red, size: 96, y: 170 });
  return s;
}

// ---------- 8.2–10.1 CONSEQUENCE: AI had nothing to go on; she books elsewhere ----------
function cons(t) {
  const lt = t - CONS;
  let s = chat(t, -1, 380, { list: LIST.map((x, i) => [x[0], i === 2 && lt > .9]) });
  if (lt > 1.0) s += W.pop(540, 1360, eb(seg(lt, 1.0, 1.3)), `<rect x="260" y="1300" width="560" height="110" rx="55" fill="${C.green}"/>` + W.T('Booked ✓ Withington', 540, 1372, 42, '#fff', { ls: -.5 }));
  s += `<circle cx="150" cy="1480" r="100" fill="#cfe9f5" stroke="#fff" stroke-width="6"/>` + Ch.head(150, 1490, t, { ...doc, mood: 'sad', s: .8 });
  s += S.head(t, CONS + .05, 'So ChatGPT picked | *a* *clinic* *that* *did.*', { col: '#fff', acc: C.peach, size: 88, y: 130 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF ----------
function payoff(t) {
  let s;
  if (t < 12.5) {
    s = `<rect width="1080" height="1920" fill="#2a9d8f"/>`;
    s += `<rect x="90" y="470" width="900" height="980" rx="30" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="90" y="470" width="900" height="80" rx="30" fill="${INK}"/><rect x="90" y="520" width="900" height="30" fill="${INK}"/>`;
    s += W.T('Your Dental Clinic', 140, 640, 54, INK, { a: 'start', ls: -1.5 }) + W.T('Didsbury, Manchester', 140, 695, 32, '#2a9d8f', { a: 'start', w: 800, ls: 0 });
    const pages = [['Check-ups and cleaning', 10.5], ['Emergency appointments', 10.75], ['Where we are + parking', 11.0], ['New patients: how to join', 11.25], ['Your questions, answered', 11.5]];
    pages.forEach(([n, a], i) => { if (t < a) return; const y = 760 + i * 125;
      s += W.pop(540, y + 45, eb(seg(t, a, a + .25)), `<rect x="140" y="${y}" width="800" height="96" rx="20" fill="#eef7f6"/>` + W.T(n, 180, y + 60, 38, INK, { a: 'start', w: 800, ls: -.5 }) + `<circle cx="890" cy="${y + 48}" r="26" fill="${C.green}"/><path d="M878 ${y + 48} l9 10 l17 -19" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`); });
    s += S.head(t, PAY + .1, 'Now his site says | *what* *he* *does* | *and* *where.*', { col: '#fff', acc: '#ffe28a', size: 80, y: 110 });
  } else {
    s = clinic(t, { open: 1 });
    s += Ch.person(S.tw(t, 12.5, 13.3, 1150, 760, k => k), G + 30, t, { ...her, pose: t < 13.3 ? 'walk' : 'wave', mood: 'happy', s: .95, dir: -1 });
    s += Ch.head(320, 1010, t, { ...doc, mood: 'happy', s: .75 });
    s += confetti(600, 900, 12.9, t, 16);
    s += S.head(t, 12.5, 'Now ChatGPT can | *name* *his* *clinic.*', { col: INK, acc: C.red, size: 88, y: 160 });
  }
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, '#dceefa', 0.4) + S.wipe(t, TURN, C.paper, 0.4) + S.wipe(t, CONS, CHAT, 0.35) + S.wipe(t, PAY, '#2a9d8f', 0.45) + S.wipe(t, 12.5, '#dceefa', 0.35);
    s += V.endCard(t, END, 'paper', 'Comment AI', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
