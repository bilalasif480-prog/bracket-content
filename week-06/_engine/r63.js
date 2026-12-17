// WEEK-06 #3 · Thu 17 Dec · Barber · website broken on a phone (sheet row 34) · Comment MOBILE
// Rebuilt 17 Dec 2026 (PM daily review), because the 11 Dec build predates Past mistakes 20–25:
//  - item 21: brand colours only (ink, red, paper, peach; green only for "booked"). Was navy, brass, mustard, sage stripes, forest green.
//  - item 20: own layout. Hook on red with a big tilted phone and a strip of five chairs that empty one by one
//    (no counter chip, no quote cards like the 16 Dec florist, no faces grid like the 15 Dec decorator).
//    Red end card that rises from below (last three: peach 16 Dec, paper 15 Dec, ink 14 Dec).
//  - items 23/25: the story beat is no longer an empty chair held for 2.8 s. He checks his site on his laptop (looks perfect),
//    shrugs, while people outside walk past on their phones. The fix ends with the chair full.
// - item 26: he looks worried while he checks his site, never smiling during the loss.
// Voice, timings, story and CTA unchanged (cues/r63.json).
// Owner feels: confused, then embarrassed (it looks fine to him). Customer feels: irritated, gives up.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 14.0;
const STORY = 3.3, TURN = 6.1, COST = 8.2, FIX = 10.15;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', MUTE = '#9a948f', GREY = '#5f5a56', DRED = '#c4260e';
const barber = { hair: 'spiky', hairCol: HAIR.black, skin: SKIN[2], top: '#fff', bottom: INK, acc: { beard: 1 }, blinkPh: .7 };
const FACES = [
  { hair: 'short', hairCol: HAIR.brown, skin: SKIN[0] }, { hair: 'buzz', hairCol: HAIR.black, skin: SKIN[4] },
  { hair: 'curly', hairCol: HAIR.dark, skin: SKIN[3] }, { hair: 'spiky', hairCol: HAIR.ginger, skin: SKIN[1] }, { hair: 'short', hairCol: HAIR.grey, skin: SKIN[2] },
];
function thumb(x, y, rot = -20, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})"><path d="M-55 0 Q-60 -150 0 -170 Q60 -150 55 0 L60 260 H-60 Z" fill="${SKIN[1]}" stroke="${INK}" stroke-width="6"/><path d="M-32 -120 Q0 -150 32 -120 L28 -60 Q0 -50 -28 -60 Z" fill="#f7dccb" stroke="${INK}" stroke-width="4"/></g>`;
}
// his website as it looks on a phone (broken): too-wide photo, tiny text running off, a menu stuck over the Book button
function brokenSite(x, y, w, h, jump, o = {}) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;
  const yy = y - jump;
  s += `<rect x="${x}" y="${yy}" width="${w * 1.35}" height="${h * .42}" fill="${INK}"/>` + W.T('YOUR BARBERS', x + 24, yy + 70, w * .1, PEACH, { a: 'start', ls: 2 });
  s += `<rect x="${x + 24}" y="${yy + 110}" width="${w * 1.2}" height="${h * .26}" rx="10" fill="${PEACH}"/>`;
  for (let i = 0; i < 6; i++) s += `<rect x="${x + 24}" y="${yy + h * .46 + i * 26}" width="${w * (1.1 - (i % 3) * .12)}" height="12" rx="6" fill="#d9d4cf"/>`;
  s += `<rect x="${x + w * .1}" y="${yy + h * .72}" width="${w * .8}" height="${h * .1}" rx="${h * .05}" fill="${RED}"/>` + W.T('Book now', x + w / 2, yy + h * .72 + h * .068, h * .05, '#fff', { ls: 0 });
  if (o.menu !== false) s += `<rect x="${x}" y="${y + h * .58}" width="${w}" height="${h * .42}" fill="${GREY}" opacity=".97"/>` + ['Home', 'About us', 'Gallery', 'Contact'].map((m, i) => W.T(m, x + 40, y + h * .58 + 70 + i * h * .085, h * .045, '#fff', { a: 'start', w: 800, ls: 0 })).join('') + W.T('✕', x + w - 50, y + h * .58 + 66, h * .05, '#fff');
  return s;
}
// his website as it looks on a laptop (fine)
function goodSite(x, y, w, h) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h * .26}" fill="${INK}"/>` + W.T('YOUR BARBERS', x + w / 2, y + h * .17, h * .1, PEACH, { ls: 2 }) +
    `<rect x="${x + w * .1}" y="${y + h * .34}" width="${w * .8}" height="${h * .3}" rx="10" fill="${PEACH}"/><rect x="${x + w * .3}" y="${y + h * .72}" width="${w * .4}" height="${h * .17}" rx="${h * .085}" fill="${RED}"/>` + W.T('Book now', x + w / 2, y + h * .72 + h * .12, h * .085, '#fff', { ls: 0 });
}
function clip(id, x, y, w, h, inner) { return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; }
// a small barber chair icon (top-left anchor at its centre-bottom)
function chairIcon(x, y, s, col, o = {}) {
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})"><rect x="-50" y="-130" width="34" height="100" rx="14" fill="${col}" stroke="${INK}" stroke-width="6"/><rect x="-50" y="-50" width="110" height="38" rx="14" fill="${col}" stroke="${INK}" stroke-width="6"/><rect x="0" y="-12" width="16" height="50" fill="${o.leg || MUTE}"/><ellipse cx="8" cy="40" rx="52" ry="10" fill="${o.leg || MUTE}"/></g>`;
}
function xMark(x, y, k, r = 40) {
  if (k <= 0) return '';
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(eb(clamp(k)))})"><circle r="${r}" fill="${RED}" stroke="#fff" stroke-width="6"/><path d="M${-r * .4} ${-r * .4} L${r * .4} ${r * .4} M${r * .4} ${-r * .4} L${-r * .4} ${r * .4}" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>`;
}

