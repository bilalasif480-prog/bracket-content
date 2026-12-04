// REHOOK · SALON NO-SHOWS · "Her 2 o'clock never turned up… and neither did her 4."
// Hook (empty chair, clock ticking) → story (paper booking diary: two no-shows, "So sorry, totally forgot x") →
// real turn ~6 s ("They didn't mean to.") → the night before, on the sofa: nothing reminded them →
// payoff: a reminder text goes out the day before, client replies C → "Confirmed ✓", chair full → Comment REMIND.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 14.0;
const STORY = 3.3, SOFA = 6.1, PAY = 10.15;
const G = 1480;

const owner = { female: true, hair: 'bun', hairCol: HAIR.black, skin: SKIN[3], top: '#2a9d8f', bottom: '#2f3a4a', acc: { earrings: 1, apron: INK }, blinkPh: .5 };
const cl = { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: '#e05a9a', bottom: '#4a4a4a', blinkPh: 1.3 };

function salonRoom(t) {
  let s = W.room(t, { wall: '#e9f2ee', floor: '#cdbfae', pattern: 'stripes', pcol: 'rgba(255,255,255,.4)', fy: G - 40 });
  // two empty chairs + mirrors
  for (const x of [330, 760]) {
    s += `<rect x="${x - 150}" y="600" width="300" height="420" rx="150" fill="#f4fbfd" stroke="#2a9d8f" stroke-width="14"/>`;
    s += `<rect x="${x - 95}" y="1150" width="190" height="40" rx="16" fill="${INK}"/><rect x="${x - 85}" y="1040" width="170" height="120" rx="30" fill="#3d3a38"/><rect x="${x - 18}" y="1190" width="36" height="200" fill="#9aa3ad"/><rect x="${x - 100}" y="1390" width="200" height="22" rx="11" fill="#9aa3ad"/>`;
  }
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = salonRoom(t);
  s += W.clockWall(975, 560, 62, t * 3, 6);
  s += Ch.person(545, G + 20, t, { ...owner, pose: t < 1.6 ? 'idle' : 'shrug', mood: t < 1.6 ? 'tired' : 'grumpy', s: .9 });
  ['2:00', '4:00'].forEach((tm, i) => {
    const a = .6 + i * 1.1; if (t < a) return;
    const x = i ? 760 : 330;
    s += W.pop(x, 820, eb(seg(t, a, a + .3)), `<rect x="${x - 110}" y="770" width="220" height="100" rx="24" fill="${C.red}"/>` + W.T(tm, x, 838, 54, '#fff', { ls: 0 }));
  });
  if (t > .3) s += W.pop(545, 1610, eb(seg(t, .3, .6)), `<rect x="305" y="1565" width="480" height="90" rx="45" fill="${INK}"/>` + W.T('Booked by DM', 545, 1625, 40, '#fff', { ls: 0 }));
  s += S.head(t, -2, 'Her 2 o’clock | never turned up… | and *neither* *did* *her* *4.*', { col: INK, acc: C.red, size: 84, y: 150 });
  return s;
}

