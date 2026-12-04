// REHOOK · TRADES · "He lost four jobs today… with both hands under a sink."
// Hook (0 s) → story (missed calls) → real turn ~6 s ("Not one of them left a voicemail") →
// they rang the next plumber → payoff: an assistant answers + books while his hands are full → Comment CALLS.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 14.0;
const STORY = 3.3, TURN = 6.1, STREET = 8.0, PAY = 10.15;
const G = 1480;

const plumber = { hair: 'short', hairCol: HAIR.dark, skin: SKIN[2], top: '#2f6fb3', bottom: '#2f6fb3', acc: { cap: '#ec3013', beard: 1 }, blinkPh: .4 };
const cust = [
  { female: true, hair: 'bun', hairCol: HAIR.blond, skin: SKIN[0], top: '#e05a9a', bottom: '#2f3a4a', blinkPh: .2 },
  { hair: 'short', hairCol: HAIR.black, skin: SKIN[4], top: C.gold, bottom: '#4a4a4a', collar: 1, blinkPh: .9 },
  { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[3], top: '#3f9a5c', bottom: '#2f3a4a', blinkPh: 1.4 },
  { hair: 'short', hairCol: HAIR.ginger, skin: SKIN[1], top: '#8e7cc3', bottom: '#2f3a4a', blinkPh: 1.9 },
];

// ---------- kitchen: plumber on his back under the sink ----------
function kitchen(t) {
  let s = W.room(t, { wall: '#e9f1f4', floor: '#c9b79f', pattern: 'tiles', pcol: 'rgba(0,0,0,.06)', fy: G - 40 });
  s += W.clockWall(900, 700, 70, t, .2);
  // sink unit
  s += `<rect x="300" y="900" width="560" height="40" rx="10" fill="#9aa3ad"/><rect x="320" y="940" width="520" height="500" rx="8" fill="#f3efe9" stroke="${INK}" stroke-width="6"/>`;
  s += `<rect x="330" y="950" width="200" height="480" fill="#3a3735"/>`; // open cupboard door gap
  s += `<path d="M640 900 V820 Q640 790 680 790 H720" stroke="#9aa3ad" stroke-width="18" fill="none" stroke-linecap="round"/>`;
  // pipe under the sink, spraying
  s += `<path d="M430 950 V1080 H500" stroke="#c0c6cc" stroke-width="22" fill="none"/>`;
  for (let i = 0; i < 9; i++) { const a = (t * 3 + i / 9) % 1, ang = -1.2 + i * .28; s += `<circle cx="${f(500 + Math.cos(ang) * a * 170)}" cy="${f(1080 + Math.sin(ang) * a * 140 + a * a * 120)}" r="${f(9 - a * 5)}" fill="#7cc4ff" opacity="${f(1 - a)}"/>`; }
  // legs sticking out from the cupboard (body inside)
  s += `<rect x="380" y="1380" width="420" height="60" rx="26" fill="${plumber.bottom}"/><rect x="380" y="1310" width="330" height="70" rx="30" fill="${plumber.bottom}" transform="rotate(-8 380 1340)"/>`;
  s += `<ellipse cx="820" cy="1412" rx="40" ry="22" fill="${INK}"/><ellipse cx="730" cy="1312" rx="40" ry="22" fill="${INK}"/>`;
  // toolbox
  s += `<rect x="860" y="1340" width="180" height="100" rx="12" fill="${C.red}" stroke="${INK}" stroke-width="6"/><path d="M910 1340 v-28 h80 v28" stroke="${INK}" stroke-width="8" fill="none"/>`;
  return s;
}
const RING = [0.1, 0.9, 1.7, 2.5];
function floorPhone(t, n) {
  const b = RING.some(a => t >= a && t < a + .5);
  const jx = b ? Math.sin(t * 90) * 7 : 0;
  let s = `<g transform="translate(${f(220 + jx)} 1410) rotate(${f(b ? Math.sin(t * 70) * 4 : 0)})"><rect x="-70" y="-26" width="140" height="48" rx="10" fill="${INK}"/><rect x="-62" y="-20" width="124" height="36" rx="6" fill="${b ? '#bfe3f2' : '#5a6470'}"/></g>`;
  if (b) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) s += `<path d="M${f(220 + sd * (100 + i * 22))} ${1380 + i * 12} q${sd * 12} 14 0 28" stroke="${C.red}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${f(.9 - i * .25)}"/>`;
  if (n > 0) s += Ch.notifBadge(285, 1360, String(n), 1);
  return s;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = kitchen(t);
  const n = RING.filter(a => t >= a).length;
  s += floorPhone(t, n);
  RING.forEach(a => s += Ch.impact(220, 1230, seg(t, a, a + .5), 'RING', { r: 72, fill: '#fff', stroke: INK, col: C.red }));
  if (t > 2.6) s += Ch.bubble(600, 1180, 'Not now!', seg(t, 2.6, 2.8), { tail: -30, size: 46 });
  s += S.head(t, -2, 'He lost *four* *jobs* today… | with both hands | under a sink.', { col: INK, acc: C.red, size: 84, y: 190 });
  return s;
}

