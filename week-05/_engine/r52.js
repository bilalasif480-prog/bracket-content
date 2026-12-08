// WEEK-05 #2 · Wed 9 Dec · SEO (Google Business Profile) + WEBSITES · problem: opening hours wrong / different everywhere (bakery)
// Format: split screen (street on top, his phone below) → full-frame door → turn: three places, three different times →
// he buys elsewhere → payoff: hours match everywhere (+ Christmas hours), the door opens (loops to the opening) → Comment HOURS (spoken).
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

const owner = { female: true, hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[0], top: '#f2c14e', bottom: '#2f3a4a', acc: { apron: '#fff' }, blinkPh: .7 };
const cust = { hair: 'buzz', hairCol: HAIR.dark, skin: SKIN[4], top: '#3a7bd5', bottom: '#3d3a38', acc: { glasses: 1 }, blinkPh: 1.4 };
const SKY = '#cfe9f5';

// bakery front. (x0 = left edge, gy = ground line, sc = scale)
function bakery(x0, gy, o = {}) {
  const w = 620, h = 520, y0 = gy - h;
  let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#f6e3c6"/>`;
  // awning
  for (let i = 0; i < 8; i++) s += `<path d="M${x0 - 20 + i * 82.5} ${y0} h82.5 l-10 70 q-31 22 -62 0 z" fill="${i % 2 ? '#fff' : C.red}"/>`;
  s += W.sign(x0 + w / 2, y0 - 40, 420, 70, o.name || 'YOUR BAKERY', { bg: INK, size: 38, ls: 2 });
  // window with cakes, lights on/off
  const lit = o.lit;
  s += `<rect x="${x0 + 30}" y="${y0 + 110}" width="330" height="260" rx="10" fill="${lit ? '#fff4c8' : '#5a6470'}" stroke="${INK}" stroke-width="7"/>`;
  [[x0 + 110, y0 + 330], [x0 + 200, y0 + 330], [x0 + 290, y0 + 330]].forEach(([cx, cy], i) => s += `<rect x="${cx - 35}" y="${cy - 50}" width="70" height="50" rx="8" fill="${['#e05a9a', '#c98b5f', '#f2c14e'][i]}" opacity="${lit ? 1 : .45}"/><rect x="${cx - 35}" y="${cy - 58}" width="70" height="14" rx="7" fill="#fff" opacity="${lit ? 1 : .45}"/>`);
  // door
  const dx = x0 + 400, dy = y0 + 110, open = o.open || 0;
  s += `<rect x="${dx}" y="${dy}" width="180" height="${h - 110}" fill="${lit ? '#fff4c8' : '#3d3a38'}"/>`;
  s += `<rect x="${dx}" y="${dy}" width="${f(180 * (1 - .75 * open))}" height="${h - 110}" fill="#7a4b2f" stroke="${INK}" stroke-width="6"/>`;
  if (open < .3) {
    s += `<g transform="rotate(${f(o.swing ? Math.sin(o.swing * 14) * 8 * Math.exp(-o.swing * 3) : 0)} ${dx + 90} ${dy + 60})"><path d="M${dx + 60} ${dy + 60} L${dx + 90} ${dy + 30} L${dx + 120} ${dy + 60}" stroke="${INK}" stroke-width="4" fill="none"/>`;
    s += `<rect x="${dx + 20}" y="${dy + 60}" width="140" height="64" rx="8" fill="${lit ? C.green : '#fff'}" stroke="${INK}" stroke-width="4"/>` + W.T(lit ? 'OPEN' : 'CLOSED', dx + 90, dy + 104, lit ? 34 : 28, lit ? '#fff' : C.red, { ls: 1 }) + `</g>`;
  }
  return s;
}
function road(gy, t, moving) {
  let s = `<rect y="${gy}" width="1080" height="70" fill="#9aa3ad"/><rect y="${gy + 70}" width="1080" height="170" fill="#5f6770"/>`;
  for (let i = -1; i < 8; i++) s += `<rect x="${f(i * 180 - (moving ? (t * 700) % 180 : 0))}" y="${gy + 150}" width="100" height="14" rx="7" fill="#fff" opacity=".8"/>`;
  return s;
}
// Google card on a phone (bottom half)
function gCard(t, x, y, w, closes, o = {}) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="420" rx="28" fill="#fff" stroke="#e2ddd8" stroke-width="4"/>`;
  s += W.T('Google', x + 36, y + 64, 34, '#4285f4', { a: 'start', ls: 0 });
  s += `<rect x="${x + 30}" y="${y + 92}" width="${w - 60}" height="120" rx="18" fill="#f6e3c6"/>` + W.T('Your Bakery', x + 50, y + 170, 46, INK, { a: 'start', ls: -1 });
  s += W.T('Bakery · 0.8 miles', x + 36, y + 262, 30, '#5f6368', { a: 'start', w: 800, ls: 0 });
  s += W.T(o.open === false ? 'Closed' : 'Open', x + 36, y + 330, 44, o.open === false ? C.red : '#188038', { a: 'start', ls: -.5 }) + W.T('· Closes ' + closes, x + (o.open === false ? 196 : 160), y + 330, 44, INK, { a: 'start', w: 800, ls: -.5 });
  return s;
}

// ---------- 0–3.3 HOOK: split screen ----------
function hook(t) {
  const gy = 1000;
  let s = `<rect width="1080" height="1240" fill="${SKY}"/>` + W.cloud(880, 470, .5, '#fff');
  const shopX = S.tw(t, 0, 2.3, 1100, 420, k => eo(k));
  s += bakery(shopX, gy, { lit: false, swing: t > 2.3 ? t - 2.3 : 0 });
  s += road(gy, t, t < 2.3);
  const drv = Ch.head(20, -120, t, { ...cust, mood: t > 2.4 ? 'shock' : 'smile', s: .55 });
  s += V.car(260, gy + 160, '#e07b39', t, { s: 1.2, moving: t < 2.3, driver: drv });
  if (t > 2.45) s += Ch.bubble(250, 820, 'Closed?!', seg(t, 2.45, 2.65), { tail: -20, size: 50 });
  // bottom strip: his phone's Google card
  s += `<rect y="1240" width="1080" height="680" fill="#2c2927"/><rect y="1232" width="1080" height="16" fill="${INK}"/>`;
  s += `<g transform="translate(40 1258) scale(.78)">` + gCard(t, 0, 0, 900, '6 pm') + `</g>`;
  s += V.clock(935, 1400, 95, 5, 10 + t * 3);
  s += S.head(t, -2, 'He drove across town | for her *cakes…* | the door was *locked.*', { col: INK, acc: C.red, size: 76, y: 90 });
  return s;
}

// ---------- 3.3–6.1 STORY: knocking, Google says open ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="${SKY}"/>`;
  s += `<g transform="translate(-260 280) scale(1.4)">${bakery(400, 900, { lit: false, swing: (lt * 3) % 1 })}</g>`;
  s += `<rect y="1540" width="1080" height="380" fill="#9aa3ad"/>`;
  s += Ch.person(520, 1560, t, { ...cust, pose: lt < 1.6 ? 'knock' : 'phoneIdle', mood: lt < 1.6 ? 'tired' : 'grumpy', s: 1, dir: 1, acc: { ...cust.acc, phone: '#bfe3f2' } });
  if (lt < 1.6) s += Ch.impact(760, 1010, (lt * 2.5) % 1, 'KNOCK', { r: 70, fill: '#fff', stroke: INK, col: INK });
  if (lt > 1.6) s += W.pop(800, 700, eb(seg(lt, 1.6, 1.9)), `<g transform="rotate(4 800 700)">` + gCard(t, 520, 490, 540, '6 pm') + `</g>`);
  s += V.clock(130, 560, 80, 5, 20 + lt * 2);
  s += S.head(t, STORY + .05, 'But Google said | *open* *till* *6.*', { col: INK, acc: C.red, size: 92, y: 140 });
  return s;
}

