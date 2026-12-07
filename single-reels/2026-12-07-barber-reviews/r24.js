// REHOOK · BARBER · GOOGLE REVIEWS · "His regulars love him… but one old review was all they saw."
// Hook: happy clients leaving the salon, while a new client on the sofa reads the salon's Google page: one 1-star review, no reply →
// story: she books the salon with lots of recent reviews → real turn ~6 s: the owner's happy clients never left a review — nobody asked them →
// payoff: a thank-you text after each visit asks for a review, new 5-star reviews come in, she replies to every one, the new client books → Comment REVIEWS.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.6, END = 14.0;
const STORY = 3.3, TURN = 6.1, PAY = 10.15;
const G = 1500;

const owner = { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], top: '#2f3a4a', bottom: '#3d3a38', acc: { apron: '#c9a26b' }, collar: 1, blinkPh: .4 };
const newc = { hair: 'short', hairCol: HAIR.blond, skin: SKIN[0], top: '#3f9a5c', bottom: '#3d3a38', blinkPh: 1.0 };
const happy = [
  { hair: 'curly', hairCol: HAIR.black, skin: SKIN[4], top: C.gold, bottom: '#2f3a4a', blinkPh: .2 },
  { hair: 'short', hairCol: HAIR.ginger, skin: SKIN[1], top: '#3a7bd5', bottom: '#4a4a4a', blinkPh: .8 },
  { hair: 'short', hairCol: HAIR.dark, skin: SKIN[2], top: '#7a3fa0', bottom: '#2f3a4a', blinkPh: 1.5 },
];
const stars = (x, y, n, sz = 26, col = '#f4b400') => Array.from({ length: 5 }, (_, i) => W.T('★', x + i * sz * 1.05, y, sz, i < n ? col : '#d9d4cf', { a: 'start', w: 900, ls: 0 })).join('');

function reviewCard(x, y, w, who, n, text, o = {}) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="${o.h || 170}" rx="20" fill="${o.bg || '#fff'}" stroke="${o.stroke || '#e2ddd8'}" stroke-width="${o.sw || 3}"/>`;
  g += `<circle cx="${x + 46}" cy="${y + 44}" r="24" fill="${o.av || '#d9d4cf'}"/>` + W.T(who, x + 86, y + 52, 28, INK, { a: 'start', w: 800, ls: 0 }) + stars(x + w - 170, y + 52, n, 28);
  g += W.T(text, x + 30, y + 112, 30, '#3d3a38', { a: 'start', w: 700, ls: -.3 });
  if (o.sub) g += W.T(o.sub, x + 30, y + 152, 24, o.subCol || '#8a7f73', { a: 'start', mono: 1, w: 700, ls: 0 });
  return g;
}

// ---------- 0–3.3 HOOK: happy clients outside; new client reads one bad review ----------
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="#e3edf7"/>`;
  // top half: salon door, happy clients walking out
  s += `<rect x="60" y="560" width="440" height="560" fill="#f4f8fc" stroke="${INK}" stroke-width="6"/>` + W.sign(280, 610, 360, 66, 'YOUR BARBERS', { bg: '#2f3a4a', size: 30, ls: 2 });
  s += `<rect x="200" y="720" width="160" height="400" rx="8" fill="#7a4b2f"/>`;
  happy.forEach((p, i) => {
    const a = .2 + i * .6; if (t < a) return;
    const x = S.tw(t, a, a + 1.2, 280, 520 + i * 40, k => k);
    s += Ch.person(x, 1140, t + i, { ...p, pose: 'walk', mood: 'happy', s: .6 });
  });
  for (let i = 0; i < 3; i++) if (t > .5 + i * .6) s += W.pop(840, 640 + i * 110, eb(seg(t, .5 + i * .6, .8 + i * .6)), Ch.bubble(820, 660 + i * 110, ['Sharp!', 'Best fade ever', 'See you next month!'][i], 1, { tail: 0, size: 28 }));
  // bottom: new client on the sofa reading the Google page
  s += `<rect y="1160" width="1080" height="760" fill="#2d3a5c"/>`;
  s += Ch.person(180, 1820, t, { ...newc, pose: 'phoneIdle', mood: t > 2.2 ? 'grumpy' : 'smile', s: .95 });
  let inner = `<rect x="402" y="1254" width="596" height="90" fill="#f6f4f2"/>` + W.T('Your Barbers', 440, 1312, 34, INK, { a: 'start', ls: -.5 }) + stars(740, 1312, 2, 30);
  inner += reviewCard(420, 1360, 560, 'A Google user', 1, 'Waited 20 minutes. Rude.', { sub: '2 years ago · no reply', subCol: C.red, stroke: C.red, sw: 4 });
  s += W.phone(380, 1190, 640, 720, inner, { k: eb(seg(t, .3, .6)), demo: false });
  s += S.head(t, -2, 'One bad review. | Two years old. | *Still* *costing* *him* *clients.*', { col: INK, acc: C.red, size: 80, y: 140 });
  return s;
}