// ---------- 3.3–6.1 STORY: missed calls ----------
const CALLS = [3.6, 4.2, 4.8, 5.4];
const TIMES = ['9:14 AM', '9:32 AM', '10:05 AM', '10:41 AM'];
function callList(t, x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="820" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="96" fill="${INK}"/>` + W.T('Recent calls', x + 30, y + 62, 38, '#fff', { a: 'start' });
  CALLS.forEach((a, i) => {
    if (t < a) return;
    const k = eb(seg(t, a, a + .3)), yy = y + 130 + i * 160;
    let g = `<rect x="${x + 20}" y="${yy}" width="${w - 40}" height="136" rx="24" fill="#fdf1ef" stroke="#f3cfc8" stroke-width="4"/>`;
    g += `<circle cx="${x + 90}" cy="${yy + 68}" r="40" fill="${C.red}"/><path d="M${x + 72} ${yy + 54} l36 28 m0 -28 l-36 28" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`;
    g += W.T('Missed call', x + 150, yy + 62, 38, C.red, { a: 'start' }) + W.T('New customer · ' + TIMES[i], x + 150, yy + 106, 26, '#8a847f', { a: 'start', mono: 1, w: 700, ls: 0 });
    s += W.pop(x + w / 2, yy + 68, k, g);
  });
  return s;
}
function story(t) {
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  s += W.phone(330, 520, 700, 1000, callList(t, 352, 584, 656), { k: eb(seg(t, STORY + .05, STORY + .35)), demo: false });
  CALLS.forEach((a, i) => {
    if (t < a) return;
    const k = eb(seg(t, a, a + .3)), y = 700 + i * 200;
    s += W.pop(170, y, k, `<circle cx="170" cy="${y}" r="88" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(170, y + 8, t, { ...cust[i], mood: 'grumpy', s: .85 }) + `<rect x="232" y="${y - 10}" width="40" height="70" rx="8" fill="${INK}"/>`);
  });
  s += S.head(t, STORY + .05, 'Ring. Ring. Ring. | *Missed.*', { col: INK, acc: C.red, size: 92, y: 190 });
  return s;
}

// ---------- 6.1–8.0 TURN (a real story turn, no clickbait) ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = -4; i < 14; i++) { const x = i * 160 + ((t * 120) % 160); s += `<path d="M${f(x)} 0 l-500 1920 h70 l500 -1920 z" fill="#2c2927"/>`; }
  const k = eb(seg(lt, 0, .35)), sc = .6 + .4 * k;
  s += `<g transform="translate(540 560) scale(${f(sc)}) translate(-540 -560)" opacity="${f(clamp(k * 2))}">`;
  s += W.T('Not one of them', 540, 500, 100, '#fff', { ls: -4 }) + W.T('left a voicemail.', 540, 630, 104, C.peach, { ls: -4 }) + `</g>`;
  // voicemail screen: 0 new
  const k2 = eb(seg(lt, .5, .8));
  s += W.pop(540, 980, k2, `<rect x="250" y="860" width="580" height="240" rx="40" fill="#fff"/><circle cx="380" cy="980" r="40" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="480" cy="980" r="40" fill="none" stroke="${INK}" stroke-width="10"/><path d="M380 1020 H480" stroke="${INK}" stroke-width="10"/>` + W.T('0 new', 650, 1000, 60, C.red));
  // three customers with phones: already dialling someone else
  [0, 1, 2].forEach(i => {
    if (lt < .9 + i * .2) return;
    const x = 230 + i * 310, kk = eb(seg(lt, .9 + i * .2, 1.15 + i * .2));
    s += W.pop(x, 1400, kk, `<circle cx="${x}" cy="1400" r="120" fill="#3d3552" stroke="#fff" stroke-width="6"/>` + Ch.head(x, 1408, t, { ...cust[i], mood: 'smile', s: .95 }) + `<rect x="${x + 64}" y="1380" width="44" height="80" rx="9" fill="${INK}"/><rect x="${x + 70}" y="1388" width="32" height="60" rx="5" fill="#bfe3f2"/>`);
    s += W.T('Calling…', x, 1580, 34, C.peach, { op: kk });
  });
  return s;
}