// ---------- 0–3.3 HOOK (red): five people try to tap Book, a menu is in the way; five chairs empty one by one ----------
const TRY = [-0.3, 0.35, 1.0, 1.65, 2.3];
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="${RED}"/>`;
  for (let i = 0; i < 12; i++) s += `<path d="M${i * 130 - 400} 1920 L${i * 130 + 200} 0" stroke="${DRED}" stroke-width="30" opacity=".35"/>`;
  const i = Math.max(0, TRY.filter(a => t >= a).length - 1), lt = t - TRY[i];
  const jump = 60 * Math.sin(Math.min(1, lt / .35) * Math.PI) * (lt > .18 ? 1 : 0);
  const shake = lt > .3 && lt < .6 ? Math.sin(lt * 70) * 6 : 0;
  const X0 = 250, Y0 = 470, PW = 640, PH = 1000;
  let ph = `<rect x="${X0 + 18}" y="${Y0 + 22}" width="${PW}" height="${PH}" rx="70" fill="#000" opacity=".2"/><rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" rx="70" fill="${INK}"/><rect x="${X0 + PW / 2 - 55}" y="${Y0 + 26}" width="110" height="22" rx="11" fill="#3a3735"/>`;
  ph += clip('h63', X0 + 24, Y0 + 70, PW - 48, PH - 110, brokenSite(X0 + 24, Y0 + 70, PW - 48, PH - 110, jump));
  if (lt > .3) ph += Z.stamp(X0 + PW / 2, Y0 + 520, 'GAVE UP', seg(lt, .3, .45), { size: 70, rot: -12 });
  s += `<g transform="rotate(-4 540 970) translate(${f(shake)} 0)">${ph}</g>`;
  // whose thumb: their face pops up beside the phone
  const fk = eb(seg(lt, 0, .2));
  s += W.pop(150, 640, fk, `<circle cx="150" cy="640" r="90" fill="#fff" stroke="${INK}" stroke-width="7"/>` + Ch.head(150, 650, t, { ...FACES[i], mood: lt > .3 ? 'grumpy' : 'smile', s: .85 }));
  const ty = 1330 + 260 * (1 - eo(seg(lt, 0, .18))) + 50 * seg(lt, .3, .55);
  s += thumb(650, ty, -18, 1.15);
  if (lt > .18 && lt < .5) s += `<circle cx="610" cy="1250" r="${f(30 + (lt - .18) * 300)}" fill="none" stroke="#fff" stroke-width="8" opacity="${f(1 - (lt - .18) / .32)}"/>`;
  // the chairs in his shop: one empties every time someone gives up
  s += `<rect x="0" y="1600" width="1080" height="320" fill="${INK}"/>`;
  const gone = TRY.filter(a => t >= a + .3).length;
  for (let j = 0; j < 5; j++) {
    const cx = 160 + j * 190, lost = j < gone, k = lost ? seg(t, TRY[j] + .3, TRY[j] + .5) : 0;
    s += chairIcon(cx, 1790, 1, lost ? GREY : RED, { leg: lost ? '#3a3735' : MUTE });
    if (!lost) s += Ch.head(cx - 20, 1640, t + j, { ...FACES[j], mood: 'smile', s: .42 });
    s += xMark(cx + 40, 1660, k, 30);
  }
  s += W.T(`${gone} ${gone === 1 ? 'booking' : 'bookings'} lost today`, 540, 1880, 44, '#fff', { mono: 1, w: 700, ls: 0, op: gone ? 1 : 0 });
  s += S.head(t, -2, '*Five* *people* tried | to book him today. | All five gave up.', { col: '#fff', acc: INK, size: 80, y: 110 });
  return s;
}

