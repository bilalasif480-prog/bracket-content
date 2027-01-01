// w9.js: week-09 small props (big readable cards, clip panels, sponge, search rows, map pins, lash tray).
// Layouts stay per reel. Brand colours only (ink, red, peach, paper; green only for done/booked).
const { C, clamp, seg, eo, eb, f } = require('./lib');
const W = require('./w4');
const INK = '#201e1d', GREY = '#5f5a56', MUTE = '#9a948f', PALE = '#ffe2d6';
// a big readable card (44 px+): bg, text colour, stroke; lines split by |
function card(x, y, w, h, text, o = {}) {
  const size = o.size || 46, lines = text.split('|'), bg = o.bg || '#fff', fg = o.fg || INK;
  let s = `<rect x="${f(x + 8)}" y="${f(y + 12)}" width="${w}" height="${h}" rx="${o.rx ?? 30}" fill="#000" opacity=".16"/>`;
  s += `<rect x="${f(x)}" y="${f(y)}" width="${w}" height="${h}" rx="${o.rx ?? 30}" fill="${bg}" stroke="${o.stroke || INK}" stroke-width="${o.sw ?? 7}"/>`;
  const y0 = y + h / 2 - (lines.length - 1) * size * .6 + size * .36;
  lines.forEach((l, i) => s += W.T(l, o.a === 'start' ? x + 34 : x + w / 2, y0 + i * size * 1.2, size, fg, { a: o.a || 'middle', ls: o.ls ?? -1 }));
  return s;
}
// clip a rectangle panel
function clip(id, x, y, w, h, inner, rx = 0) {
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}
// car-wash sponge in a hand position
const sponge = (x, y, rot = 0) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><rect x="-58" y="-38" width="116" height="76" rx="22" fill="${C.peach}" stroke="${INK}" stroke-width="6"/><circle cx="-24" cy="-8" r="7" fill="#e5663f"/><circle cx="12" cy="10" r="6" fill="#e5663f"/><circle cx="32" cy="-14" r="5" fill="#e5663f"/></g>`;
// soap bubbles drifting up (light things drift)
function bubbles(x, y, t, n = 6, spread = 160) {
  let s = '';
  for (let i = 0; i < n; i++) { const p = (t * .5 + i / n) % 1; s += `<circle cx="${f(x + Math.sin(i * 2.3) * spread * .5 + Math.sin(p * 6 + i) * 14)}" cy="${f(y - p * 260)}" r="${f(10 + (i % 3) * 7)}" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-width="3" opacity="${f(1 - p)}"/>`; }
  return s;
}
// map pin
function pin(x, y, col, k = 1, label, o = {}) {
  if (k <= 0) return '';
  const d = (1 - eo(k)) * -120;
  let s = `<g transform="translate(${f(x)} ${f(y + d)})" opacity="${f(clamp(k * 3))}"><path d="M0 0 C-50 -60 -56 -80 -56 -104 A56 56 0 1 1 56 -104 C56 -80 50 -60 0 0 Z" fill="${col}" stroke="${INK}" stroke-width="6"/><circle cx="0" cy="-104" r="22" fill="#fff"/></g>`;
  if (label) s += `<g opacity="${f(clamp(k * 2))}">` + card(x - (o.w || 380) / 2, y + 14, o.w || 380, 92, label, { size: o.size || 40, bg: o.bg || '#fff', fg: o.fg || INK, sw: 5, rx: 22 }) + `</g>`;
  return s;
}
// the lash tray: a small card of lashes on a strip, state '' | 'lost' | 'ok'
function lashes(x, y, s = 1) {
  let g = `<rect x="-120" y="-44" width="240" height="88" rx="16" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  for (let i = 0; i < 4; i++) { g += `<path d="M${-96 + i * 56} 14 q24 -10 44 0" stroke="${INK}" stroke-width="5" fill="none"/>`; for (let j = 0; j < 6; j++) g += `<path d="M${-92 + i * 56 + j * 7} 10 l${-4 + j * 2} -26" stroke="${INK}" stroke-width="3"/>`; }
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${g}</g>`;
}
// big red cross tag
const xTag = (x, y, k, text = '✕', size = 60) => k <= 0 ? '' : W.pop(x, y, eb(k), `<circle cx="${x}" cy="${y}" r="${size * .8}" fill="${C.red}" stroke="${INK}" stroke-width="6"/>` + W.T(text, x, y + size * .34, size, '#fff'));
module.exports = { card, clip, sponge, bubbles, pin, lashes, xTag, PALE, GREY, MUTE, INK };
