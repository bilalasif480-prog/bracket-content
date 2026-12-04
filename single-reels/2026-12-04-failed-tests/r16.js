// REHOOK · CAFÉ · "Her café had a queue out the door… and she still lost twenty orders."
// Hook (0 s) → story (people see the queue and walk off) → real turn ~6 s ("They didn't go hungry…") →
// they ordered ahead from the café across the road → payoff: her own order-ahead page → Comment ORDER.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 14.0;
const STORY = 3.3, TURN = 6.1, ACROSS = 8.0, PAY = 10.15;
const G = 1480;

const owner = { female: true, hair: 'bun', hairCol: HAIR.dark, skin: SKIN[3], top: '#3f9a5c', bottom: '#2f3a4a', acc: { apron: '#f4efe6', earrings: 1 }, blinkPh: .3 };
const ppl = [
  { hair: 'short', hairCol: HAIR.blond, skin: SKIN[0], top: '#3a7bd5', bottom: '#2f3a4a', blinkPh: .1 },
  { female: true, hair: 'long', hairCol: HAIR.ginger, skin: SKIN[1], top: '#e05a9a', bottom: '#4a4a4a', blinkPh: .7 },
  { hair: 'short', hairCol: HAIR.black, skin: SKIN[4], top: C.gold, bottom: '#2f3a4a', collar: 1, blinkPh: 1.2 },
  { female: true, hair: 'curly', hairCol: HAIR.black, skin: SKIN[2], top: '#8e7cc3', bottom: '#2f3a4a', blinkPh: 1.7 },
  { hair: 'short', hairCol: HAIR.dark, skin: SKIN[1], top: '#e07b39', bottom: '#4a4a4a', acc: { glasses: 1 }, blinkPh: .5 },
];

