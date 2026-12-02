// ALL-5-RULES TEST · "Best coffee on the street. So why is her café empty?"
// 1) hook readable + moving at 0.0 s  2) bold on-screen text carries it on mute  3) rehook at ~6 s
// 4) mystery (why empty?) held until ~9.6 s  5) last line loops back into the first line.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 14.0;
const STREET = 3.2, REHOOK = 6.0, MAP = 7.9, PAY = 10.95;
const G = 1480;

const owner = { female: true, hair: 'bun', hairCol: HAIR.dark, skin: SKIN[3], top: '#3f9a5c', bottom: '#2f3a4a', acc: { earrings: 1, apron: '#6e4329' }, blinkPh: .4 };
const walkers = [
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: '#3a7bd5', bottom: '#2f3a4a', blinkPh: .2 },
  { hair: 'short', hairCol: HAIR.black, skin: SKIN[4], top: C.gold, bottom: '#4a4a4a', collar: 1, blinkPh: .9 },
  { female: true, hair: 'curly', hairCol: HAIR.ginger, skin: SKIN[1], top: '#e05a9a', bottom: '#2f3a4a', blinkPh: 1.4 },
];

// ---------- shared bits ----------
function cup(x, y, t, s = 1) {
  let g = `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 -60 H46 L36 30 Q34 44 20 44 H-20 Q-34 44 -36 30 Z" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M46 -40 Q82 -38 76 -6 Q70 18 40 12" stroke="${INK}" stroke-width="8" fill="none"/><rect x="-40" y="-60" width="80" height="16" fill="#7a4b2f"/>`;
  for (let i = -1; i <= 1; i++) { const ph = t * 3 + i; g += `<path d="M${i * 22} ${-76 - 8 * Math.sin(ph)} q${f(12 * Math.sin(ph))} -30 0 -60 q${f(-12 * Math.sin(ph + 1))} -30 0 -60" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/>`; }
  return g + `</g>`;
}
function tumbleweed(x, y, t) {
  const r = 58, rot = t * 260;
  let g = `<g transform="translate(${f(x)} ${f(y - r - Math.abs(Math.sin(t * 6)) * 26)}) rotate(${f(rot)})"><circle r="${r}" fill="none" stroke="#b08a4e" stroke-width="7"/>`;
  for (let i = 0; i < 6; i++) g += `<path d="M${f(Math.cos(i) * r)} ${f(Math.sin(i) * r)} Q0 0 ${f(Math.cos(i + 2.4) * r)} ${f(Math.sin(i + 2.4) * r)}" stroke="#b08a4e" stroke-width="6" fill="none"/>`;
  return g + `</g>`;
}
function table(x, y) {
  return `<rect x="${x - 90}" y="${y - 150}" width="180" height="22" rx="10" fill="#8f5c3b"/><rect x="${x - 10}" y="${y - 130}" width="20" height="130" fill="#6e4329"/><rect x="${x - 60}" y="${y - 6}" width="120" height="12" rx="6" fill="#6e4329"/>`
    + `<rect x="${x - 170}" y="${y - 90}" width="60" height="16" rx="6" fill="#6e4329"/><rect x="${x - 160}" y="${y - 74}" width="10" height="74" fill="#6e4329"/><rect x="${x + 110}" y="${y - 90}" width="60" height="16" rx="6" fill="#6e4329"/><rect x="${x + 150}" y="${y - 74}" width="10" height="74" fill="#6e4329"/>`;
}

