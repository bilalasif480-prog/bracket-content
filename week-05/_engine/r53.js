// WEEK-05 #3 · Thu 10 Dec · GEO · problem: not in AI answers (dental clinic)
// Format: three people ask for a dentist, AI names others, "Customers lost" climbs → street: she walks past his clinic → turn: his website says almost nothing →
// she books two miles away → payoff: pages that say what he does and where; she walks in his door → Comment AI (spoken).
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const V = require('./w5');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.6, END = 13.85;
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

// ---------- 0–3.4 HOOK: three people wanted a dentist, all three booked elsewhere (10 Dec daily review) ----------
const ASK = [
  { who: { female: true, hair: 'afro', hairCol: HAIR.black, skin: SKIN[4], acc: { earrings: 1 } }, bg: '#f7c8dc', q: 'Good dentist near Didsbury?', r: 'Try the clinic in Withington', at: -1, st: .55 },
  { who: { hair: 'short', hairCol: HAIR.ginger, skin: SKIN[0] }, bg: '#ffe0a3', q: 'Dentist open today? Toothache.', r: 'Try the one on the high road', at: .75, st: 1.35 },
  { who: { female: true, hair: 'long', hairCol: HAIR.brown, skin: SKIN[2] }, bg: '#c9e8c5', q: 'Dentist for my two kids?', r: 'Try the one in West Didsbury', at: 1.55, st: 2.15 },
];
function docBust(x, y, t, mood, sc = 1) { // head + white tunic, for windows and panels
  return `<path d="M${x - 125 * sc} ${y + 230 * sc} Q${x - 120 * sc} ${y + 95 * sc} ${x - 30 * sc} ${y + 85 * sc} H${x + 30 * sc} Q${x + 120 * sc} ${y + 95 * sc} ${x + 125 * sc} ${y + 230 * sc} Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M${x - 26 * sc} ${y + 86 * sc} L${x} ${y + 130 * sc} L${x + 26 * sc} ${y + 86 * sc}" fill="${SKIN[1]}" stroke="${INK}" stroke-width="4"/>` + Ch.head(x, y, t, { ...doc, mood, s: .95 * sc });
}
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="${CHAT}"/>`;
  const n = ASK.filter(c => t >= c.st).length;
  ASK.forEach((c, i) => {
    if (t < c.at) return;
    const y = 450 + i * 262, k = eb(seg(t, c.at, c.at + .25)), lost = t >= c.st, hit = seg(t, c.st, c.st + .22);
    let g = `<rect x="50" y="${y}" width="980" height="240" rx="36" fill="#34363d" stroke="${lost ? C.red : '#34363d'}" stroke-width="6"/>`;
    g += `<circle cx="150" cy="${y + 120}" r="82" fill="${c.bg}"/>` + Ch.head(150, y + 128, t + i, { ...c.who, mood: 'smile', s: .58 });
    g += W.T(c.q, 262, y + 66, 44, '#fff', { a: 'start', ls: -1 });
    if (t > c.at + .25 || i === 0) g += `<circle cx="282" cy="${y + 112}" r="16" fill="#6f6af8"/>` + W.T(c.r, 312, y + 125, 36, '#c9cad2', { a: 'start', w: 800, ls: -.5 });
    if (lost) g += W.pop(480, y + 188, eb(hit) * (1 + .25 * (1 - hit)), `<rect x="262" y="${y + 152}" width="440" height="72" rx="36" fill="${C.red}"/>` + W.T('Booked elsewhere', 482, y + 202, 42, '#fff', { ls: -1 }));
    s += W.pop(540, y + 120, k, g);
  });
  // his empty waiting room, watching the count climb
  s += `<rect x="50" y="1248" width="980" height="330" rx="36" fill="#cfe9f5"/><rect x="50" y="1520" width="980" height="58" fill="#b4c9d4"/>`;
  [700, 815, 930].forEach(x => s += `<rect x="${x - 42}" y="1400" width="84" height="76" rx="12" fill="#2a9d8f"/><rect x="${x - 48}" y="1470" width="96" height="22" rx="9" fill="#1f776c"/><path d="M${x - 36} 1490 V1544 M${x + 36} 1490 V1544" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`);
  s += `<clipPath id="dk"><rect x="50" y="1200" width="980" height="378" rx="36"/></clipPath><g clip-path="url(#dk)">` + docBust(230, 1390, t, n >= 2 ? 'sad' : 'smile', 1) + `</g>`;
  if (n) { const last = ASK[n - 1].st, b = 1 + .18 * (1 - seg(t, last, last + .3));
    s += W.pop(705, 1330, b, `<rect x="425" y="1278" width="560" height="104" rx="52" fill="${INK}"/>` + W.T('Customers lost: ' + n, 705, 1349, 54, '#fff', { ls: -1.5 })); }
  s += S.head(t, -2, 'He lost three | customers today. | *He* *never* *knew.*', { col: '#fff', acc: C.peach, size: 88, y: 100 });
  return s;
}

// ---------- 3.4–6.1 STORY: she walks past his clinic ----------
function clinic(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="#dceefa"/>` + W.cloud(880, 470, .6, '#fff');
  s += `<rect x="80" y="620" width="760" height="${G - 620}" fill="#f3f2f2"/><rect x="70" y="590" width="780" height="44" rx="10" fill="${INK}"/>`;
  s += W.sign(460, 700, 600, 80, 'YOUR DENTAL CLINIC', { bg: '#2a9d8f', size: 40, ls: 2 });
  s += `<rect x="130" y="790" width="380" height="330" rx="12" fill="#e8f6fb" stroke="${INK}" stroke-width="6"/>`;
  s += `<rect x="580" y="1150" width="160" height="${G - 1150}" rx="8" fill="#5b7c99"/>` + (o.open ? `<rect x="580" y="1150" width="50" height="${G - 1150}" fill="#3f5a73"/>` : '');
  s += `<rect y="${G - 20}" width="1080" height="420" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  return s;
}
const WIN = g => `<clipPath id="wn"><rect x="133" y="793" width="374" height="324" rx="10"/></clipPath><g clip-path="url(#wn)">${g}</g><rect x="130" y="790" width="380" height="330" rx="12" fill="none" stroke="${INK}" stroke-width="6"/>`;
function story(t) {
  const lt = t - STORY;
  let s = clinic(t);
  s += WIN(docBust(320, 975, t, lt > 1.5 ? 'sad' : 'smile', .85));
  const x = S.tw(t, STORY, STORY + 2.6, -150, 1250, k => k);
  s += Ch.person(x, G + 30, t, { ...her, pose: 'phone', mood: 'smile', s: .95, acc: { ...her.acc, phone: '#6f6af8' } });
  if (lt > 1.15 && lt < 2.3) s += Ch.bubble(Math.min(x + 190, 820), 985, 'Withington, then.', seg(lt, 1.15, 1.35), { tail: -60, size: 42 });
  s += S.head(t, STORY + .05, 'They asked ChatGPT. | *It* *never* *named* *him.*', { col: INK, acc: C.red, size: 84, y: 170 });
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
  s += S.head(t, TURN + .05, 'His website | didn’t say | *what* *he* *does.*', { col: INK, acc: C.red, size: 92, y: 130 });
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
    s += WIN(docBust(320, 975, t, 'happy', .85));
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