// ---------- shop (paper wall, peach stripes, ink floor) ----------
function shopBg(t) {
  let s = W.room(t, { wall: PAPER, floor: INK, pattern: 'stripes', pcol: 'rgba(255,131,96,.18)', fy: 1500 });
  for (let x = 0; x < 1080; x += 120) for (let y = 1500; y < 1920; y += 120) s += `<rect x="${x + ((y / 120) % 2) * 60}" y="${y}" width="60" height="60" fill="#fff" opacity=".06"/>`;
  return s;
}
function bigChair(x, col = RED) {
  return `<rect x="${x}" y="1180" width="240" height="70" rx="20" fill="${col}" stroke="${INK}" stroke-width="6"/><rect x="${x}" y="1000" width="60" height="210" rx="20" fill="${col}" stroke="${INK}" stroke-width="6"/><rect x="${x + 100}" y="1250" width="40" height="200" fill="${MUTE}"/><ellipse cx="${x + 120}" cy="1470" rx="120" ry="24" fill="${MUTE}"/>`;
}

// ---------- 3.3–6.1 STORY (paper): his chair is empty; he checks his site on his laptop, it looks perfect, he shrugs ----------
function story(t) {
  const lt = t - STORY;
  let s = shopBg(t);
  // shop window: people walk past outside, eyes on their phones
  s += `<rect x="560" y="470" width="470" height="360" rx="14" fill="${PALE}" stroke="${INK}" stroke-width="10"/>`;
  let out = '';
  for (let j = 0; j < 3; j++) { const x = 1080 - ((lt * 260 + j * 210) % 640); out += Ch.person(x, 900, t + j, { hair: ['short', 'long', 'buzz'][j], female: j === 1, hairCol: [HAIR.brown, HAIR.dark, HAIR.black][j], skin: SKIN[(j * 2) % 5], top: [INK, PEACH, GREY][j], bottom: INK, pose: 'phone', mood: 'smile', s: .55, dir: -1 }); }
  s += `<clipPath id="win63"><rect x="565" y="475" width="460" height="350" rx="10"/></clipPath><g clip-path="url(#win63)">${out}</g>`;
  s += `<path d="M795 470 V830" stroke="${INK}" stroke-width="8"/>`;
  s += W.clockWall(320, 600, 80, t, 2.2);
  // the empty chair
  s += bigChair(70);
  // his counter with the laptop: the site looks perfect
  s += W.counter(540, 1260, 520, 240, PEACH, '#e56a48');
  const lk = eb(seg(t, STORY + .2, STORY + .5));
  s += W.pop(800, 1120, lk, `<rect x="640" y="990" width="320" height="220" rx="12" fill="${INK}"/>` + goodSite(654, 1004, 292, 192) + `<path d="M610 1210 h380 l-20 30 h-340 z" fill="${GREY}"/>`);
  if (lt > 1.0) s += W.pop(890, 960, eb(seg(lt, 1.0, 1.25)), `<rect x="760" y="914" width="260" height="72" rx="36" fill="${C.green}"/>` + W.T('Looks fine ✓', 890, 962, 34, '#fff', { ls: 0 }));
  const pose = lt > 1.4 ? 'shrug' : 'point';
  s += Ch.person(470, 1560, t, { ...barber, pose, mood: 'sad', s: 1, dir: lt > 1.4 ? -1 : 1 });
  if (lt > 1.5) [[380, 840, 0], [450, 790, .15], [520, 830, .3]].forEach(([x, y, d]) => s += W.T('?', x, y - 20 * Math.sin((lt + d) * 6), 90, RED, { op: seg(lt, 1.5 + d, 1.7 + d) }));
  s += S.head(t, STORY + .05, 'His chair: *empty.* | He had no idea why.', { col: INK, acc: RED, size: 84, y: 180 });
  return s;
}