// ---------- 3.3–6.1 STORY: the paper diary ----------
const ROWS = [
  ['10:00', 'Cut & blow-dry', 'ok'], ['12:00', 'Colour', 'ok'], ['2:00', 'Balayage', 'x'], ['4:00', 'Cut & colour', 'x'],
];
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  // open diary
  const k = eb(seg(lt, 0, .35));
  let d = `<rect x="110" y="560" width="860" height="900" rx="26" fill="#fffaf0" stroke="${INK}" stroke-width="8"/><rect x="530" y="560" width="20" height="900" fill="#e6dccb"/>`;
  d += W.T('SATURDAY', 320, 650, 46, INK, { ls: 2 }) + W.T('Booked by DM', 760, 650, 34, '#8a7f73', { w: 800, ls: 0 });
  ROWS.forEach(([tm, what, st], i) => {
    const y = 760 + i * 160;
    d += `<path d="M150 ${y + 70} H930" stroke="#e6dccb" stroke-width="4"/>` + W.T(tm, 240, y + 40, 40, INK, { mono: 1, w: 700, ls: 0 }) + W.T(what, 340, y + 40, 40, INK, { a: 'start', w: 800, ls: -.5 });
    const a = .3 + i * .3; if (lt < a) return;
    const kk = eb(seg(lt, a, a + .3));
    d += st === 'ok'
      ? W.pop(880, y + 26, kk, `<circle cx="880" cy="${y + 26}" r="30" fill="${C.green}"/><path d="M866 ${y + 26} l10 11 l20 -22" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>`)
      : W.pop(800, y + 26, kk, `<rect x="690" y="${y - 8}" width="230" height="66" rx="33" fill="${C.red}"/>` + W.T('NO-SHOW', 805, y + 40, 32, '#fff', { ls: 1 }));
  });
  s += W.pop(540, 1010, k, d);
  // her phone: the apology DM
  if (lt > 1.6) s += W.pop(780, 1560, eb(seg(lt, 1.6, 1.9)), `<rect x="470" y="1500" width="560" height="110" rx="40" fill="#ece9e6" stroke="${INK}" stroke-width="5"/>` + W.T('So sorry, totally forgot x', 750, 1570, 34, INK, { w: 800, ls: -.5 }));
  s += `<circle cx="190" cy="1590" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(190, 1600, t, { ...owner, mood: 'sad', s: .9 });
  s += S.head(t, STORY + .05, 'Two empty chairs. | *Two* *lost* *hours.*', { col: INK, acc: C.red, size: 90, y: 200 });
  return s;
}

// ---------- 6.1–8.0 TURN ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = 0; i < 26; i++) s += `<circle cx="${(i * 197) % 1080}" cy="${(i * 331) % 1920}" r="${3 + (i % 3)}" fill="#fff" opacity="${f(.25 + .2 * Math.sin(t * 3 + i))}"/>`;
  const k = eb(seg(lt, 0, .35));
  s += `<g opacity="${f(clamp(k * 2))}" transform="translate(540 700) scale(${f(.6 + .4 * k)}) translate(-540 -700)">` + W.T('They didn’t', 540, 640, 120, '#fff', { ls: -4 }) + W.T('mean to.', 540, 790, 140, C.peach, { ls: -4 }) + `</g>`;
  if (lt > .8) s += W.pop(540, 1200, eb(seg(lt, .8, 1.1)), `<circle cx="540" cy="1200" r="150" fill="#3d3552" stroke="#fff" stroke-width="6"/>` + Ch.head(540, 1215, t, { ...cl, mood: 'smile', s: 1.1 }));
  if (lt > 1.2) s += Ch.bubble(760, 1000, 'Saturday?|What’s Saturday?', seg(lt, 1.2, 1.4), { tail: 0, size: 40 });
  return s;
}

// ---------- 8.0–10.15 SOFA: the night before, nothing reminds her ----------
function sofa(t) {
  const lt = t - SOFA;
  let s = `<rect width="1080" height="1920" fill="#2d3a5c"/>` + W.windowNight(720, 520, 260, 320, t);
  s += `<rect y="${G - 20}" width="1080" height="460" fill="#5b4a6e"/>`;
  s += `<rect x="120" y="1080" width="700" height="140" rx="40" fill="#c2577a"/><rect x="100" y="1180" width="740" height="200" rx="40" fill="#a8456a"/><rect x="140" y="1380" width="30" height="80" fill="${INK}"/><rect x="770" y="1380" width="30" height="80" fill="${INK}"/>`;
  s += Ch.person(470, 1400, t, { ...cl, pose: 'sit', mood: 'smile', s: .95 });
  // her phone: scrolling, no reminder
  s += `<g transform="translate(560 1060)"><rect x="0" y="0" width="70" height="120" rx="12" fill="${INK}"/><rect x="7" y="10" width="56" height="96" rx="6" fill="#bfe3f2"/></g>`;
  // empty notification card
  if (lt > 2.6) s += W.pop(380, 640, eb(seg(lt, 2.6, 2.9)), `<rect x="90" y="565" width="580" height="150" rx="36" fill="#fff" opacity=".95"/>` + W.T('Notifications', 380, 625, 34, '#8a7f73', { w: 800, ls: 0 }) + W.T('Nothing new', 380, 680, 44, INK, { ls: -1 }));
  if (lt > 2.2) s += Ch.bubble(250, 840, 'Saturday?|What’s Saturday?', seg(lt, 2.2, 2.4), { tail: 0, size: 40 });
  s += lt < 2.0 ? S.head(t, SOFA + .05, 'She didn’t | *mean* *to.*', { col: '#fff', acc: C.peach, size: 88, y: 200 })
             : S.head(t, SOFA + 2.0, 'The night before… | *nothing* *reminded* *her.*', { col: '#fff', acc: C.peach, size: 84, y: 200 });
  return s;
}

// ---------- 10.15–14.0 PAYOFF: reminder the day before ----------
function payoff(t) {
  let s = salonRoom(t) + `<rect width="1080" height="1920" fill="${INK}" opacity=".78"/>`;
  let inner = `<rect x="350" y="490" width="660" height="110" fill="#f6f4f2"/>` + W.T('Your Salon', 680, 560, 40, INK, { ls: -.5 });
  inner += W.msgs(t, 380, 650, 600, [
    { at: 10.6, text: 'Reminder: Sat 2pm' },
    { at: 10.9, text: 'Reply C to confirm' },
    { at: 11.5, text: 'C', out: true },
    { at: 11.9, text: 'Confirmed ✓ See you then!' },
  ], { size: 34, gap: 100, outCol: '#2a9d8f' });
  s += W.phone(330, 420, 700, 900, inner, { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  if (t > 12.3) s += W.pop(540, 1480, eb(seg(t, 12.3, 12.6)), `<rect x="200" y="1420" width="680" height="120" rx="60" fill="${C.green}"/>` + W.T('Sat 2:00 · chair full ✓', 540, 1500, 46, '#fff', { ls: 0 }));
  if (t > 12.5) s += confetti(540, 1100, 12.55, t, 24);
  if (t > 12.7) s += W.pop(190, 1690, eb(seg(t, 12.7, 13.0)), `<circle cx="190" cy="1690" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(190, 1700, t, { ...owner, mood: 'happy', s: .9 }));
  if (t > 13.2) s += Ch.bubble(420, 1700, 'Free check?', seg(t, 13.2, 13.4), { tail: 0, size: 50, fill: C.peach });
  s += S.head(t, PAY + .1, 'Now a reminder goes out | the day before… | *and* *the* *chair’s* *full.*', { col: '#fff', acc: C.peach, size: 76, y: 140 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < SOFA ? story(t) : t < PAY ? sofa(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, SOFA, '#2d3a5c', 0.45) + S.wipe(t, PAY, '#2a9d8f', 0.45);
    s += S.endOnly(t, END, 'dark', 'Comment REMIND', 'free check · no sales call');
    return s;
  },
};