// ---------- 0–3.2 HOOK: empty café, steaming cup, tumbleweed ----------
function hook(t) {
  let s = W.room(t, { wall: '#f6e7d8', floor: '#d8c2a8', pattern: 'bricks', pcol: 'rgba(160,90,60,.10)', fy: G - 40 });
  s += W.sign(540, 640, 520, 96, 'BEAN THERE', { bg: INK, size: 50, ls: 3 });
  s += W.clockWall(900, 640, 70, t, 6);
  s += table(220, G - 40) + table(560, G - 40);
  // owner behind the counter, proudly holding up the best cup on the street
  s += Ch.person(820, G - 40, t, { ...owner, pose: 'wave', mood: t < 1.6 ? 'happy' : 'sad', s: 1.05 });
  s += W.counter(660, G - 230, 420, 190);
  s += cup(990, G - 290, t, 1.0);
  // a tumbleweed rolls through the empty room (moving from frame 0)
  s += tumbleweed(-80 + t * 380, G - 20, t);
  s += Ch.bubble(250, 900, '0 customers', clamp((t - 1.7) / .2), { tail: 30, size: 44, fill: '#fff' });
  s += S.head(t, -2, 'Best coffee | on the street. | So why is | her café *empty?*', { col: INK, acc: C.red, size: 96, y: 150 });
  return s;
}

