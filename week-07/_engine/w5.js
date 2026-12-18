// w5.js: week-05 extras. End card with the reel's own CTA word (rule 2) + "free check · no sales call",
// in four looks so no two reels in a row end the same way; a dog; a wall clock; a car.
const { C, clamp, seg, eo, eb, f } = require('./lib');
const W = require('./w4');
const INK = '#201e1d';

// end card: circle/slide reveal, [ BRACKET ], CTA pill (auto width), sub line. look: dark | red | paper | peach
function endCard(t, a, look, cta, sub, o = {}) {
  const lt = t - a; if (lt < 0) return '';
  const P = {
    dark: { bg: INK, br: C.peach, txt: '#fff', pill: C.red, pillTxt: '#fff', sub: '#d9d4cf' },
    red: { bg: C.red, br: INK, txt: '#fff', pill: INK, pillTxt: '#fff', sub: '#ffe2d6' },
    paper: { bg: C.paper, br: C.red, txt: INK, pill: C.red, pillTxt: '#fff', sub: '#5f5a56' },
    peach: { bg: C.peach, br: INK, txt: INK, pill: INK, pillTxt: '#fff', sub: INK },
  }[look];
  let s = '';
  const rv = o.reveal || 'circle';
  if (rv === 'circle') s += `<circle cx="540" cy="900" r="${f(1300 * eo(seg(lt, 0, 0.3)))}" fill="${P.bg}"/>`;
  else if (rv === 'up') s += `<rect x="0" y="${f(1920 * (1 - eo(seg(lt, 0, 0.3))))}" width="1080" height="1920" fill="${P.bg}"/>`;
  else s += `<rect x="${f(-1080 * (1 - eo(seg(lt, 0, 0.3))))}" y="0" width="1080" height="1920" fill="${P.bg}"/>`;
  const k = eb(seg(lt, 0.1, 0.5)), spread = (1 - eo(seg(lt, 0.15, 0.55))) * 140;
  s += `<g opacity="${f(clamp(lt / 0.15))}">`;
  s += `<text x="${f(150 + spread)}" y="760" font-family="Archivo" font-weight="900" font-size="170" fill="${P.br}" text-anchor="middle">[</text>`;
  s += `<text x="${f(930 - spread)}" y="760" font-family="Archivo" font-weight="900" font-size="170" fill="${P.br}" text-anchor="middle">]</text>`;
  s += `<text x="540" y="750" font-family="Archivo" font-weight="900" font-size="${f(128 * k)}" fill="${P.txt}" text-anchor="middle" letter-spacing="-4">BRACKET</text></g>`;
  const size = 66, w = cta.length * size * 0.62 + 120;
  const kc = eb(seg(lt, 0.4, 0.75)), pulse = 1 + 0.03 * Math.sin(lt * 7);
  s += W.pop(540, 975, kc * pulse, `<rect x="${f(540 - w / 2)}" y="905" width="${f(w)}" height="140" rx="70" fill="${P.pill}"/>` + W.T(cta, 540, 998, size, P.pillTxt, { ls: -1 }));
  const ks = clamp((lt - 0.8) / 0.3);
  s += W.T(sub || 'Free check · no sales call', 540, 1135, 46, P.sub, { w: 800, ls: -0.5, op: ks });
  if (o.share) s += W.T(o.share, 540, 1215, 34, P.sub, { w: 800, ls: 0, op: clamp((lt - 1.3) / 0.3), mono: 1 });
  return s;
}

