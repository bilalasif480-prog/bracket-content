// week-06 covers: a reel frame (NOHEAD) + the hook in big text on a band + small [ BRACKET ] mark. COVER=61..67
const { C } = require('./lib');
const SET = {
  61: { r: 'r61', t: 3.05, shift: 380, l1: 'Four jobs.', l2: 'All lost today.', bg: C.paper, c1: C.ink, c2: C.red, s: 120 }, // rebuilt 21 Dec: brand colours (item 21), paper band (last covers ink, red, ink)
  62: { r: 'r62', t: 3.0, l1: 'Three quotes.', l2: 'Never arrived.', bg: C.red, c1: '#fff', c2: C.ink, s: 118 }, // rebuilt 16 Dec: brand colours (item 21)
  63: { r: 'r63', t: 2.95, l1: 'Five tried.', l2: 'All gave up.', bg: C.paper, c1: C.ink, c2: C.red, s: 132 }, // rebuilt 17 Dec: brand colours, paper band (last two covers red, ink)
  64: { r: 'r64', t: 2.95, l1: 'Nine customers.', l2: 'Gone opposite.', bg: C.ink, c1: '#fff', c2: C.peach, s: 112 },
  65: { r: 'r65', t: 2.9, l1: 'Twelve sales.', l2: 'All lost.', bg: C.red, c1: '#fff', c2: C.ink, s: 124 }, // rebuilt 19 Dec: brand colours (item 21), counts the loss (item 25)
  66: { r: 'r66', t: 2.7, l1: 'Nine customers.', l2: 'None found him.', bg: C.ink, c1: '#fff', c2: C.peach, s: 112 }, // rebuilt 20 Dec: brand colours (item 21), counts the loss (item 25)
  67: { r: 'r67', t: 3.05, l1: 'Twenty looked.', l2: 'Nobody called.', bg: '#201e1d', c1: '#fff', c2: '#ff8360', s: 116, band: 745 },
};
const cfg = SET[process.env.COVER];
const reel = require('./' + cfg.r + '.js');
const T = (s, y, size, col) => `<text x="540" y="${y}" font-family="Archivo" font-weight="900" font-size="${size}" fill="${col}" text-anchor="middle" letter-spacing="-4">${s}</text>`;
module.exports = { dur: 1, frame() {
  let s = cfg.shift ? `<rect width="1080" height="1920" fill="#201e1d"/><g transform="translate(0 ${cfg.shift})">${reel.frame(cfg.t)}</g>` : reel.frame(cfg.t);
  const top = 300, band = cfg.band || 800;
  s += `<rect x="0" y="0" width="1080" height="${band}" fill="${cfg.bg}"/><rect x="0" y="${band}" width="1080" height="12" fill="${C.ink}" opacity=".25"/>`;
  s += T(cfg.l1, top + 240, cfg.s, cfg.c1) + T(cfg.l2, top + 240 + cfg.s * 1.1, cfg.s, cfg.c2);
  s += `<rect x="370" y="322" width="340" height="62" rx="31" fill="${C.ink}"/><text x="540" y="366" font-family="Archivo" font-weight="900" font-size="40" text-anchor="middle" letter-spacing="-1" fill="#fff"><tspan fill="${C.peach}">[</tspan> BRACKET <tspan fill="${C.peach}">]</tspan></text>`;
  return s; } };