// ---------- 8.0–10.15 STREET: the next plumber got the job ----------
function van(x, y, label, col, s0 = 1) {
  return `<g transform="translate(${f(x)} ${y}) scale(${s0})"><rect x="-230" y="-200" width="380" height="200" rx="24" fill="${col}" stroke="${INK}" stroke-width="7"/><path d="M150 -150 H210 Q240 -150 250 -110 L262 -40 V0 H150 Z" fill="${col}" stroke="${INK}" stroke-width="7"/><rect x="165" y="-135" width="60" height="60" rx="8" fill="#bfe3f2" stroke="${INK}" stroke-width="5"/>` + W.T(label, -40, -90, 40, '#fff', { ls: 1 }) + `<circle cx="-140" cy="4" r="44" fill="${INK}"/><circle cx="-140" cy="4" r="18" fill="#9aa3ad"/><circle cx="170" cy="4" r="44" fill="${INK}"/><circle cx="170" cy="4" r="18" fill="#9aa3ad"/></g>`;
}
function street(t) {
  let s = `<rect width="1080" height="1920" fill="#bfe3f2"/>` + W.cloud(830, 520, .8, '#fff') + W.cloud(180, 600, .6, '#fff');
  // a customer's house
  s += `<rect x="560" y="760" width="460" height="700" fill="#f0d9b5" stroke="${INK}" stroke-width="6"/><path d="M530 770 L790 560 L1050 770 Z" fill="#a8574a" stroke="${INK}" stroke-width="6"/><rect x="740" y="1170" width="130" height="290" rx="8" fill="#7a4b2f"/><rect x="620" y="880" width="130" height="130" fill="#e8f6fb" stroke="${INK}" stroke-width="5"/><rect x="870" y="880" width="130" height="130" fill="#e8f6fb" stroke="${INK}" stroke-width="5"/>`;
  s += `<rect y="${G - 20}" width="1080" height="460" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  // the other van rolls in
  const vx = S.tw(t, STREET, STREET + .7, 1400, 640);
  s += van(vx, G + 120, 'NEXT PLUMBER', '#3f9a5c', .95);
  // the customer at her door with a thumbs-up
  s += Ch.person(805, G - 25, t, { ...cust[0], pose: t > 8.9 ? 'thumbs' : 'phoneIdle', mood: t > 8.9 ? 'happy' : 'smile', s: .8 });
  if (t > 9.0) s += W.pop(800, 1050, eb(seg(t, 9.0, 9.3)), `<g transform="rotate(-6 800 1050)"><rect x="630" y="990" width="340" height="110" rx="18" fill="${C.green}" stroke="${INK}" stroke-width="6"/>` + W.T('BOOKED ✓', 800, 1065, 56, '#fff') + `</g>`);
  // our plumber walks in, soaked, finally checks his phone… too late
  if (t > 9.1) {
    const px = S.tw(t, 9.1, 9.45, -150, 230);
    const shock = t > 9.45;
    s += Ch.person(px, G + 60, t, { ...plumber, pose: shock ? 'panic' : 'phone', mood: shock ? 'scream' : 'tired', hairUp: 0, sweat: true, look: [1, 0], s: .95 });
    if (shock) s += Ch.bubble(270, 820, '4 missed|calls?!', seg(t, 9.5, 9.7), { tail: -40, size: 46 });
    for (let i = 0; i < 5; i++) { const a = (t * 1.6 + i / 5) % 1; s += `<circle cx="${f(px - 60 + i * 30)}" cy="${f(G - 330 + a * 200)}" r="7" fill="#7cc4ff" opacity="${f(1 - a)}"/>`; }
  }
  s += S.head(t, STREET + .05, 'They’d already rung | the *next* *plumber.*', { col: INK, acc: C.red, size: 86, y: 190 });
  return s;
}

// ---------- 10.15–14.0 PAYOFF: an assistant answers while his hands are full ----------
function chatPage(t, x, y, w) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="820" fill="#f6f3ef"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="96" fill="${INK}"/><circle cx="${x + 56}" cy="${y + 48}" r="28" fill="${C.red}"/>` + W.T('Your Plumbing', x + 100, y + 46, 32, '#fff', { a: 'start' }) + W.T('replies in seconds', x + 100, y + 80, 22, '#bfb8b2', { a: 'start', mono: 1, w: 700, ls: 0 });
  const list = [
    { at: 10.6, text: 'Leaking tap. Today?', out: false, time: '10:41 AM' },
    { at: 11.4, text: 'Yes! 3 pm today?', out: true, time: 'Assistant · 10:41 AM' },
    { at: 12.1, text: 'Perfect, thanks!', out: false, time: '10:42 AM' },
  ];
  let yy = y + 140;
  for (const m of list) {
    if (t < m.at) { yy += 170; continue; }
    const k = eb(seg(t, m.at, m.at + .3)), size = 36;
    const tw = Math.min(w - 40, m.text.length * size * .56 + 60), bx = m.out ? x + w - tw - 20 : x + 20;
    let g = `<rect x="${f(bx)}" y="${yy}" width="${f(tw)}" height="86" rx="30" fill="${m.out ? C.green : '#e4e0dc'}"/>` + W.T(m.text, bx + tw / 2, yy + 56, size, m.out ? '#fff' : INK, { w: 800, ls: -.5 });
    g += W.T(m.time, m.out ? bx + tw - 10 : bx + 10, yy + 118, 22, '#8a847f', { a: m.out ? 'end' : 'start', mono: 1, w: 700, ls: 0 });
    s += W.pop(bx + tw / 2, yy + 43, k, g);
    yy += 170;
  }
  if (t > 12.6) s += W.pop(x + w / 2, y + 700, eb(seg(t, 12.6, 12.85)), `<rect x="${x + 40}" y="${y + 655}" width="${w - 80}" height="90" rx="45" fill="${C.green}"/>` + W.T('Booked ✓ · 3 pm today', x + w / 2, y + 714, 38, '#fff', { w: 900, ls: 0 }));
  return s;
}
function payoff(t) {
  let s = kitchen(t);
  s += `<rect width="1080" height="1920" fill="${INK}" opacity=".78"/>`;
  s += W.phone(330, 430, 700, 1000, chatPage(t, 352, 494, 656), { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  if (t > 12.65) s += confetti(680, 1200, 12.7, t, 24);
  // the plumber's hand pops out from under the sink: thumbs up
  if (t > 12.9) s += W.pop(200, 1300, eb(seg(t, 12.9, 13.2)), `<circle cx="200" cy="1300" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(200, 1310, t, { ...plumber, mood: 'happy', s: .9 }));
  if (t > 13.25) s += Ch.bubble(220, 1110, 'Free check?', seg(t, 13.25, 13.45), { tail: 0, size: 52, fill: C.peach });
  s += S.head(t, PAY + .1, 'Now, when his hands | are full, an assistant | *answers* *and* *books.*', { col: '#fff', acc: C.peach, size: 78, y: 170 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < STREET ? turn(t) : t < PAY ? street(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, STREET, '#bfe3f2', 0.4) + S.wipe(t, PAY, C.red, 0.45);
    s += S.endOnly(t, END, 'dark', 'Comment CALLS', 'free check · no sales call');
    return s;
  },
};