// ---------- 3.2–6.0 STREET: people walk right past her door ----------
function shopFront(x, w, name, col, busy, t) {
  let s = `<rect x="${x}" y="720" width="${w}" height="740" fill="${col}"/><rect x="${x - 10}" y="700" width="${w + 20}" height="40" rx="8" fill="${INK}"/>` + W.sign(x + w / 2, 800, w - 60, 80, name, { bg: INK, size: 34, ls: 1 });
  s += `<rect x="${x + 40}" y="880" width="${w - 80}" height="230" rx="10" fill="#e8f6fb" stroke="${INK}" stroke-width="6"/>`;
  if (busy) for (let i = 0; i < 3; i++) s += Ch.head(x + 110 + i * 140, 1010, t + i, { ...walkers[(i + 1) % 3], mood: 'happy', s: .5 });
  else s += cup(x + w / 2, 1010, t, .55);
  s += `<rect x="${x + w / 2 - 75}" y="1180" width="150" height="280" rx="8" fill="#7a4b2f"/>`;
  return s;
}
function street(t) {
  let s = `<rect width="1080" height="1920" fill="#bfe3f2"/>` + W.cloud(840, 560, .8, '#fff') + W.cloud(170, 610, .6, '#fff');
  s += shopFront(20, 500, 'BEAN THERE', '#f2c79a', false, t) + shopFront(560, 500, 'CUP &amp; CO', '#9fd3b0', true, t);
  s += `<rect y="${G - 20}" width="1080" height="460" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  // owner waves hopefully in her doorway
  s += Ch.person(270, G + 10, t, { ...owner, pose: 'wave', mood: t > 5.0 ? 'sad' : 'smile', s: .7 });
  // walkers, heads down in their phones, go straight past her door into Cup & Co
  walkers.forEach((c, i) => {
    const a = STREET + .05 + i * .45;
    const x = S.tw(t, a, a + 1.5, -160, 830 - i * 60, k => k);
    const inside = t > a + 1.5;
    if (!inside) s += Ch.person(x, G + 40, t + i * .3, { ...c, pose: 'phone', mood: 'smile', s: .78, ph: i * .3 });
  });
  if (t > 4.9) s += W.pop(810, 640, eb(seg(t, 4.9, 5.15)), Ch.bubble(810, 640, 'Packed again!', 1, { tail: 0, size: 40 }));
  M.qmarks && (s += M.qmarks(270, 1150, t, 5.2, 3, C.red));
  s += S.head(t, STREET + .05, 'People walk *right* *past* | her door. | Every single day.', { col: INK, acc: C.red, size: 80, y: 170 });
  return s;
}

// ---------- 6.0–7.9 REHOOK ----------
function rehook(t) {
  const lt = t - REHOOK;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = -4; i < 14; i++) { const x = i * 160 + ((t * 120) % 160); s += `<path d="M${f(x)} 0 l-500 1920 h70 l500 -1920 z" fill="#2c2927"/>`; }
  const shake = lt < .35 ? Math.sin(lt * 80) * 18 * (1 - lt / .35) : 0;
  s += `<g transform="translate(${f(shake)} 0)">`;
  s += W.pop(540, 330, eb(seg(lt, 0, .25)), `<rect x="330" y="290" width="420" height="80" rx="40" fill="${C.red}"/>` + W.T('WAIT…', 540, 345, 46, '#fff', { ls: 4 }));
  const k = eb(seg(lt, .05, .35)), sc = .6 + .4 * k;
  s += `<g transform="translate(540 620) scale(${f(sc)}) translate(-540 -620)" opacity="${f(clamp(k * 2))}">`;
  s += W.T('And no…', 540, 540, 104, '#fff', { ls: -4 }) + W.T('it’s not', 540, 660, 104, '#fff', { ls: -4 }) + W.T('the coffee.', 540, 800, 128, C.peach, { ls: -5 });
  s += `</g></g>`;
  // she sips her own coffee: genuinely great
  s += `<ellipse cx="540" cy="1320" rx="360" ry="260" fill="#fff4c8" opacity=".10"/>`;
  s += Ch.head(470, 1290, t, { ...owner, mood: lt > .9 ? 'happy' : 'grin', s: 1.15 });
  s += cup(640, 1330, t, .95);
  if (lt > 1.0) s += Ch.stars ? Ch.stars(470, 1080, t, { r: 60 }) : '';
  return s;
}

// ---------- 7.9–10.6 THE REVEAL: “coffee near me” → she’s not on the map ----------
function pin(x, y, label, k, col = C.red, sub) {
  if (k <= 0) return '';
  let g = `<path d="M${x} ${y} c-34 -40 -46 -58 -46 -82 a46 46 0 0 1 92 0 c0 24 -12 42 -46 82z" fill="${col}" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="${y - 84}" r="16" fill="#fff"/>`;
  if (label) {
    const w = label.length * 19 + 40;
    g += `<rect x="${x - w / 2}" y="${y + 6}" width="${w}" height="${sub ? 84 : 50}" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T(label, x, y + 41, 28, INK, { w: 900, ls: 0 });
    if (sub) g += W.T(sub, x, y + 74, 20, C.green, { mono: 1, w: 700, ls: 0 });
  }
  return W.pop(x, y - 40, k, g);
}
function mapScreen(t, x, y, w, h, mine) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e6efe1"/>`;
  // blocks + roads
  for (let i = 0; i < 5; i++) s += `<rect x="${x}" y="${y + 230 + i * 170}" width="${w}" height="34" fill="#fff"/>`;
  for (let i = 0; i < 3; i++) s += `<rect x="${x + 120 + i * 190}" y="${y}" width="30" height="${h}" fill="#fff"/>`;
  s += `<rect x="${x + 360}" y="${y + 420}" width="140" height="120" rx="10" fill="#cfe4c4"/>`;
  // search bar
  s += `<rect x="${x + 24}" y="${y + 24}" width="${w - 48}" height="84" rx="42" fill="#fff" stroke="#d8d3ce" stroke-width="4"/>`;
  const q = 'coffee near me', typed = q.slice(0, Math.floor(clamp((t - MAP - .15) / .7) * q.length));
  s += M.magnifier ? '' : '';
  s += W.T(typed + (t < MAP + .9 && Math.floor(t * 4) % 2 ? '|' : ''), x + 60, y + 80, 36, INK, { a: 'start', w: 800, ls: 0 });
  // other cafés’ pins pop in
  const other = [['Cup &amp; Co', x + Math.round(w*.3), y + Math.round(h*.4)], ['Daily Grind', x + Math.round(w*.72), y + Math.round(h*.68)], ['Roast Room', x + Math.round(w*.4), y + Math.round(h*.95)]];
  other.forEach(([n, px, py], i) => s += pin(px, py, n, eb(seg(t, MAP + 1.0 + i * .2, MAP + 1.3 + i * .2))));
  // her spot: a blank patch with a question mark, then she appears in the payoff
  const hx = x + Math.round(w * .62), hy = y + Math.round(h * .3);
  if (!mine) {
    if (t > MAP + 1.6) s += W.pop(hx, hy - 40, eb(seg(t, MAP + 1.6, MAP + 1.9)), `<circle cx="${hx}" cy="${hy - 40}" r="54" fill="#fff" stroke="${C.red}" stroke-width="6" stroke-dasharray="14 10"/>` + W.T('?', hx, hy - 12, 70, C.red));
  } else s += pin(hx, hy, 'Bean There', eb(seg(t, PAY + .35, PAY + .7)), C.green, 'OPEN NOW · 2 MIN');
  return s;
}
function reveal(t) {
  let s = `<rect width="1080" height="1920" fill="#bfe3f2"/>`;
  s += W.phone(250, 470, 580, 1000, mapScreen(t, 272, 534, 536, 900, false), { k: eb(seg(t, MAP + .05, MAP + .35)) });
  // a walker’s hand/face peeking in
  s += Ch.head(150, 1460, t, { ...walkers[0], mood: 'smile', s: .9 });
  s += M.stamp(540, 1120, t, MAP + 1.75, 'NOT ON THE MAP', { w: 700, size: 64 });
  if (t > MAP + 1.85) s += Ch.head(930, 1470, t, { ...owner, mood: 'shock', s: .9, hairUp: seg(t, MAP + 1.85, MAP + 2.1) });
  s += S.head(t, MAP + .05, 'They search | *“coffee* *near* *me”*', { col: INK, acc: C.red, size: 82, y: 190 });
  return s;
}

