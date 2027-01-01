// week-09 covers: a reel frame (NOHEAD) + the hook in big text on a band + small [ BRACKET ] mark. COVER=91..94
const { C } = require('./lib');
const SET = {
  91: { r: 'r91', t: 2.95, l1: 'Six customers.', l2: 'No website.', bg: C.paper, c1: C.ink, c2: C.red, s: 118 },
  92: { r: 'r92', t: 2.75, l1: 'Nine customers.', l2: 'Lost at 11 p.m.', bg: C.ink, c1: '#fff', c2: C.peach, s: 106 },
  93: { r: 'r93', t: 2.7, l1: 'Eight customers.', l2: 'Sent next door.', bg: C.red, c1: '#fff', c2: C.ink, s: 104 },
  94: { r: 'r94', t: 2.75, l1: 'Three clients.', l2: 'None came.', bg: C.peach, c1: C.ink, c2: '#fff', s: 120 },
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