// ---------- 6.1–8.2 TURN (ink): perfect on his laptop, broken on a phone ----------
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  const k1 = eb(seg(t, TURN, TURN + .3)), k2 = eb(seg(t, TURN + .55, TURN + .85));
  let lap = `<rect x="50" y="700" width="520" height="350" rx="16" fill="#3a3735"/>` + goodSite(66, 716, 488, 318) + `<path d="M20 1050 h580 l-30 36 h-520 z" fill="${GREY}"/>`;
  lap += W.T('On his laptop', 310, 1170, 44, '#fff', { ls: -1 }) + `<circle cx="310" cy="1270" r="54" fill="${C.green}"/>` + W.T('✓', 310, 1295, 70, '#fff');
  s += W.pop(310, 900, k1, lap);
  const sh = t > TURN + 1.0 ? Math.sin(t * 40) * 5 : 0;
  let ph = `<rect x="${640 + sh}" y="560" width="390" height="780" rx="50" fill="#3a3735" stroke="${GREY}" stroke-width="4"/>` + clip('t63', 656 + sh, 610, 358, 690, brokenSite(656 + sh, 610, 358, 690, 24 * Math.sin(t * 9)));
  if (t > TURN + 1.0) ph += thumb(880, 1200 - 30 * Math.abs(Math.sin(t * 7)), -18, .75);
  ph += W.T('On a phone', 835, 1430, 44, '#fff', { ls: -1 }) + `<circle cx="835" cy="1520" r="54" fill="${RED}"/>` + W.T('✕', 835, 1545, 64, '#fff');
  s += W.pop(835, 950, k2, ph);
  s += S.head(t, TURN + .05, 'Perfect on his laptop. | *Broken* *on* *a* *phone.*', { col: '#fff', acc: PEACH, size: 80, y: 240 });
  return s;
}