// ---------- 10.6–14.0 PAYOFF: on the map → queue at her door (loops back to the opening line) ----------
function payoff(t) {
  let s = `<rect width="1080" height="1920" fill="#bfe3f2"/>` + W.cloud(170, 610, .6, '#fff');
  s += shopFront(20, 500, 'BEAN THERE', '#f2c79a', false, t);
  s += `<rect x="560" y="720" width="520" height="740" fill="#d7ecdc"/>`;
  s += `<rect y="${G - 20}" width="1080" height="460" fill="#9aa3ad"/><rect y="${G - 20}" width="1080" height="14" fill="#7d8794"/>`;
  // small phone with her pin, top right
  s += W.phone(590, 560, 440, 640, mapScreen(t, 612, 624, 396, 560, true), { k: eb(seg(t, PAY + .05, PAY + .35)) });
  // walkers now turn into HER door and queue
  walkers.forEach((c, i) => {
    const a = PAY + .9 + i * .3;
    const x = S.tw(t, a, a + .9, 1180, 300 + i * 120, eo);
    const arrived = t > a + .9;
    s += Ch.person(x, G + 40, t + i * .3, { ...c, pose: arrived ? 'thumbs' : 'walk', mood: 'happy', s: .78, dir: -1, ph: i * .3 });
  });
  s += Ch.person(150, G + 10, t, { ...owner, pose: t > 12.3 ? 'celebrate' : 'wave', mood: 'happy', s: .7 });
  if (t > 12.3) s += confetti(300, 1000, 12.35, t, 22);
  s += S.tag(t, 12.55, 'Local SEO from £325/month', '', { y: 1620, w: 900, s1: 54 });
  s += S.head(t, PAY + .1, 'Now she’s on the map. | With the best coffee | *on* *the* *street.*', { col: INK, acc: C.red, size: 74, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STREET ? hook(t) : t < REHOOK ? street(t) : t < MAP ? rehook(t) : t < PAY ? reveal(t) : payoff(t);
    s += S.wipe(t, STREET, C.peach, 0.4) + S.wipe(t, MAP, '#bfe3f2', 0.4) + S.wipe(t, PAY, C.green, 0.45);
    s += S.endOnly(t, END, 'dark');
    return s;
  },
};
