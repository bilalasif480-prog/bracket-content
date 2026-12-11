// WEEK-06 #6 · Sun 20 Dec · Bike repair shop · not showing on the map / in local search (sheet rows 55, 2) · Comment MAP
// Owner feels: open, ready, ignored; baffled. Customer feels: stranded with a flat tyre, just wants the nearest fix.
// Beats: top-down map, people all around search "near me" (searched 1→40), every line goes to pins far away, his shop has none →
// open all day, nobody came in → on her map his shop isn't there → she pushes her bike past his door → his pin appears, people come.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 14.0;
const STORY = 3.3, TURN = 6.1, COST = 8.2, FIX = 10.15;
const MAPG = '#e4efe2', ROAD = '#ffffff', TEAL = '#2a7f8f';
const mech = { hair: 'short', hairCol: HAIR.ginger, skin: SKIN[0], top: TEAL, bottom: '#2f3a4a', acc: { beard: 1 }, blinkPh: .2 };
const rider = { female: true, hair: 'pony', hairCol: HAIR.dark, skin: SKIN[3], top: C.gold, bottom: '#2f3a4a', blinkPh: .8 };
const SHOP = [540, 1020];
const FAR = [[150, 600], [950, 640], [930, 1440], [130, 1400]];

function pin(x, y, col, k = 1, label) {
  if (k <= 0) return '';
  let g = `<path d="M0 0 C-40 -50 -46 -70 -46 -92 A46 46 0 1 1 46 -92 C46 -70 40 -50 0 0 Z" fill="${col}" stroke="${INK}" stroke-width="5"/><circle cx="0" cy="-92" r="17" fill="#fff"/>`;
  if (label) g += `<rect x="-150" y="-230" width="300" height="80" rx="20" fill="#fff" stroke="${INK}" stroke-width="5"/>` + W.T(label, 0, -178, 32, INK, { ls: 0 });
  const dy = (1 - eb(clamp(k))) * -160;
  return `<g transform="translate(${f(x)} ${f(y + dy)})">${g}</g>`;
}
function mapBase(t) {
  let s = `<rect width="1080" height="1920" fill="${MAPG}"/>`;
  for (const y of [520, 820, 1220, 1520]) s += `<rect x="0" y="${y - 30}" width="1080" height="60" fill="${ROAD}"/>`;
  for (const x of [300, 780]) s += `<rect x="${x - 30}" y="400" width="60" height="1300" fill="${ROAD}"/>`;
  s += `<path d="M0 1080 Q300 1000 540 1080 T1080 1060" stroke="#bfe0f0" stroke-width="40" fill="none"/>`; // canal
  for (let i = 0; i < 14; i++) { const x = 60 + (i * 173) % 960, y = 600 + (i * 251) % 900; if (Math.abs(x - SHOP[0]) < 140 && Math.abs(y - SHOP[1]) < 120) continue; s += `<rect x="${x - 40}" y="${y - 30}" width="80" height="60" rx="8" fill="#cfdccc"/>`; }
  // his shop, seen from above, no pin
  s += `<rect x="${SHOP[0] - 110}" y="${SHOP[1] - 70}" width="220" height="140" rx="10" fill="#f2c46b" stroke="${INK}" stroke-width="6"/>` + W.T('HIS SHOP', SHOP[0], SHOP[1] + 14, 34, INK, { ls: 2 });
  return s;
}
const PEOPLE = Array.from({ length: 10 }, (_, i) => [90 + (i * 211) % 900, 560 + (i * 337) % 960]);

