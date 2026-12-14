// week-05 covers: a reel frame (NOHEAD) + the hook in big text on a band inside the centre 1080x1350 + small [ BRACKET ] mark. COVER=51..57
const { C } = require('./lib');
const SET = {
  51: { r: 'r51', t: 1.6, l1: 'Loads of likes.', l2: 'Empty diary.', bg: C.ink, c1: '#fff', c2: C.peach, s: 128 },
  52: { r: 'r52', t: 1.2, l1: 'Cake baked.', l2: 'Never collected.', bg: C.red, c1: '#fff', c2: C.ink, s: 108 },
  53: { r: 'r53', t: 3.1, l1: 'Three customers', l2: 'lost. Today.', bg: '#2a9d8f', c1: '#fff', c2: '#ffe28a', s: 104, band: 696 },
  54: { r: 'r54', t: 2.0, l1: 'Six missed calls.', l2: 'Six lost orders.', bg: C.ink, c1: '#fff', c2: C.red, s: 124 },
  55: { r: 'r55', t: 1.3, l1: 'Empty chair.', l2: 'Again.', bg: '#8e7cc3', c1: '#fff', c2: C.ink, s: 140 },
  56: { r: 'r56', t: 6.9, l1: 'Stamp card?', l2: 'In the wash.', bg: C.red, c1: '#fff', c2: '#ffe28a', s: 134 },
  57: { r: 'r57', t: 0.9, l1: 'On Google.', l2: 'Page 3.', bg: C.ink, c1: '#fff', c2: C.peach, s: 150 },
  59: { r: 'r59', t: 3.0, l1: 'Four people needed', l2: 'him. None called.', bg: '#24305e', c1: '#fff', c2: '#ffd23f', s: 104, band: 900 },
};
const cfg = SET[process.env.COVER];
const reel = require('./' + cfg.r + '.js');
const T = (s, y, size, col) => `<text x="540" y="${y}" font-family="Archivo" font-weight="900" font-size="${size}" fill="${col}" text-anchor="middle" letter-spacing="-4">${s}</text>`;
module.exports = { dur: 1, frame() {
  let s = reel.frame(cfg.t);
  const top = 300, band = cfg.band || 800;
  s += `<rect x="0" y="0" width="1080" height="${band}" fill="${cfg.bg}"/><rect x="0" y="${band}" width="1080" height="12" fill="${C.ink}" opacity=".25"/>`;
  s += T(cfg.l1, top + 240, cfg.s, cfg.c1) + T(cfg.l2, top + 240 + cfg.s * 1.1, cfg.s, cfg.c2);
  s += `<rect x="370" y="322" width="340" height="62" rx="31" fill="${C.ink}"/><text x="540" y="366" font-family="Archivo" font-weight="900" font-size="40" text-anchor="middle" letter-spacing="-1" fill="#fff"><tspan fill="${C.peach}">[</tspan> BRACKET <tspan fill="${C.peach}">]</tspan></text>`;
  return s; } };
