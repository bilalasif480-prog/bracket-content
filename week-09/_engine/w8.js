// w8.js: week-08 small props (cups, spinner, thumb, rise, tally, house front, van, chat bubble). Layouts stay per reel.
const { C, clamp, seg, eo, f } = require('./lib');
const W = require('./w4');
const INK = '#201e1d', GREY = '#5f5a56', MUTE = '#9a948f', PALE = '#ffe2d6', SKIN0 = '#f6d1b1';
const rise = (k, inner, d = 120) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;
const slideX = (k, inner, d = 300) => k <= 0 ? '' : `<g transform="translate(${f(d * (1 - eo(k)))} 0)" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;
const thumb = (x, y, rot = -24, skin = SKIN0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><path d="M-46 0 Q-50 -125 0 -145 Q50 -125 46 0 L52 260 H-52 Z" fill="${skin}" stroke="${INK}" stroke-width="6"/></g>`;
const ring = (x, y, k) => k <= 0 || k >= 1 ? '' : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(26 + 60 * k)}" fill="none" stroke="${INK}" stroke-width="7" opacity="${f(1 - k)}"/>`;
// loading spinner (8 dots, one bright)
function spinner(x, y, r, t, col = INK) {
  let s = ''; const on = Math.floor(t * 12) % 8;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += `<circle cx="${f(x + Math.sin(a) * r)}" cy="${f(y - Math.cos(a) * r)}" r="${f(r * .18)}" fill="${col}" opacity="${f(((i - on + 8) % 8) === 0 ? 1 : .25 + .08 * ((i - on + 8) % 8))}"/>`; }
  return s;
}
// takeaway cup: state 0 plain, 'lost' red sleeve + ✕, 'ok' green sleeve + ✓
function cup(x, y, s, state, k = 1) {
  const sl = state === 'lost' ? C.red : state === 'ok' ? C.green : MUTE;
  let g = `<path d="M-50 -150 L50 -150 L40 0 L-40 0 Z" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="-58" y="-176" width="116" height="30" rx="10" fill="${INK}"/>`;
  g += `<path d="M-46 -105 L46 -105 L42 -50 L-42 -50 Z" fill="${sl}" stroke="${INK}" stroke-width="5"/>`;
  if (state) g += `<g transform="scale(${f(.6 + .4 * eo(k))})">` + W.T(state === 'lost' ? '✕' : '✓', 0, -62, 44, '#fff') + `</g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">${g}</g>`;
}
// chat bubble: side 'in' (grey, left) or 'out' (colour, right); lines split by |
function bubble(x, y, w, text, side, o = {}) {
  const size = o.size || 34, lines = text.split('|');
  const bw = Math.min(w, Math.max(...lines.map(l => l.length)) * size * .56 + 52), bh = lines.length * size * 1.22 + 34;
  const bx = side === 'out' ? x + w - bw : x;
  const fill = o.fill || (side === 'out' ? C.green : '#ecebea'), fg = o.fg || (side === 'out' ? '#fff' : INK);
  let s = `<rect x="${f(bx)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}" rx="28" fill="${fill}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="5"` : ''}/>`;
  lines.forEach((l, i) => s += W.T(l, bx + 26, y + 24 + size + i * size * 1.22, size, fg, { a: 'start', w: 800, ls: 0 }));
  return { svg: s, h: bh };
}
// a little time label
const timeTag = (x, y, s, col = INK, size = 34) => W.T(s, x, y, size, col, { mono: 1, w: 700, ls: 1 });
module.exports = { rise, slideX, thumb, ring, spinner, cup, bubble, timeTag, PALE, GREY, MUTE };
// side-view van facing +x; (x,y) = road contact centre; label on the side
function van(x, y, col, label, t, o = {}) {
  const s = o.s ?? 1, dir = o.dir ?? 1, spin = o.moving ? t * 600 : 0, lc = o.lc || '#fff';
  let g = `<path d="M-260 -40 V-250 Q-260 -270 -240 -270 H120 Q150 -270 170 -240 L230 -150 Q260 -140 260 -100 V-40 Q260 -20 240 -20 H-240 Q-260 -20 -260 -40 Z" fill="${col}" stroke="${INK}" stroke-width="7"/>`;
  g += `<path d="M130 -250 L190 -160 H120 V-250 Z" fill="#cfe9f5" stroke="${INK}" stroke-width="5"/>`;
  if (label) g += `<g transform="scale(${dir} 1)">` + W.T(label, dir * -60, -130, 52, lc, { ls: 1 }) + `</g>`;
  if (o.key) g += `<g transform="translate(-200 -200)"><circle r="22" fill="none" stroke="${lc}" stroke-width="9"/><path d="M22 0 H70 M54 0 V16 M66 0 V12" stroke="${lc}" stroke-width="9"/></g>`;
  for (const wx of [-150, 160]) g += `<g transform="translate(${wx} -20) rotate(${f(spin)})"><circle r="50" fill="${INK}"/><circle r="22" fill="#9aa3ad"/><path d="M-22 0 H22 M0 -22 V22" stroke="${INK}" stroke-width="5"/></g>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(dir * s)} ${f(s)})">${g}</g>`;
}
function stars(x, y, n, r, of = 5) {
  let s = '';
  for (let j = 0; j < of; j++) { let d = ''; const cx = x + j * r * 2.3; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ' ' + f(y + Math.sin(a) * rr); } s += `<path d="${d}Z" fill="${j < n ? '#ff8360' : '#d9d4cf'}" stroke="${INK}" stroke-width="2"/>`; }
  return s;
}
module.exports.van = van; module.exports.stars = stars;