// ---------- 3.3–6.1 STORY: books elsewhere ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  let inner = `<rect x="352" y="474" width="656" height="110" fill="#f6f4f2"/>` + W.T('barbers near me', 680, 540, 30, INK, { mono: 1, w: 700, ls: 0 });
  const rows = [['Your Barbers', 2, 'Last review: 2 years ago', 0], ['Barbers round the corner', 5, 'New reviews this week · replied', 1]];
  rows.forEach(([n, st, sub, good], i) => {
    const a = .2 + i * .5; if (lt < a) return;
    let g = `<rect x="372" y="${610 + i * 190}" width="616" height="160" rx="22" fill="${good ? '#e9f7ee' : '#fff'}" stroke="${good ? C.green : '#e2ddd8'}" stroke-width="4"/>`;
    g += W.T(n, 400, 662 + i * 190, 34, INK, { a: 'start', w: 800, ls: -.5 }) + stars(400, 712 + i * 190, st, 30) + W.T(sub, 400, 750 + i * 190, 24, good ? '#188038' : C.red, { a: 'start', mono: 1, w: 700, ls: 0 });
    inner += W.pop(680, 690 + i * 190, eb(seg(lt, a, a + .3)), g);
  });
  if (lt > 1.3) inner += W.pop(680, 1080, eb(seg(lt, 1.3, 1.6)), `<rect x="452" y="1040" width="456" height="84" rx="42" fill="${C.green}"/>` + W.T('Booked ✓ Sat 11:00', 680, 1094, 34, '#fff', { ls: 0 }));
  s += W.phone(330, 410, 700, 800, inner, { k: eb(seg(lt, 0, .3)), demo: false });
  s += `<circle cx="200" cy="1420" r="130" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(200, 1430, t, { ...newc, mood: 'smile', s: 1 });
  if (lt > 1.6) s += Ch.bubble(560, 1330, 'This one looks better.', seg(lt, 1.6, 1.8), { tail: 0, size: 40 });
  s += S.head(t, STORY + .05, 'One star. No reply. | *He* *left.*', { col: INK, acc: C.red, size: 90, y: 170 });
  return s;
}

// ---------- 6.1–10.15 TURN: her happy clients never left a review ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="#fff4dc"/>`;
  // three happy clients, each with a phone and an empty review box
  happy.forEach((p, i) => {
    const x = 200 + i * 340, a = .2 + i * .25;
    if (lt < a) return;
    s += W.pop(x, 900, eb(seg(lt, a, a + .3)), `<circle cx="${x}" cy="860" r="130" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(x, 875, t, { ...p, mood: 'happy', s: 1 }) +
      `<rect x="${x - 120}" y="1020" width="240" height="120" rx="20" fill="#fff" stroke="${INK}" stroke-width="5"/>` + stars(x - 100, 1070, 0, 34) + W.T('no review', x, 1115, 26, '#8a7f73', { mono: 1, w: 700, ls: 0 }));
  });
  if (lt > 2.2) {
    s += Ch.person(540, 1780, t, { ...owner, pose: 'idle', mood: lt > 2.8 ? 'shock' : 'tired', s: 1 });
    if (lt > 2.8) s += Ch.bubble(780, 1330, 'I never asked!', seg(lt, 2.8, 3.0), { tail: 0, size: 44 });
  }
  s += lt < 2.0
    ? S.head(t, TURN + .05, 'His happy regulars | *never* *left* *a* *review.*', { col: INK, acc: C.red, size: 88, y: 170 })
    : S.head(t, TURN + 2.0, 'Because nobody | *asked* *them.*', { col: INK, acc: C.red, size: 96, y: 170 });
  return s;
}

// ---------- 10.15–14.0 PAYOFF: thank-you text asks for a review; reviews + replies; new client books ----------
function payoff(t) {
  let s = `<rect width="1080" height="1920" fill="#2d3a5c"/>`;
  let inner = `<rect x="352" y="474" width="656" height="1000" fill="#fff"/>`;
  if (t < 11.8) {
    inner += `<rect x="352" y="474" width="656" height="90" fill="#f6f4f2"/>` + W.T('Your Barbers', 680, 532, 34, INK, { ls: -.5 });
    inner += W.msgs(t, 380, 600, 600, [
      { at: 10.5, text: 'Thanks for coming in!' },
      { at: 10.8, text: 'Happy with the cut?' },
      { at: 11.1, text: 'Tap to leave a review' },
    ], { size: 32, gap: 96 });
  } else {
    inner += `<rect x="352" y="474" width="656" height="90" fill="#f6f4f2"/>` + W.T('Your Barbers', 440, 532, 34, INK, { a: 'start', ls: -.5 }) + stars(740, 532, 5, 30);
    const rev = [['A new client', 'Great fade, really friendly.'], ['A regular', 'Always leave happy!']];
    rev.forEach(([who, txt], i) => {
      const a = 11.9 + i * .35; if (t < a) return;
      inner += W.pop(680, 670 + i * 260, eb(seg(t, a, a + .3)), reviewCard(380, 590 + i * 260, 600, who, 5, txt, { h: 160, av: '#f2b8cc' }) +
        (t > a + .4 ? `<rect x="420" y="${760 + i * 260}" width="520" height="60" rx="30" fill="#e9f7ee"/>` + W.T('Owner replied ✓', 680, 800 + i * 260, 28, '#188038', { ls: 0 }) : ''));
    });
    if (t > 12.9) inner += W.pop(680, 1180, eb(seg(t, 12.9, 13.2)), `<rect x="452" y="1140" width="456" height="84" rx="42" fill="${C.green}"/>` + W.T('New client booked ✓', 680, 1194, 32, '#fff', { ls: 0 }));
  }
  s += W.phone(330, 410, 700, 1080, inner, { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  if (t > 13.0) s += confetti(680, 1000, 13.05, t, 22);
  s += `<circle cx="180" cy="1650" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(180, 1660, t, { ...owner, mood: t > 12.4 ? 'happy' : 'smile', s: .95 });
  if (t > 13.3) s += Ch.bubble(420, 1760, 'Free check?', seg(t, 13.3, 13.5), { tail: 0, size: 46, fill: C.peach });
  s += S.head(t, PAY + .1, 'Now every client | is asked… | *and* *he* *answers* *them* *all.*', { col: '#fff', acc: C.peach, size: 70, y: 100 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < PAY ? turn(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, TURN, '#ffc94a', 0.45) + S.wipe(t, PAY, '#2f3a4a', 0.45);
    s += require('./w5').endCard(t, END, 'dark', 'Comment REVIEWS', 'free check · no sales call');
    return s;
  },
};