// ---------- 6.1–8.1 TURN: three places, three times ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = 0; i < 12; i++) s += `<rect x="${i * 90}" y="0" width="45" height="1920" fill="#262321"/>`;
  const cards = [['Google', '6 pm', '#4285f4'], ['Website', '5:30 pm', '#2a9d8f'], ['Door sign', '5 pm', C.red]];
  cards.forEach(([n, v, col], i) => {
    const a = .25 + i * .35; if (lt < a) return;
    const k = eb(seg(lt, a, a + .3)), y = 560 + i * 300;
    s += W.pop(540, y + 110, k, `<g transform="rotate(${[-3, 2, -2][i]} 540 ${y + 110})"><rect x="140" y="${y}" width="800" height="230" rx="30" fill="#fff"/><rect x="140" y="${y}" width="24" height="230" rx="12" fill="${col}"/>` +
      W.T(n, 200, y + 80, 40, '#5f6368', { a: 'start', mono: 1, w: 700, ls: 0 }) + W.T('Closes ' + v, 200, y + 170, 76, INK, { a: 'start', ls: -2 }) + `</g>`);
  });
  if (lt > 1.4) s += M.stamp(540, 1520, t, TURN + 1.4, 'WHICH ONE?', { w: 600, size: 72, rot: -6 });
  s += S.head(t, TURN + .05, 'Google, site and door: | *three* *different* *times.*', { col: '#fff', acc: C.peach, size: 88, y: 170 });
  return s;
}

