// REHOOK · SALON · LOCAL SEO (Google Maps) · "A new client stood outside her salon… and booked one a mile down the road."
// Hook: new client outside the salon, phone in hand, walks off → story: "hair salon near me" list without her salon →
// real turn ~6 s: her own Google listing (no photos, no hours, labelled "Shop") → Google didn't even know she was a salon →
// payoff: listing fixed (Hair salon, hours, photos, review replies), she shows up, the client walks in → Comment MAP.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 14.0;
const STORY = 3.3, TURN = 6.1, PAY = 10.15;
const G = 1500;

const owner = { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[4], top: '#2a9d8f', bottom: '#2f3a4a', acc: { earrings: 1, apron: INK }, blinkPh: .3 };
const client = { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: '#e05a9a', bottom: '#3d3a38', blinkPh: 1.1 };

function street(t, o = {}) {
  let s = `<rect width="1080" height="1920" fill="#cfe9f5"/>` + W.cloud(880, 520, .7, '#fff');
  // salon front
  s += `<rect x="60" y="640" width="620" height="${G - 640}" fill="#f7e1ea"/><rect x="50" y="610" width="640" height="44" rx="10" fill="${INK}"/>`;
  s += W.sign(370, 720, 520, 78, 'YOUR SALON', { bg: '#2a9d8f', size: 36, ls: 2 });
  s += `<rect x="100" y="800" width="380" height="330" rx="12" fill="#e8f6fb" stroke="${INK}" stroke-width="6"/>`;
  // empty chair seen through the window
  s += `<rect x="215" y="980" width="150" height="70" rx="26" fill="#3d3a38"/><rect x="225" y="1050" width="130" height="24" rx="10" fill="${INK}"/><rect x="280" y="1074" width="20" height="50" fill="#9aa3ad"/>`;
  s += `<rect x="520" y="1180" width="130" height="${G - 1180}" rx="8" fill="#7a4b2f"/>` + (o.open ? `<rect x="520" y="1180" width="40" height="${G - 1180}" fill="#5a3520"/>` : '');
  s += `<rect y="${G - 20}" width="1080" height="440" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  return s;
}
function resultRow(x, y, w, name, sub, o = {}) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="130" rx="22" fill="${o.hi ? '#e9f7ee' : '#fff'}" stroke="${o.hi ? C.green : '#e2ddd8'}" stroke-width="${o.hi ? 5 : 3}"/>`;
  g += `<rect x="${x + 18}" y="${y + 16}" width="98" height="98" rx="16" fill="${o.ph || '#e9c9d6'}"/><circle cx="${x + 67}" cy="${y + 58}" r="22" fill="#fff" opacity=".7"/><rect x="${x + 42}" y="${y + 82}" width="50" height="18" rx="9" fill="#fff" opacity=".7"/>`;
  g += W.T(name, x + 136, y + 54, 34, INK, { a: 'start', w: 800, ls: -.5 }) + W.T(sub, x + 136, y + 98, 25, o.subCol || '#5f6368', { a: 'start', mono: 1, w: 700, ls: 0 });
  return g;
}

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = street(t);
  s += Ch.head(290, 950, t, { ...owner, mood: t > 2.3 ? 'shock' : 'smile', s: .8 });
  if (t > 2.4) s += Ch.bubble(290, 820, 'I’m RIGHT here!', seg(t, 2.4, 2.6), { tail: 0, size: 38 });
  // client: looks at phone outside the door, then walks off to the right
  const x = t < 1.7 ? 820 : S.tw(t, 1.7, 3.3, 820, 1250, k => k);
  s += Ch.person(x, G + 30, t, { ...client, pose: t < 1.7 ? 'phoneIdle' : 'phone', mood: 'smile', s: .9 });
  if (t > .5 && t < 1.9) s += W.pop(820, 880, eb(seg(t, .5, .8)), `<rect x="640" y="810" width="360" height="140" rx="26" fill="#fff" stroke="${INK}" stroke-width="5"/>` +
    W.T('hair salon near me', 820, 860, 28, '#5f6368', { mono: 1, w: 700, ls: 0 }) + `<path d="M682 885 q-18 0 -18 18 c0 16 18 34 18 34 s18 -18 18 -34 q0 -18 -18 -18z" fill="${C.red}"/>` + W.T('Salon · 1 mile', 850, 925, 34, INK, { ls: -.5 }));
  s += S.head(t, -2, 'A new client stood | outside her salon… | and booked one | *a* *mile* *down* *the* *road.*', { col: INK, acc: C.red, size: 74, y: 130 });
  return s;
}

