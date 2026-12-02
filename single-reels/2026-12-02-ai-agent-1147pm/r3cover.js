const r = require('./r3.js');
module.exports = { dur: 0.04, frame() {
  let s = r.frame(9.4);
  // cover band over the headline area, big hook inside the centre 1080x1350
  s += `<rect x="0" y="0" width="1080" height="560" fill="#101014"/>`;
  s += `<text x="540" y="400" font-family="Archivo" font-weight="900" font-size="104" fill="#fff" text-anchor="middle" letter-spacing="-3">Booked at</text>`;
  s += `<text x="540" y="510" font-family="Archivo" font-weight="900" font-size="104" fill="#ff8360" text-anchor="middle" letter-spacing="-3">11:48 pm.</text>`;
  s += `<text x="540" y="250" font-family="Archivo" font-weight="900" font-size="34" fill="#ff8360" text-anchor="middle" letter-spacing="2">[ BRACKET ]</text>`;
  return s; } };