// ---------- 8.1–10.1 CONSEQUENCE: he buys his cake somewhere else ----------
function cons(t) {
  const lt = t - CONS;
  let s = `<rect width="1080" height="1920" fill="#ffe7c2"/>` + W.cloud(200, 460, .7, '#fff');
  s += `<g transform="translate(${f(S.tw(t, CONS, CONS + .6, 300, 0))} 300) scale(1)">${bakery(330, 1000, { lit: true, name: 'OTHER BAKERY' })}</g>`;
  s += `<rect y="1300" width="1080" height="620" fill="#9aa3ad"/>`;
  const x = S.tw(t, CONS + .3, CONS + 1.3, -100, 380, k => k);
  s += Ch.person(x, 1330, t, { ...cust, pose: lt < 1.3 ? 'walk' : 'thumbs', mood: 'happy', s: 1, acc: { ...cust.acc, box: lt > 1.3 ? '#f2b8cc' : 0 } });
  s += `<circle cx="900" cy="1440" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(900, 1450, t, { ...owner, mood: 'sad', s: .9 });
  s += S.head(t, CONS + .05, 'So he bought his cake | *somewhere* *else.*', { col: INK, acc: C.red, size: 86, y: 150 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF: hours match everywhere, door opens ----------
function payoff(t) {
  let s;
  if (t < 12.35) {
    s = `<rect width="1080" height="1920" fill="#2a9d8f"/>`;
    const rows = [['Google', 10.5], ['Website', 10.8], ['Instagram', 11.1], ['Door sign', 11.4]];
    rows.forEach(([n, a], i) => {
      if (t < a) return; const y = 560 + i * 170;
      s += W.pop(540, y + 65, eb(seg(t, a, a + .25)), `<rect x="120" y="${y}" width="840" height="130" rx="65" fill="#fff"/>` + W.T(n, 180, y + 80, 44, INK, { a: 'start', ls: -.5 }) + W.T('Closes 5 pm', 760, y + 80, 40, '#188038', { a: 'end', ls: -.5 }) +
        `<circle cx="880" cy="${y + 65}" r="38" fill="${C.green}"/><path d="M862 ${y + 65} l13 14 l24 -27" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>`);
    });
    if (t > 11.8) s += W.pop(540, 1300, eb(seg(t, 11.8, 12.1)), `<rect x="200" y="1250" width="680" height="100" rx="50" fill="${C.gold}" stroke="${INK}" stroke-width="5"/>` + W.T('Christmas hours added ✓', 540, 1316, 42, INK, { ls: -.5 }));
    s += S.head(t, PAY + .1, 'Now her hours match | *everywhere.*', { col: '#fff', acc: '#ffe28a', size: 86, y: 170 });
  } else {
    // back to the opening: same door, now open, he walks in
    const lt = t - 12.35;
    s = `<rect width="1080" height="1920" fill="${SKY}"/>`;
    s += `<g transform="translate(-260 280) scale(1.4)">${bakery(400, 900, { lit: true, open: eo(seg(lt, .1, .5)) })}</g>`;
    s += `<rect y="1540" width="1080" height="380" fill="#9aa3ad"/>`;
    s += Ch.person(S.tw(t, 12.45, 13.3, 260, 640, k => k), 1560, t, { ...cust, pose: lt < .95 ? 'walk' : 'idle', mood: 'happy', s: 1 });
    s += Ch.person(900, 1560, t, { ...owner, pose: 'wave', mood: 'happy', s: .95, dir: -1 });
    if (lt > .4) s += confetti(700, 900, 12.8, t, 18);
    s += S.head(t, 12.4, 'Open when Google | says *open.*', { col: INK, acc: C.red, size: 92, y: 150 });
  }
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, SKY, 0.4) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, CONS, '#ffe7c2', 0.4) + S.wipe(t, PAY, '#2a9d8f', 0.45) + S.wipe(t, 12.35, SKY, 0.35);
    s += V.endCard(t, END, 'red', 'Comment HOURS', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
