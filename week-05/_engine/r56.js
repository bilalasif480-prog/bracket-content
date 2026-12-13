// WEEK-05 #6 · Sun 13 Dec · MOBILE APPS · problem: regulars don't come back (café)
// Format: street with a three-week strip → the big chain's app keeps pinging her → turn: his paper stamp card spinning in a
// washing machine → nothing reminded her of him → payoff: his own app, stamps + a nudge, she walks back in → Comment LOYAL (spoken).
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

const owner = { hair: 'curly', hairCol: HAIR.ginger, skin: SKIN[0], top: '#3f9a5c', bottom: '#2f3a4a', acc: { apron: '#7a4b2f' }, blinkPh: .5 };
const reg = { female: true, hair: 'pony', hairCol: HAIR.dark, skin: SKIN[2], top: '#3a7bd5', bottom: '#3d3a38', acc: { earrings: 1 }, blinkPh: 1.1 };
const cup = (x, y, col = '#fff', lid = '#6f6a65') => `<rect x="${x - 22}" y="${y - 30}" width="44" height="60" rx="6" fill="${col}" stroke="${INK}" stroke-width="4"/><rect x="${x - 26}" y="${y - 40}" width="52" height="14" rx="5" fill="${lid}"/>`;

function cafe(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="#fdebd3"/>` + W.cloud(870, 470, .55, '#fff');
  s += `<rect x="70" y="620" width="720" height="${G - 620}" fill="#3f6b5a"/><rect x="60" y="590" width="740" height="44" rx="10" fill="${INK}"/>`;
  s += W.sign(430, 700, 520, 80, 'YOUR CAFÉ', { bg: '#fdebd3', fg: INK, size: 44, ls: 3 });
  s += `<rect x="120" y="790" width="400" height="330" rx="12" fill="#fff4c8" stroke="${INK}" stroke-width="6"/>`;
  s += `<rect x="580" y="1150" width="160" height="${G - 1150}" rx="8" fill="#7a4b2f"/>` + (o.open ? `<rect x="580" y="1150" width="54" height="${G - 1150}" fill="#4d2f1d"/>` : '');
  s += `<rect y="${G - 20}" width="1080" height="420" fill="#c9c1b8"/><rect y="${G - 20}" width="1080" height="14" fill="#a79e95"/>`;
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = cafe(t);
  s += Ch.head(320, 1000, t, { ...owner, mood: t > 1.8 ? 'sad' : 'happy', s: .8 });
  if (t < 1.8) s += Ch.bubble(320, 850, 'Morning!', seg(t, .2, .4), { tail: 0, size: 40 });
  const x = S.tw(t, 0, 3.3, 150, 1150, k => k);
  s += Ch.person(x, G + 30, t, { ...reg, pose: 'walk', mood: 'smile', s: .95 });
  s += cup(x + 70, G - 330, '#fff', C.red);
  // counted loss, growing from frame 1: days since she came in, 1 -> 21 by ~2.5 s (13 Dec daily review)
  const days = Math.max(1, Math.min(21, Math.floor(1 + 20 * seg(t, .1, 2.4))));
  s += W.pop(540, 485, 1, `<rect x="270" y="400" width="540" height="170" rx="24" fill="${INK}"/>` + W.T('Days since she came in', 540, 452, 34, '#fff', { w: 800, ls: 0 }) + W.T(String(days), 540, 548, 92, days >= 21 ? '#ff4d3d' : '#ffb3a8', { ls: -2 }));
  s += S.head(t, -2, 'His best regular | walked *straight* *past…* | for *three* *weeks.*', { col: INK, acc: C.red, size: 82, y: 110 });
  return s;
}

// ---------- 3.3–6.1 STORY: the big chain's app keeps pinging ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="#e8f0ff"/>`;
  let inner = `<rect x="292" y="474" width="656" height="1000" fill="#20243d"/>` + W.T('9:41', 620, 620, 120, '#fff', { ls: -3 }) + W.T('Sunday', 620, 680, 34, '#c8cbe0', { w: 800, ls: 0 });
  const notes = [['Coffee chain app', 'Your free coffee is waiting'], ['Coffee chain app', '2 more stamps to a free drink'], ['Coffee chain app', 'Missed you! Double stamps']];
  notes.forEach(([a, b], i) => { const at = STORY + .3 + i * .55; if (t < at) return;
    s; inner += W.pop(620, 800 + i * 230, eb(seg(t, at, at + .3)), `<rect x="312" y="${725 + i * 230}" width="616" height="150" rx="30" fill="#ffffffe6"/><rect x="336" y="${755 + i * 230}" width="56" height="56" rx="14" fill="#3f9a5c"/>` + W.T(a, 410, 777 + i * 230, 26, '#5f6368', { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T(b, 410, 830 + i * 230, 34, INK, { a: 'start', w: 800, ls: -.5 })); });
  s += W.phone(270, 410, 700, 1100, inner, { k: eb(seg(lt, 0, .3)), demo: false });
  s += `<circle cx="160" cy="1560" r="115" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(160, 1570, t, { ...reg, mood: 'smile', s: .9 });
  s += S.head(t, STORY + .05, 'The big chain’s app | *kept* *pinging* *her.*', { col: INK, acc: C.red, size: 90, y: 150 });
  return s;
}

// ---------- 6.1–8.1 TURN: his stamp card, in the wash ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="#cfe3f0"/>`;
  for (let i = 0; i < 12; i++) s += `<rect x="0" y="${i * 160}" width="1080" height="4" fill="#bcd3e3"/>`;
  // washing machine
  s += `<rect x="190" y="560" width="700" height="880" rx="40" fill="#fff" stroke="${INK}" stroke-width="8"/><rect x="190" y="560" width="700" height="150" rx="40" fill="#eef2f5" stroke="${INK}" stroke-width="8"/>`;
  s += `<circle cx="300" cy="635" r="30" fill="${C.red}"/><rect x="560" y="615" width="270" height="40" rx="10" fill="${INK}"/>` + W.T('SPIN 1400', 695, 645, 28, '#7cff9a', { mono: 1, w: 700, ls: 0 });
  s += `<circle cx="540" cy="1060" r="280" fill="#9aa3ad" stroke="${INK}" stroke-width="10"/><circle cx="540" cy="1060" r="230" fill="#7cc4ff"/>`;
  const rot = lt * 520;
  s += `<g transform="rotate(${f(rot)} 540 1060)">`;
  s += `<rect x="380" y="1000" width="140" height="90" rx="12" fill="${C.red}" opacity=".85"/><rect x="560" y="960" width="120" height="70" rx="10" fill="#3f9a5c" opacity=".8"/>`;
  // the stamp card
  s += `<g transform="translate(560 1140) rotate(-10) scale(${f(1 - .25 * clamp(lt / 2))})"><rect x="-120" y="-70" width="240" height="140" rx="14" fill="#fdebd3" stroke="${INK}" stroke-width="5"/>` + W.T('YOUR CAFÉ', 0, -26, 24, INK, { ls: 1 });
  for (let i = 0; i < 10; i++) s += `<circle cx="${-90 + (i % 5) * 45}" cy="${10 + Math.floor(i / 5) * 40}" r="15" fill="${i < 9 ? '#7a4b2f' : '#fff'}" stroke="${INK}" stroke-width="3"/>`;
  s += `</g></g>`;
  for (let i = 0; i < 8; i++) { const p = (lt * .8 + i / 8) % 1; s += `<circle cx="${f(380 + i * 45 + Math.sin(p * 9) * 20)}" cy="${f(1250 - p * 360)}" r="${f(10 + i % 3 * 5)}" fill="#fff" opacity="${f(1 - p)}"/>`; }
  if (lt > .9) s += M.stamp(540, 1520, t, TURN + .9, '9 OF 10 STAMPS', { w: 640, size: 60, rot: -5 });
  s += S.head(t, TURN + .05, 'Her stamp card | for his café? | *In* *the* *wash.*', { col: INK, acc: C.red, size: 92, y: 150 });
  return s;
}

// ---------- 8.1–10.1 CONSEQUENCE: nothing reminded her of him ----------
function cons(t) {
  let s = cafe(t);
  s += Ch.head(320, 1000, t, { ...owner, mood: 'sad', s: .8 });
  s += `<rect x="0" y="0" width="1080" height="1920" fill="${INK}" opacity=".25"/>`;
  // empty tables in his window
  s += `<rect x="170" y="1060" width="120" height="16" rx="6" fill="#7a4b2f"/><rect x="360" y="1060" width="120" height="16" rx="6" fill="#7a4b2f"/>`;
  const lt = t - CONS;
  s += W.pop(830, 1000, eb(seg(lt, .3, .6)), `<rect x="700" y="900" width="260" height="200" rx="28" fill="#fff" stroke="${INK}" stroke-width="6"/>` + W.T('No app.', 830, 970, 40, INK, { ls: -.5 }) + W.T('No nudge.', 830, 1025, 40, INK, { ls: -.5 }) + W.T('No reason.', 830, 1080, 40, C.red, { ls: -.5 }));
  s += S.head(t, CONS + .05, 'Nothing reminded her | *to* *come* *back.*', { col: INK, acc: C.red, size: 86, y: 150 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF: his own app ----------
function payoff(t) {
  let s;
  if (t < 12.4) {
    s = `<rect width="1080" height="1920" fill="#3f6b5a"/>`;
    let inner = `<rect x="292" y="474" width="656" height="1000" fill="#fdebd3"/><rect x="292" y="474" width="656" height="150" fill="#3f6b5a"/>` + W.T('Your Café', 620, 570, 48, '#fff', { ls: -1 });
    inner += W.T('Your stamps', 620, 700, 34, '#5f5a56', { w: 800, ls: 0 });
    for (let i = 0; i < 10; i++) { const at = 10.4 + i * .1, on = t > at && i < 9;
      inner += `<circle cx="${400 + (i % 5) * 110}" cy="${790 + Math.floor(i / 5) * 110}" r="42" fill="${on ? '#7a4b2f' : '#fff'}" stroke="${INK}" stroke-width="4"/>` + (i === 9 ? W.T('FREE', 840, 912, 22, C.red, { ls: 0 }) : ''); }
    if (t > 11.4) inner += W.pop(620, 1130, eb(seg(t, 11.4, 11.7)), `<rect x="312" y="1050" width="616" height="160" rx="30" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T('Your next coffee is on us.', 620, 1118, 33, INK, { w: 800, ls: -.5 }) + W.T('See you tomorrow?', 620, 1170, 33, '#3f6b5a', { w: 800, ls: -.5 }));
    s += W.phone(270, 410, 700, 1100, inner, { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
    s += S.head(t, PAY + .1, 'Now his own app | *does* *the* *reminding.*', { col: '#fff', acc: '#ffe28a', size: 86, y: 150 });
  } else {
    s = cafe(t, { open: 1 });
    s += Ch.head(320, 1000, t, { ...owner, mood: 'happy', s: .8 });
    const x = S.tw(t, 12.4, 13.3, 1150, 680, k => k);
    s += Ch.person(x, G + 30, t, { ...reg, pose: t < 13.3 ? 'walk' : 'wave', mood: 'happy', s: .95, dir: -1 });
    s += confetti(560, 900, 12.9, t, 18);
    s += S.head(t, 12.4, 'Same regular. | *Back* *through* *his* *door.*', { col: INK, acc: C.red, size: 82, y: 140 });
  }
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, '#e8f0ff', 0.4) + S.wipe(t, TURN, '#cfe3f0', 0.4) + S.wipe(t, CONS, '#fdebd3', 0.4) + S.wipe(t, PAY, '#3f6b5a', 0.45) + S.wipe(t, 12.4, '#fdebd3', 0.35);
    s += V.endCard(t, END, 'red', 'Comment LOYAL', 'Free check · no sales call');
    return s;
  },
};