function shopFront(x, w, name, col, o = {}) {
  let s = `<rect x="${x}" y="700" width="${w}" height="760" fill="${col}"/><rect x="${x - 10}" y="680" width="${w + 20}" height="40" rx="8" fill="${INK}"/>`;
  for (let i = 0; i < 6; i++) s += `<path d="M${x + i * w / 6} 720 h${w / 6} l-${w / 12} 70 z" fill="${i % 2 ? '#fff' : (o.awning || C.red)}"/>`;
  s += W.sign(x + w / 2, 840, w - 80, 76, name, { bg: INK, size: 34, ls: 1 });
  s += `<rect x="${x + 40}" y="910" width="${w - 80}" height="240" rx="10" fill="#e8f6fb" stroke="${INK}" stroke-width="6"/>`;
  return s;
}
function street(t) {
  let s = `<rect width="1080" height="1920" fill="#bfe3f2"/>` + W.cloud(860, 540, .8, '#fff') + W.cloud(200, 590, .6, '#fff');
  s += shopFront(40, 640, 'YOUR CAFÉ', '#f6d7a7');
  s += `<rect x="460" y="1190" width="160" height="270" rx="8" fill="#7a4b2f"/>`;
  s += `<rect y="${G - 20}" width="1080" height="460" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  // owner behind the window, rushing
  s += Ch.head(250, 1040, t, { ...owner, mood: 'tired', sweat: true, s: .95 });
  s += `<path d="M300 1100 q40 -30 80 0" stroke="${INK}" stroke-width="6" fill="none"/>`;
  return s;
}
// the queue snaking out of the door
function queue(t, n, walkOff) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const p = ppl[i % ppl.length];
    const x0 = 560 + i * 120, leave = walkOff && i >= 2;
    const lt = leave ? t - (STORY + .6 + (i - 2) * .55) : -1;
    const x = lt > 0 ? x0 + lt * 520 : x0;
    if (x > 1250) continue;
    s += Ch.person(x, G + 40, t + i * .3, { ...p, pose: lt > 0 ? 'walk' : (i < 2 ? 'phoneIdle' : 'idle'), mood: lt > 0 ? 'grumpy' : (i < 2 ? 'smile' : 'tired'), s: .72, dir: lt > 0 ? 1 : -1, ph: i * .2 });
  }
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = street(t);
  s += queue(t, 7, false);
  if (t > .4) s += Ch.bubble(760, 1020, 'Ugh, look|at that queue', seg(t, 1.4, 1.6), { tail: 20, size: 40 });
  s += S.head(t, -2, 'Her café had a queue | out the door… | and still lost *20* *orders.*', { col: INK, acc: C.red, size: 82, y: 190 });
  return s;
}

// ---------- 3.3–6.1 STORY: they see the queue and walk off ----------
function story(t) {
  let s = street(t);
  s += queue(t, 7, true);
  const gone = [0, 1, 2, 3, 4].filter(i => t > STORY + .6 + i * .55).length;
  if (gone) s += W.pop(880, 980, eb(seg(t, STORY + .6, STORY + .9)), `<rect x="740" y="930" width="280" height="100" rx="50" fill="${C.red}"/>` + W.T('−' + gone + ' orders', 880, 997, 46, '#fff', { ls: 0 }));
  s += S.head(t, STORY + .05, 'One look | at the queue… | and they’re *out.*', { col: INK, acc: C.red, size: 84, y: 190 });
  return s;
}

// ---------- 6.1–8.0 TURN ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = -4; i < 14; i++) { const x = i * 160 + ((t * 120) % 160); s += `<path d="M${f(x)} 0 l-500 1920 h70 l500 -1920 z" fill="#2c2927"/>`; }
  const k = eb(seg(lt, 0, .35)), sc = .6 + .4 * k;
  s += `<g transform="translate(540 560) scale(${f(sc)}) translate(-540 -560)" opacity="${f(clamp(k * 2))}">`;
  s += W.T('They didn’t', 540, 480, 110, '#fff', { ls: -4 }) + W.T('go hungry.', 540, 610, 120, C.peach, { ls: -4 }) + `</g>`;
  // each one is now ordering on a phone
  [0, 1, 2].forEach(i => {
    if (lt < .6 + i * .2) return;
    const x = 230 + i * 310, kk = eb(seg(lt, .6 + i * .2, .85 + i * .2));
    s += W.pop(x, 1150, kk, `<circle cx="${x}" cy="1150" r="120" fill="#3d3552" stroke="#fff" stroke-width="6"/>` + Ch.head(x, 1158, t, { ...ppl[2 + i], mood: 'smile', s: .95 }) + `<rect x="${x + 64}" y="1130" width="44" height="80" rx="9" fill="${INK}"/><rect x="${x + 70}" y="1138" width="32" height="60" rx="5" fill="#bfe3f2"/>`);
    s += W.T('Order ahead', x, 1340, 34, C.peach, { op: kk });
  });
  return s;
}

// ---------- 8.0–10.15 ACROSS THE ROAD ----------
function across(t) {
  let s = `<rect width="1080" height="1920" fill="#bfe3f2"/>` + W.cloud(830, 520, .8, '#fff');
  s += shopFront(400, 640, 'CAFÉ OPPOSITE', '#cfe3c9', { awning: '#3f9a5c' });
  s += `<rect y="${G - 20}" width="1080" height="460" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  // ready-for-collection shelf with bags
  for (let i = 0; i < 3; i++) s += `<rect x="${470 + i * 170}" y="${1180}" width="120" height="140" rx="10" fill="#c9a26b" stroke="${INK}" stroke-width="5"/>` + W.T('READY', 530 + i * 170, 1265, 26, INK, { mono: 1, w: 700, ls: 0 });
  // they walk past the queue and grab bags
  [2, 3, 4].forEach((pi, i) => {
    const x = S.tw(t, ACROSS + i * .15, ACROSS + .9 + i * .15, -200 - i * 160, 520 + i * 170);
    s += Ch.person(x, G + 40, t + i * .3, { ...ppl[pi], pose: t > ACROSS + .9 + i * .15 ? 'thumbs' : 'walk', mood: 'happy', s: .78 });
  });
  if (t > 9.0) s += W.pop(720, 1000, eb(seg(t, 9.0, 9.3)), `<g transform="rotate(-5 720 1000)"><rect x="520" y="940" width="400" height="110" rx="18" fill="${C.green}" stroke="${INK}" stroke-width="6"/>` + W.T('Collected ✓', 720, 1015, 56, '#fff') + `</g>`);
  // our owner peeks in from the left, jaw drops
  if (t > 9.2) {
    const shock = t > 9.45;
    s += Ch.person(S.tw(t, 9.2, 9.45, -150, 170), G + 60, t, { ...owner, pose: shock ? 'panic' : 'walk', mood: shock ? 'scream' : 'tired', sweat: true, s: .9 });
    if (shock) s += Ch.bubble(230, 800, 'They ordered|over THERE?!', seg(t, 9.5, 9.7), { tail: -40, size: 42 });
  }
  s += S.head(t, ACROSS + .05, 'They ordered ahead… | from the café | *across* *the* *road.*', { col: INK, acc: C.red, size: 84, y: 190 });
  return s;
}

