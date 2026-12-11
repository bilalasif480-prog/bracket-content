// w6.js: week-06 small helpers (counter chip, stamp, chat rows, star row). Layouts stay per reel.
const { C, clamp, seg, eo, eb, f } = require('./lib');
const W = require('./w4');
const INK = '#201e1d';

// big counter chip: LABEL + number that pops each time it changes. n = current value
function chip(x, y, label, n, lastAt, t, o = {}) {
  const bg = o.bg || C.red, fg = o.fg || '#fff', w = o.w || 420, h = o.h || 132;
  const k = lastAt == null ? 0 : clamp((t - lastAt) / 0.25);
  const bump = lastAt == null ? 1 : 1 + 0.18 * Math.sin(Math.PI * k) * (k < 1 ? 1 : 0);
  let s = `<rect x="${x - w / 2 + 8}" y="${y - h / 2 + 10}" width="${w}" height="${h}" rx="30" fill="#000" opacity=".15"/>`;
  s += `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="30" fill="${bg}" stroke="${INK}" stroke-width="6"/>`;
  s += W.T(label, x - w / 2 + 34, y + 14, o.ls || 40, fg, { a: 'start', w: 900, ls: 0 });
  s += `<g transform="translate(${f(x + w / 2 - 80)} ${y}) scale(${f(bump)})">` + W.T(String(n), 0, 34, o.ns || 96, fg, { ls: -2 }) + `</g>`;
  return s;
}
// rubber stamp, rotated
function stamp(x, y, text, k, o = {}) {
  if (k <= 0) return '';
  const size = o.size || 44, w = text.length * size * 0.62 + 60, col = o.col || C.red;
  const sc = 1 + 0.6 * (1 - eo(clamp(k))), op = clamp(k * 3);
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${o.rot ?? -8}) scale(${f(sc)})" opacity="${f(op)}"><rect x="${f(-w / 2)}" y="${-size * 0.95}" width="${f(w)}" height="${size * 1.6}" rx="14" fill="${o.fill || 'rgba(255,255,255,.92)'}" stroke="${col}" stroke-width="7"/>` + W.T(text, 0, size * 0.18, size, col, { ls: 0 }) + `</g>`;
}
// chat bubble row inside a phone. side 'in' (left, grey) or 'out' (right, colour). returns {svg,h}
function chatRow(x, y, w, text, side, o = {}) {
  const size = o.size || 30, lines = text.split('|');
  const bw = Math.min(w * 0.82, Math.max(...lines.map(l => l.length)) * size * 0.55 + 48), bh = lines.length * size * 1.25 + 30;
  const bx = side === 'out' ? x + w - bw : x;
  const fill = side === 'out' ? (o.col || C.green) : '#ecebea', fg = side === 'out' ? '#fff' : INK;
  let s = `<rect x="${f(bx)}" y="${f(y)}" width="${f(bw)}" height="${f(bh)}" rx="26" fill="${fill}"/>`;
  lines.forEach((l, i) => s += W.T(l, bx + 24, y + 22 + size + i * size * 1.25, size, fg, { a: 'start', w: 800, ls: 0 }));
  if (o.time) s += W.T(o.time, side === 'out' ? bx + bw - 14 : bx + bw + 12, y + bh - 8, 20, '#8a847f', { a: side === 'out' ? 'end' : 'start', mono: 1, w: 700, ls: 0 });
  return { svg: s, h: bh };
}
// row of n stars
function starRow(x, y, n, r, col = C.gold, of = 5) {
  let s = '';
  for (let j = 0; j < of; j++) {
    let d = ''; const cx = x + j * r * 2.3;
    for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * 0.45 : r; d += (i ? 'L' : 'M') + f(cx + Math.cos(a) * rr) + ' ' + f(y + Math.sin(a) * rr); }
    s += `<path d="${d}Z" fill="${j < n ? col : '#d9d4cf'}"/>`;
  }
  return s;
}
// number of events in list that have happened by t, and time of the latest
function count(t, list) { const done = list.filter(a => t >= a); return [done.length, done.length ? done[done.length - 1] : null]; }

module.exports = { chip, stamp, chatRow, starRow, count };
