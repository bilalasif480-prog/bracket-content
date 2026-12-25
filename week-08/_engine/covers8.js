// week-08 covers: a reel frame (NOHEAD) + the hook in big text on a band + small [ BRACKET ] mark. COVER=81..84
const { C } = require('./lib');
const SET = {
  81: { r: 'r81', t: 2.7, l1: 'Six customers.', l2: 'This morning.', bg: C.red, c1: '#fff', c2: C.ink, s: 116 },
  82: { r: 'r82', t: 2.5, l1: 'Six bookings.', l2: 'Hands full.', bg: C.paper, c1: C.ink, c2: C.red, s: 124 },
  83: { r: 'r83', t: 2.6, l1: 'Five customers.', l2: 'Read his reviews.', bg: C.ink, c1: '#fff', c2: C.peach, s: 104 },
  84: { r: 'r84', t: 2.85, l1: 'Three lessons.', l2: 'Nobody came.', bg: C.peach, c1: C.ink, c2: '#fff', s: 118 },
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