// ---------- 10.15–14.0 PAYOFF: her own order-ahead page ----------
function orderPage(t, x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="820" fill="#fffaf2"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="96" fill="${INK}"/>` + W.T('Your Café', x + 28, y + 62, 38, '#fff', { a: 'start' }) + W.T('Order ahead', x + w - 28, y + 60, 26, C.peach, { a: 'end', mono: 1, w: 700, ls: 0 });
  const items = [['Flat white', 10.7], ['Bacon roll', 11.1], ['Croissant', 11.5]];
  items.forEach(([n, a], i) => {
    const yy = y + 130 + i * 120, on = t > a;
    s += `<rect x="${x + 24}" y="${yy}" width="${w - 48}" height="100" rx="22" fill="#fff" stroke="${on ? C.green : '#e2ddd8'}" stroke-width="4"/>` + W.T(n, x + 50, yy + 62, 36, INK, { a: 'start', w: 800, ls: 0 });
    s += `<circle cx="${x + w - 80}" cy="${yy + 50}" r="30" fill="${on ? C.green : '#e2ddd8'}"/>` + W.T(on ? '✓' : '+', x + w - 80, yy + 62, 36, '#fff');
  });
  s += W.T('Collect at', x + 28, y + 520, 26, '#8a847f', { a: 'start', mono: 1, w: 700, ls: 1 });
  const picked = t > 11.9;
  ['8:15', '8:30', '8:45'].forEach((sl, i) => {
    const bw = (w - 80) / 3, cx = x + 28 + i * (bw + 12), on = picked && i === 1;
    s += `<rect x="${f(cx)}" y="${y + 540}" width="${f(bw)}" height="80" rx="20" fill="${on ? C.red : '#fff'}" stroke="${on ? C.red : '#e2ddd8'}" stroke-width="4"/>` + W.T(sl, cx + bw / 2, y + 593, 34, on ? '#fff' : INK, { w: 800, ls: 0 });
  });
  if (t > 12.5) s += W.pop(x + w / 2, y + 700, eb(seg(t, 12.5, 12.75)), `<rect x="${x + 40}" y="${y + 655}" width="${w - 80}" height="90" rx="45" fill="${C.green}"/>` + W.T('Ready at 8:30 ✓ Skip the queue', x + w / 2, y + 713, 32, '#fff', { w: 900, ls: 0 }));
  return s;
}
function payoff(t) {
  let s = street(t) + `<rect width="1080" height="1920" fill="${INK}" opacity=".78"/>`;
  s += W.phone(330, 430, 700, 1000, orderPage(t, 352, 494, 656), { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  s += M.ripple(352 + 28 + (656 - 80) / 3 + 12 + (656 - 80) / 6, 494 + 580, t, 11.9);
  if (t > 12.55) s += confetti(680, 1200, 12.6, t, 24);
  if (t > 12.9) s += W.pop(200, 1300, eb(seg(t, 12.9, 13.2)), `<circle cx="200" cy="1300" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(200, 1310, t, { ...owner, mood: 'happy', s: .9 }));
  if (t > 13.25) s += Ch.bubble(220, 1110, 'Free check?', seg(t, 13.25, 13.45), { tail: 0, size: 52, fill: C.peach });
  s += S.head(t, PAY + .1, 'Now her regulars | order ahead… | *and* *skip* *the* *queue.*', { col: '#fff', acc: C.peach, size: 80, y: 170 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < ACROSS ? turn(t) : t < PAY ? across(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, ACROSS, '#bfe3f2', 0.4) + S.wipe(t, PAY, C.red, 0.45);
    s += S.endOnly(t, END, 'dark', 'Comment ORDER', 'free check · no sales call');
    return s;
  },
};
