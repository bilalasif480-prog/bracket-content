// week-07 covers: a reel frame (NOHEAD) + the hook in big text on a band + small [ BRACKET ] mark. COVER=71..74
const { C } = require('./lib');
const SET = {
  71: { r: 'r71', t: 2.9, l1: 'Eight jobs.', l2: 'Paid for three.', bg: C.paper, c1: C.ink, c2: C.red, s: 124 },
  72: { r: 'r72', t: 2.9, l1: 'Christmas Eve.', l2: 'Three no-shows.', bg: C.red, c1: '#fff', c2: C.ink, s: 116 },
  73: { r: 'r73', t: 2.9, l1: 'Six customers.', l2: 'Lost today.', bg: C.ink, c1: '#fff', c2: C.peach, s: 112 },
  74: { r: 'r74', t: 2.6, l1: 'Five clients.', l2: 'Lost overnight.', bg: C.peach, c1: C.ink, c2: '#fff', s: 118 },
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