// a fluffy dog, standing, facing +x. (x,y) = feet line centre.
function dog(x, y, t, o = {}) {
  const s = o.s ?? 1, col = o.col || '#e9d3b0', dk = o.dark || '#c9a679', dir = o.dir ?? 1;
  const wag = Math.sin(t * 16) * 18, hop = o.hop ? Math.abs(Math.sin(t * 8)) * 18 : 0;
  const leg = p => o.walk ? Math.sin(t * 9 + p) * 14 : 0;
  let g = '';
  g += `<ellipse cx="0" cy="4" rx="120" ry="14" fill="#000" opacity=".12"/>`;
  [[-70, 0], [-40, 2], [50, 1], [80, 3]].forEach(([lx, p]) => g += `<rect x="${f(lx - 13 + leg(p))}" y="-70" width="26" height="70" rx="12" fill="${dk}"/>`);
  g += `<path d="M-100 -120 q-40 ${f(-50 - wag)} -20 -80" stroke="${col}" stroke-width="22" fill="none" stroke-linecap="round" transform="rotate(${f(wag)} -100 -120)"/>`;
  for (let i = 0; i < 7; i++) g += `<circle cx="${-90 + i * 30}" cy="${-100 + (i % 2) * 8}" r="${46 - Math.abs(i - 3) * 3}" fill="${col}"/>`;
  g += `<circle cx="110" cy="-170" r="62" fill="${col}"/><circle cx="80" cy="-218" r="30" fill="${col}"/><circle cx="138" cy="-222" r="28" fill="${col}"/>`;
  g += `<path d="M64 -196 q-36 10 -30 70 q24 -6 40 -40z" fill="${dk}"/>`;
  g += `<ellipse cx="160" cy="-150" rx="34" ry="26" fill="${col}"/><circle cx="188" cy="-158" r="12" fill="${INK}"/>`;
  g += `<circle cx="126" cy="-184" r="${o.sleepy ? 2 : 8}" fill="${INK}"/>`;
  if (o.happy) g += `<path d="M150 -130 q14 12 28 -2" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M160 -126 q6 26 16 0" fill="#e0607e"/>`;
  if (o.bubbles) for (let i = 0; i < 6; i++) { const p = (t * 0.6 + i / 6) % 1; g += `<circle cx="${f(-80 + i * 40 + Math.sin(p * 9 + i) * 12)}" cy="${f(-140 - p * 160)}" r="${f(10 + i % 3 * 6)}" fill="#fff" stroke="#bfe3f2" stroke-width="4" opacity="${f(1 - p)}"/>`; }
  return `<g transform="translate(${f(x)} ${f(y - hop)}) scale(${f(dir * s)} ${f(s)})">${g}</g>`;
}

// wall clock with hands at h:m (h 0-12)
function clock(x, y, r, h, m, o = {}) {
  const ma = m * 6, ha = (h % 12) * 30 + m * 0.5;
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.face || '#fff'}" stroke="${INK}" stroke-width="${Math.max(6, r * 0.08)}"/>`;
  for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; s += `<path d="M${f(x + Math.sin(a) * r * .78)} ${f(y - Math.cos(a) * r * .78)} L${f(x + Math.sin(a) * r * .9)} ${f(y - Math.cos(a) * r * .9)}" stroke="${INK}" stroke-width="${f(r * .05)}" stroke-linecap="round"/>`; }
  s += `<path d="M${x} ${y} L${f(x + Math.sin(ha * Math.PI / 180) * r * .5)} ${f(y - Math.cos(ha * Math.PI / 180) * r * .5)}" stroke="${INK}" stroke-width="${f(r * .09)}" stroke-linecap="round"/>`;
  s += `<path d="M${x} ${y} L${f(x + Math.sin(ma * Math.PI / 180) * r * .74)} ${f(y - Math.cos(ma * Math.PI / 180) * r * .74)}" stroke="${o.hand || C.red}" stroke-width="${f(r * .06)}" stroke-linecap="round"/>`;
  return s + `<circle cx="${x}" cy="${y}" r="${f(r * .08)}" fill="${INK}"/>`;
}

// side-view car facing +x; (x,y) = road contact centre
function car(x, y, col, t, o = {}) {
  const s = o.s ?? 1, dir = o.dir ?? 1, spin = o.moving ? t * 600 : 0;
  let g = `<path d="M-200 -40 Q-200 -90 -150 -96 L-90 -100 L-40 -170 Q-20 -186 20 -186 H90 Q120 -186 140 -160 L180 -104 Q220 -98 220 -60 V-40 Q220 -20 200 -20 H-180 Q-200 -20 -200 -40 Z" fill="${col}" stroke="${INK}" stroke-width="6"/>`;
  g += `<path d="M-70 -104 L-30 -164 H40 V-104 Z" fill="#cfe9f5" stroke="${INK}" stroke-width="5"/><path d="M56 -104 V-164 H90 Q110 -164 124 -146 L154 -104 Z" fill="#cfe9f5" stroke="${INK}" stroke-width="5"/>`;
  for (const wx of [-120, 130]) g += `<g transform="translate(${wx} -20) rotate(${f(spin)})"><circle r="46" fill="${INK}"/><circle r="20" fill="#9aa3ad"/><path d="M-20 0 H20 M0 -20 V20" stroke="${INK}" stroke-width="5"/></g>`;
  if (o.driver) g += o.driver;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(dir * s)} ${f(s)})">${g}</g>`;
}

// paper card with a short line (generic UI card)
const pill = (x, y, w, h, fill, text, size, col = '#fff') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(h / 2)}" fill="${fill}"/>` + W.T(text, x + w / 2, y + h / 2 + size * .36, size, col, { ls: 0 });

module.exports = { endCard, dog, clock, car, pill };