// ---------- 0–3.3 HOOK ----------
function hook(t) {
  let s = mapBase(t);
  FAR.forEach(([x, y], i) => s += pin(x, y, C.red, 1));
  PEOPLE.forEach(([x, y], i) => {
    const a = -0.3 + i * 0.32, lt = t - a; if (lt < 0) return;
    const [px, py] = FAR[i % 4], k = eo(seg(lt, .05, .45));
    s += `<path d="M${x} ${y} L${f(x + (px - x) * k)} ${f(y - 92 + (py - y) * k)}" stroke="${TEAL}" stroke-width="7" stroke-dasharray="16 12" opacity=".8"/>`;
    s += `<circle cx="${x}" cy="${y}" r="${f(26 + 60 * ((lt * 1.5) % 1))}" fill="none" stroke="${TEAL}" stroke-width="5" opacity="${f(1 - (lt * 1.5) % 1)}"/><circle cx="${x}" cy="${y}" r="22" fill="${TEAL}" stroke="#fff" stroke-width="5"/>`;
    const bx = Math.max(110, Math.min(970, x));
    if (lt < .6) s += W.pop(bx, y - 60, eb(seg(lt, 0, .2)), `<rect x="${bx - 95}" y="${y - 96}" width="190" height="56" rx="16" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T('near me?', bx, y - 58, 28, INK, { ls: 0 }));
  });
  if (t > .4) s += Ch.bubble(SHOP[0], SHOP[1] - 140, 'Not on the map', seg(t, .4, .6), { size: 34, fill: '#fff', col: C.red });
  const n = Math.min(40, Math.floor((t + .1) / 3.0 * 40) + 1);
  s += Z.chip(540, 1640 - 200, 'SEARCHED NEARBY', n, null, t, { w: 620, h: 110, ns: 80 });
  s += `<rect x="0" y="0" width="1080" height="470" fill="${MAPG}" opacity=".9"/>`;
  s += S.head(t, -2, '*Forty* *people* needed | him today. | Not one found him.', { col: INK, acc: C.red, size: 80, y: 130 });
  return s;
}

// ---------- 3.3–6.1 STORY: open all day, nobody came in ----------
function bike(x, y, s = 1, t = 0, spin = 0) {
  const w = (cx) => `<g transform="translate(${cx} 0) rotate(${f(spin)})"><circle r="70" fill="none" stroke="${INK}" stroke-width="10"/><path d="M-70 0 H70 M0 -70 V70 M-50 -50 L50 50 M-50 50 L50 -50" stroke="#9aa3ad" stroke-width="4"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${w(-110)}${w(110)}<path d="M-110 0 L-30 -100 H60 L110 0 M-30 -100 L0 0 L60 -100 M-40 -130 h40 M60 -100 l10 -50 h30" stroke="${TEAL}" stroke-width="12" fill="none" stroke-linejoin="round"/></g>`;
}
function workshop(t, mood) {
  let s = W.room(t, { wall: '#f6ead4', floor: '#a3a39b', pattern: 'bricks', pcol: 'rgba(0,0,0,.05)', fy: 1440 });
  s += bike(300, 760, .9, t, 0) + bike(780, 760, .9, t, 0);
  s += `<rect x="60" y="880" width="960" height="18" fill="#7a4b2f"/>`;
  s += W.sign(200, 1010, 220, 80, 'OPEN', { bg: C.green, size: 46, ls: 4 });
  s += bike(420, 1370, 1.0, t, t * 120);
  s += Ch.person(720, 1480, t, { ...mech, pose: 'phoneIdle', mood, s: 1.0 });
  return s;
}
function story(t) {
  let s = workshop(t, 'sad');
  const hr = 9 + Math.floor(seg(t, STORY, TURN) * 8);
  s += W.T(`${hr > 12 ? hr - 12 : hr}:00 ${hr >= 12 ? 'PM' : 'AM'}`, 200, 1120, 50, INK, { mono: 1, w: 700, ls: 0 });
  s += S.head(t, STORY + .05, 'Open all day. | *Nobody* *came* *in.*', { col: INK, acc: C.red, size: 92, y: 240 });
  return s;
}

// ---------- 6.1–8.2 TURN: on her phone's map, his shop isn't there ----------
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="#203a44"/>`;
  const X0 = 210, Y0 = 520, PW = 660, PH = 960;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="${MAPG}"/>`;
  for (const y of [700, 900, 1100, 1300]) inner += `<rect x="${X0}" y="${y}" width="${PW}" height="26" fill="#fff"/>`;
  for (const x of [380, 640]) inner += `<rect x="${x}" y="${Y0}" width="26" height="${PH}" fill="#fff"/>`;
  inner += `<rect x="${X0 + 40}" y="${Y0 + 90}" width="${PW - 80}" height="84" rx="42" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T('bike repair near me', X0 + PW / 2, Y0 + 145, 34, INK, { ls: 0 });
  inner += `<circle cx="540" cy="1020" r="26" fill="#3a7bd5" stroke="#fff" stroke-width="7"/>`;
  [[300, 760, '2.1 mi'], [800, 820, '1.8 mi'], [760, 1360, '2.4 mi']].forEach(([x, y, d], i) => inner += pin(x, y, C.red, seg(t, TURN + .2 + i * .2, TURN + .45 + i * .2)) + (t > TURN + .5 + i * .2 ? W.T(d, x, y + 40, 28, INK, { ls: 0 }) : ''));
  // where his shop should be: right next to her, empty
  if (t > TURN + .9) inner += `<circle cx="600" cy="1080" r="${f(70 + 10 * Math.sin(t * 8))}" fill="none" stroke="${C.red}" stroke-width="8" stroke-dasharray="14 10"/>` + W.T('his shop?', 600, 1200, 34, C.red, { ls: 0 });
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, TURN, TURN + .3)), demo: false });
  s += S.head(t, TURN + .05, 'On her map, | *his* *shop* *wasn’t* *there.*', { col: '#fff', acc: C.gold, size: 80, y: 230 });
  return s;
}