// ---------- 3.3–6.1 STORY: the search results ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  let inner = `<rect x="352" y="474" width="656" height="160" fill="#e6efe9"/>`;
  // simple map with 3 far pins
  for (let i = 0; i < 6; i++) inner += `<path d="M352 ${494 + i * 26} H1008" stroke="#fff" stroke-width="6" opacity=".7"/>`;
  [[460, 540], [720, 520], [900, 590]].forEach(([px, py], i) => { if (lt > .3 + i * .2) inner += `<path d="M${px} ${py - 30} q-16 0 -16 16 c0 14 16 30 16 30 s16 -16 16 -30 q0 -16 -16 -16z" fill="${C.red}"/>`; });
  inner += `<rect x="372" y="654" width="616" height="70" rx="35" fill="#f1f3f4"/>` + W.T('hair salon near me', 410, 700, 30, INK, { a: 'start', w: 800, ls: 0 });
  const rows = [['Salon on the High St', '★ 4.7 · 1 mile · Open'], ['City Hair Studio', '★ 4.6 · 1.3 miles · Open'], ['The Colour Bar', '★ 4.8 · 1.6 miles · Open']];
  rows.forEach(([n, sub], i) => { const a = .4 + i * .3; if (lt > a) inner += W.pop(680, 810 + i * 150, eb(seg(lt, a, a + .3)), resultRow(372, 745 + i * 150, 616, n, sub)); });
  s += W.phone(330, 410, 700, 1020, inner, { k: eb(seg(lt, 0, .3)), demo: false });
  if (lt > 1.5) s += W.pop(680, 1490, eb(seg(lt, 1.5, 1.8)), `<rect x="380" y="1440" width="600" height="100" rx="50" fill="${C.red}"/>` + W.T('Your Salon: not there', 680, 1505, 40, '#fff', { ls: 0 }));
  s += `<circle cx="180" cy="1660" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(180, 1670, t, { ...owner, mood: 'sad', s: .95 });
  s += S.head(t, STORY + .05, 'Her salon | *wasn’t* *on* *the* *list.*', { col: INK, acc: C.red, size: 92, y: 170 });
  return s;
}

// ---------- 6.1–10.15 TURN: her own Google listing ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="#fff4dc"/>`;
  // owner at the counter, phone up, checking her own listing
  s += Ch.person(220, G + 60, t, { ...owner, pose: 'phoneIdle', mood: lt > 1.2 ? 'shock' : 'tired', s: 1 });
  let card = `<rect x="420" y="560" width="600" height="860" rx="36" fill="#fff" stroke="${INK}" stroke-width="7"/>`;
  card += `<rect x="420" y="560" width="600" height="220" rx="36" fill="#d9d4cf"/><rect x="420" y="740" width="600" height="40" fill="#d9d4cf"/>` + W.T('No photos', 720, 690, 40, '#8a7f73', { ls: 0 });
  card += W.T('Your Salon', 460, 850, 52, INK, { a: 'start', ls: -1.5 });
  const items = [['Shop', 'Category', 'x'], ['Hours not added', 'Opening times', 'x'], ['2 reviews · no replies', 'Reviews', 'x']];
  items.forEach(([v, k, st], i) => {
    const a = .5 + i * .45, y = 930 + i * 150;
    card += W.T(k, 460, y, 28, '#8a7f73', { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T(v, 460, y + 52, 40, INK, { a: 'start', w: 800, ls: -.5 });
    if (lt > a) card += W.pop(960, y + 20, eb(seg(lt, a, a + .3)), `<circle cx="960" cy="${y + 20}" r="34" fill="${C.red}"/><path d="M946 ${y + 6} l28 28 M974 ${y + 6} l-28 28" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`);
  });
  s += W.pop(720, 990, eb(seg(lt, 0, .35)), card);
  if (lt > 2.4) s += Ch.bubble(240, 820, 'It says SHOP?!', seg(lt, 2.4, 2.6), { tail: 0, size: 42 });
  s += lt < 2.0
    ? S.head(t, TURN + .05, 'She opened her | own Google listing…', { col: INK, acc: C.red, size: 84, y: 170 })
    : S.head(t, TURN + 2.0, 'Google *didn’t* | *even* *know* she | was a salon.', { col: INK, acc: C.red, size: 84, y: 150 });
  return s;
}

// ---------- 10.15–14.0 PAYOFF: listing fixed, she shows up, client walks in ----------
function payoff(t) {
  let s = street(t, { open: t > 12.6 }) + `<rect width="1080" height="1920" fill="${INK}" opacity="${t < 12.4 ? .78 : 0}"/>`;
  if (t < 12.4) {
    let inner = `<rect x="352" y="474" width="656" height="120" fill="#f6f4f2"/>` + W.T('hair salon near me', 680, 545, 32, INK, { mono: 1, w: 700, ls: 0 });
    inner += resultRow(372, 620, 616, 'Your Salon', 'Hair salon · Open now', { hi: 1, subCol: '#188038', ph: '#f2b8cc' });
    ['Hair salon ✓', 'Opening hours ✓', 'Photos ✓', 'Replies to reviews ✓'].forEach((txt, i) => {
      const a = 10.7 + i * .3; if (t < a) return;
      inner += W.pop(680, 830 + i * 92, eb(seg(t, a, a + .25)), `<rect x="400" y="${792 + i * 92}" width="560" height="74" rx="37" fill="${C.green}"/>` + W.T(txt, 680, 840 + i * 92, 34, '#fff', { ls: 0 }));
    });
    s += W.phone(330, 410, 700, 900, inner, { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  } else {
    // the client turns round and walks in
    const x = S.tw(t, 12.4, 13.2, 900, 600, k => k);
    s += Ch.person(x, G + 30, t, { ...client, pose: t < 13.2 ? 'walk' : 'idle', mood: 'smile', s: .9, dir: -1 });
    s += Ch.head(290, 950, t, { ...owner, mood: 'happy', s: .8 });
    if (t > 13.0) s += confetti(540, 900, 13.05, t, 22);
    if (t > 13.3) s += Ch.bubble(300, 820, 'Free check?', seg(t, 13.3, 13.5), { tail: 0, size: 46, fill: C.peach });
  }
  s += S.head(t, PAY + .1, 'Now she shows up… | *and* *the* *client* *walks* *in.*', t < 12.4 ? { col: '#fff', acc: C.peach, size: 80, y: 150 } : { col: INK, acc: C.red, size: 80, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < PAY ? turn(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, TURN, '#ffc94a', 0.45) + S.wipe(t, PAY, '#2a9d8f', 0.45);
    s += S.endOnly(t, END, 'dark', 'Comment MAP', 'free check · no sales call');
    return s;
  },
};
