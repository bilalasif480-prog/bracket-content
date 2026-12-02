const { C } = require('./lib');
const reel = require('./r2.js');
const T = (s, y, size, col) => `<text x="540" y="${y}" font-family="Archivo" font-weight="900" font-size="${size}" fill="${col}" text-anchor="middle" letter-spacing="-4">${s}</text>`;
process.env.NOHEAD = '1';
module.exports = { dur: 1, frame() {
  let s = reel.frame(2.2);
  s += `<rect x="0" y="0" width="1080" height="830" fill="${C.red}"/><rect x="0" y="830" width="1080" height="12" fill="${C.ink}" opacity=".25"/>`;
  s += T('Best coffee in town.', 560, 96, '#fff') + T('Empty café.', 740, 150, C.ink);
  s += `<rect x="370" y="1650" width="340" height="62" rx="31" fill="${C.ink}"/><text x="540" y="1694" font-family="Archivo" font-weight="900" font-size="40" text-anchor="middle" letter-spacing="-1" fill="#fff"><tspan fill="${C.peach}">[</tspan> BRACKET <tspan fill="${C.peach}">]</tspan></text>`;
  return s; } };
