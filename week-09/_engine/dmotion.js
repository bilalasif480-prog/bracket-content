// dmotion.js: movement rules taken from the "director" skill (17 Dec 2026, Bilal: keep only the useful parts).
// Use in every reel: no flat-speed moves, a wind-up before big moves, follow-through after they stop,
// one bright spot on the hero, one slow eased camera per beat. Pure functions of t, so frames are repeatable.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = k => 1 - Math.pow(1 - clamp(k), 3);
const eio = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const lerp = (a, b, k) => a + (b - a) * k;
const f = n => (+n).toFixed(2);
const INK = '#201e1d';
// wind-up then launch: 0 -> pulls back to -pull (10-15% of the move, ~1/3 of the time) -> 1
function wind(t, a, b, pull = .12, w = .33) {
  if (t <= a) return 0; if (t >= b) return 1;
  const k = (t - a) / (b - a);
  if (k < w) return -pull * eio(k / w);
  return -pull + (1 + pull) * eo((k - w) / (1 - w));
}
// follow-through: a loose part (hair, head, tag, hanging pill) keeps swinging after the body stops, then settles.
// freq: swings per second (heavy .8, light 2.5); damp: higher = shorter swing
function settle(t, a, amp, freq = 2.2, damp = 4.5) {
  if (t < a) return 0; const d = t - a;
  return amp * Math.exp(-damp * d) * Math.sin(2 * Math.PI * freq * d);
}
// heavy landing: falls in under gravity, lands at speed, tiny squash on contact. Returns null before a.
function drop(t, a, d = .32, h = 160) { if (t < a) return null; const k = clamp((t - a) / d); return { y: (1 - k * k) * -h, sq: k >= 1 ? settle(t, a + d, .1, 3, 7) : 0, op: clamp((t - a) / .12) }; }
// one bright spot on the hero; the world around it darker (dark .2-.35)
function light(x, y, r = 520, dark = .3) {
  const id = 'lt' + Math.round(x) + Math.round(y);
  return `<radialGradient id="${id}" cx="${x}" cy="${y}" r="${r * 1.9}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${INK}" stop-opacity="0"/><stop offset=".45" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity="${dark}"/></radialGradient><rect width="1080" height="1920" fill="url(#${id})"/>`;
}
// one slow eased camera per beat (push in for feeling, pull out for scale); wrap the scene, then draw headlines on top
function cam(svg, t, a, b, z0, z1, cx, cy, dx = 0, dy = 0) {
  const k = eio(seg(t, a, b)), z = lerp(z0, z1, k);
  return `<g transform="translate(${f(cx + dx * k)} ${f(cy + dy * k)}) scale(${f(z)}) translate(${-cx} ${-cy})">${svg}</g>`;
}
// stagger: start time of item i in a group (0.05-0.15 s apart, never the same frame)
const stagger = (a, i, gap = .1) => a + i * gap;
module.exports = { wind, settle, drop, light, cam, stagger, eio };