// ---------- 8.2–10.15 COST (peach): next door, one tap, booked ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  for (let y = 0; y < 1920; y += 140) s += `<rect x="0" y="${y}" width="1080" height="70" fill="#fff" opacity=".08"/>`;
  const X0 = 240, Y0 = 560, PW = 600, PH = 900, lt = t - COST;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="#fff"/><rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="140" fill="${INK}"/>` + W.T('BARBER NEXT DOOR', X0 + PW / 2, Y0 + 150, 40, '#fff', { ls: 2 });
  ['10:00', '12:30', '2:30'].forEach((tm, i) => inner += `<rect x="${X0 + 60}" y="${Y0 + 250 + i * 120}" width="${PW - 120}" height="96" rx="20" fill="${i === 2 && lt > .9 ? C.green : PAPER}"/>` + W.T(tm, X0 + PW / 2, Y0 + 312 + i * 120, 44, i === 2 && lt > .9 ? '#fff' : INK, { mono: 1, w: 700, ls: 0 }));
  inner += `<rect x="${X0 + 60}" y="${Y0 + PH - 210}" width="${PW - 120}" height="120" rx="60" fill="${RED}"/>` + W.T(lt > .9 ? 'Booked ✓' : 'Book', X0 + PW / 2, Y0 + PH - 132, 56, '#fff');
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, COST, COST + .3)), demo: false });
  s += thumb(X0 + PW / 2 + 60, 1500 - 140 * eo(seg(lt, .4, .7)) + 700 * seg(lt, .8, 1.1), -15, 1);
  s += S.head(t, COST + .05, 'Next door: | *one* *tap.* Booked.', { col: INK, acc: '#fff', size: 92, y: 230 });
  return s;
}

// ---------- 10.15–14 FIX (paper shop): his site rebuilt for phones; bookings land and his chair is full ----------
const BK = [11.0, 11.7, 12.4];
function fix(t) {
  let s = shopBg(t);
  s += W.clockWall(140, 560, 70, t, .5);
  // the chair, now with a customer under a cape, and the barber at work
  s += `<g transform="translate(-20 70)">` + bigChair(40) + `<path d="M50 1250 Q120 1040 200 1070 Q280 1040 350 1250 Z" fill="${INK}"/>` + Ch.head(200, 1000, t, { ...FACES[1], mood: 'happy', s: .75 }) + `</g>`;
  s += Ch.person(415, 1560, t, { ...barber, pose: 'reach', mood: 'happy', s: 1.0, dir: -1 });
  const bz = Math.sin(t * 80) * 3;
  s += `<rect x="${f(262 + bz)}" y="1010" width="38" height="92" rx="14" fill="${GREY}" stroke="#fff" stroke-width="3" transform="rotate(-25 281 1056)"/>`;
  // his new site on a phone
  const X0 = 520, Y0 = 560, PW = 520, PH = 900;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="#fff"/><rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="140" fill="${INK}"/>` + W.T('YOUR BARBERS', X0 + PW / 2, Y0 + 155, 42, PEACH, { ls: 2 });
  ['1:00', '2:30', '4:00'].forEach((tm, i) => { const on = t > BK[i]; inner += `<rect x="${X0 + 50}" y="${Y0 + 250 + i * 125}" width="${PW - 100}" height="100" rx="22" fill="${on ? C.green : PAPER}"/>` + W.T(on ? tm + '  Booked ✓' : tm, X0 + PW / 2, Y0 + 314 + i * 125, 42, on ? '#fff' : INK, { mono: 1, w: 700, ls: 0 }); });
  inner += `<rect x="${X0 + 50}" y="${Y0 + PH - 210}" width="${PW - 100}" height="120" rx="60" fill="${RED}"/>` + W.T('Book in one tap', X0 + PW / 2, Y0 + PH - 133, 46, '#fff');
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, FIX + .05, FIX + .4)), demo: false });
  // each booking taps in
  BK.forEach(a => { const lt = t - a; if (lt > -.25 && lt < .3) s += thumb(X0 + PW / 2 + 40, Y0 + PH - 120 + 160 * Math.abs(lt) * 3, -15, .8); });
  if (t > BK[2]) s += confetti(X0 + PW / 2, 1450, BK[2], t, 22);
  s += S.head(t, FIX + .1, 'Now booking him | takes *one* *tap.*', { col: INK, acc: RED, size: 84, y: 180 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PAPER, 0.4) + S.wipe(t, TURN, INK, 0.4) + S.wipe(t, COST, PEACH, 0.4) + S.wipe(t, FIX, RED, 0.45);
    s += V.endCard(t, END, 'red', 'Comment MOBILE', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