// ---------- 8.2–10.15 COST: she pushes her bike past his door ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="#cfe7f5"/>`;
  s += `<rect x="60" y="760" width="560" height="720" fill="#f2c46b" stroke="${INK}" stroke-width="7"/><rect x="40" y="730" width="600" height="70" rx="8" fill="${TEAL}"/>` + W.T('YOUR BIKE SHOP', 340, 778, 40, '#fff', { ls: 3 });
  s += `<rect x="110" y="860" width="300" height="300" rx="10" fill="#e9f5f9" stroke="${INK}" stroke-width="6"/>` + Ch.head(260, 1060, t, { ...mech, mood: 'sad', s: .8 });
  s += W.sign(520, 900, 150, 60, 'OPEN', { bg: C.green, size: 34, ls: 3 });
  s += `<rect y="1480" width="1080" height="440" fill="#b9b2aa"/>`;
  const x = S.tw(t, COST, FIX, 120, 1000, k => k);
  s += bike(x + 150, 1400, .75, t, t * 200) + Ch.person(x, 1500, t, { ...rider, pose: 'walk', mood: 'tired', s: .9 });
  s += W.T('2.1 miles →', 860, 900, 44, INK, { mono: 1, w: 700, ls: 0 });
  s += S.head(t, COST + .05, 'She walked | *past* *his* *door.*', { col: INK, acc: C.red, size: 96, y: 240 });
  return s;
}

// ---------- 10.15–14 FIX: his pin appears; people find him ----------
const COME = [11.1, 11.5, 11.9, 12.3, 12.7];
function fix(t) {
  let s = mapBase(t);
  FAR.forEach(([x, y]) => s += `<g opacity=".45">${pin(x, y, '#9aa3ad', 1)}</g>`);
  s += pin(SHOP[0], SHOP[1] - 60, C.green, seg(t, FIX + .3, FIX + .7), t > FIX + .7 ? 'Open now ★' : null);
  COME.forEach((a, i) => {
    if (t < a) return; const [x, y] = PEOPLE[i * 2], k = eo(seg(t, a, a + .6));
    s += `<path d="M${x} ${y} L${f(x + (SHOP[0] - x) * k)} ${f(y + (SHOP[1] - 60 - y) * k)}" stroke="${C.green}" stroke-width="8" stroke-dasharray="16 12"/><circle cx="${f(x + (SHOP[0] - x) * k * .9)}" cy="${f(y + (SHOP[1] - y) * k * .9)}" r="22" fill="${TEAL}" stroke="#fff" stroke-width="5" opacity="${f(1 - seg(k, .75, 1))}"/>`;
  });
  const [n, last] = Z.count(t, COME.map(a => a + .6));
  if (n > 0) s += Z.chip(540, 1440, 'FOUND HIM', n, last, t, { bg: C.green, w: 460, h: 110, ns: 80 });
  if (t > 13.3) s += confetti(540, 1000, 13.3, t, 20);
  s += `<rect x="0" y="0" width="1080" height="470" fill="${MAPG}" opacity=".9"/>`;
  s += S.head(t, FIX + .1, 'Now locals find him | *when* *they* *search.*', { col: INK, acc: C.green, size: 80, y: 200 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, '#f6ead4', 0.4) + S.wipe(t, TURN, '#203a44', 0.4) + S.wipe(t, COST, '#cfe7f5', 0.4) + S.wipe(t, FIX, TEAL, 0.45);
    s += V.endCard(t, END, 'paper', 'Comment MAP', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
