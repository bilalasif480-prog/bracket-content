// WEEK-06 #3 · Thu 17 Dec · Barber · website broken on a phone (sheet row 34) · Comment MOBILE
// Owner feels: confused, then embarrassed (it looks fine to him). Customer feels: irritated, gives up.
// Beats: five thumbs try to tap Book, a menu covers it, page jumps, gave up 1→5 → empty chair, no idea why →
// perfect on his laptop, broken on a phone → next door: one tap, booked → his site: one-tap booking, bookings land.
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
const NAVY = '#1f2a44', BRASS = '#c99a3b';
const barber = { hair: 'spiky', hairCol: HAIR.black, skin: SKIN[2], top: '#fff', bottom: '#2f3a4a', acc: { beard: 1 }, blinkPh: .7 };
const FACES = [
  { hair: 'short', hairCol: HAIR.brown, skin: SKIN[0] }, { hair: 'buzz', hairCol: HAIR.black, skin: SKIN[4] },
  { hair: 'curly', hairCol: HAIR.dark, skin: SKIN[3] }, { hair: 'spiky', hairCol: HAIR.ginger, skin: SKIN[1] }, { hair: 'short', hairCol: HAIR.grey, skin: SKIN[2] },
];
function thumb(x, y, rot = -20, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})"><path d="M-55 0 Q-60 -150 0 -170 Q60 -150 55 0 L60 260 H-60 Z" fill="${SKIN[1]}" stroke="${INK}" stroke-width="6"/><path d="M-32 -120 Q0 -150 32 -120 L28 -60 Q0 -50 -28 -60 Z" fill="#f7dccb" stroke="${INK}" stroke-width="4"/></g>`;
}
// his website, as it looks on a phone (broken) — x,y top-left of screen area, w width
function brokenSite(x, y, w, h, t, jump, o = {}) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;
  const yy = y - jump;
  s += `<rect x="${x}" y="${yy}" width="${w * 1.35}" height="${h * .42}" fill="${NAVY}"/>` + W.T('YOUR BARBERS', x + 24, yy + 70, w * .1, BRASS, { a: 'start', ls: 2 });
  s += `<rect x="${x + 24}" y="${yy + 110}" width="${w * 1.2}" height="${h * .26}" rx="10" fill="#38476b"/>`; // too-wide photo running off the screen
  for (let i = 0; i < 6; i++) s += `<rect x="${x + 24}" y="${yy + h * .46 + i * 26}" width="${w * (1.1 - (i % 3) * .12)}" height="12" rx="6" fill="#cfcac5"/>`; // tiny text, runs off the edge
  s += `<rect x="${x + w * .1}" y="${yy + h * .72}" width="${w * .8}" height="${h * .1}" rx="${h * .05}" fill="${C.red}"/>` + W.T('Book now', x + w / 2, yy + h * .72 + h * .068, h * .05, '#fff', { ls: 0 });
  // the menu that covers the Book button
  if (o.menu !== false) s += `<rect x="${x}" y="${y + h * .58}" width="${w}" height="${h * .42}" fill="${INK}" opacity=".96"/>` + ['Home', 'About us', 'Gallery', 'Contact'].map((m, i) => W.T(m, x + 40, y + h * .58 + 70 + i * h * .085, h * .045, '#fff', { a: 'start', w: 800, ls: 0 })).join('') + W.T('✕', x + w - 50, y + h * .58 + 66, h * .05, '#fff');
  return s;
}
function clip(id, x, y, w, h, inner) { return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; }

// ---------- 0–3.3 HOOK: five people try to tap Book ----------
const TRY = [-0.3, 0.35, 1.0, 1.65, 2.3];
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="#e9dfd2"/>`;
  for (let i = 0; i < 9; i++) s += `<rect x="${i * 130 - 20}" y="0" width="60" height="1920" fill="#e2d6c6"/>`;
  const i = Math.max(0, TRY.filter(a => t >= a).length - 1), lt = t - TRY[i];
  const jump = 60 * Math.sin(Math.min(1, lt / .35) * Math.PI) * (lt > .18 ? 1 : 0);
  const X0 = 220, Y0 = 640, PW = 680, PH = 880;
  s += `<rect x="${X0}" y="${Y0}" width="${PW}" height="${PH}" rx="70" fill="${INK}"/>`;
  s += clip('h63', X0 + 24, Y0 + 70, PW - 48, PH - 110, brokenSite(X0 + 24, Y0 + 70, PW - 48, PH - 110, t, jump));
  // whose thumb: a small face in the corner
  s += `<circle cx="${X0 - 70}" cy="${Y0 + 160}" r="78" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(X0 - 70, Y0 + 168, t, { ...FACES[i], mood: lt > .3 ? 'grumpy' : 'smile', s: .75 });
  // the thumb comes in, taps the menu where the button should be
  const ty = 1300 + 220 * (1 - eo(seg(lt, 0, .18))) + 40 * seg(lt, .3, .55);
  s += thumb(640, ty, -18, 1.1);
  if (lt > .18 && lt < .5) s += `<circle cx="600" cy="1220" r="${f(30 + (lt - .18) * 300)}" fill="none" stroke="${C.red}" stroke-width="8" opacity="${f(1 - (lt - .18) / .32)}"/>`;
  if (lt > .3) s += Z.stamp(540, 1060, 'GAVE UP', seg(lt, .3, .45), { size: 64, rot: -12 });
  const [n, last] = Z.count(t, TRY.map(a => a + .3));
  s += Z.chip(770, 530, 'GAVE UP', n, last, t, { w: 380, h: 110, ns: 84 });
  s += S.head(t, -2, '*Five* *people* tried | to book him today. | All five gave up.', { col: INK, acc: C.red, size: 76, y: 120 });
  return s;
}

// ---------- 3.3–6.1 STORY: the empty chair ----------
function shop(t, mood) {
  let s = W.room(t, { wall: '#d7e4e1', floor: '#e8e2d8', pattern: 'stripes', pcol: 'rgba(0,0,0,.05)', fy: 1440 });
  for (let x = 0; x < 1080; x += 120) for (let y = 1440; y < 1920; y += 120) s += `<rect x="${x + ((y / 120) % 2) * 60}" y="${y}" width="60" height="60" fill="#2f2b29" opacity=".15"/>`;
  s += `<rect x="120" y="640" width="380" height="420" rx="16" fill="#eef7fb" stroke="${BRASS}" stroke-width="14"/>`;
  // the chair
  s += `<rect x="200" y="1130" width="240" height="70" rx="20" fill="${C.red}" stroke="${INK}" stroke-width="6"/><rect x="200" y="960" width="60" height="200" rx="20" fill="${C.red}" stroke="${INK}" stroke-width="6"/><rect x="300" y="1200" width="40" height="200" fill="#9aa3ad"/><ellipse cx="320" cy="1420" rx="120" ry="24" fill="#9aa3ad"/>`;
  s += Ch.person(780, 1480, t, { ...barber, pose: 'phoneIdle', mood: mood, s: 1.05 });
  // clippers buzzing in his hand
  const bz = Math.sin(t * 80) * 4;
  s += `<rect x="${f(820 + bz)}" y="1100" width="44" height="110" rx="14" fill="${INK}"/><rect x="${f(824 + bz)}" y="1086" width="36" height="22" fill="#cfcac5"/>`;
  s += W.clockWall(880, 720, 90, t, 1.2);
  return s;
}
function story(t) {
  let s = shop(t, 'sad');
  s += S.head(t, STORY + .05, 'His chair: *empty.* | He had no idea why.', { col: INK, acc: C.red, size: 84, y: 240 });
  return s;
}

// ---------- 6.1–8.2 TURN: laptop vs phone ----------
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="${NAVY}"/>`;
  const k1 = eb(seg(t, TURN, TURN + .3)), k2 = eb(seg(t, TURN + .55, TURN + .85));
  // laptop: looks great
  let lap = `<rect x="50" y="700" width="520" height="350" rx="16" fill="${INK}"/><rect x="66" y="716" width="488" height="318" fill="${NAVY}"/>` + W.T('YOUR BARBERS', 310, 790, 40, BRASS, { ls: 2 }) + `<rect x="110" y="820" width="400" height="110" rx="10" fill="#38476b"/><rect x="200" y="955" width="220" height="56" rx="28" fill="${C.red}"/>` + W.T('Book now', 310, 993, 28, '#fff', { ls: 0 }) + `<path d="M20 1050 h580 l-30 36 h-520 z" fill="#5a5552"/>`;
  lap += W.T('On his laptop', 310, 1170, 44, '#fff', { ls: -1 }) + `<circle cx="310" cy="1270" r="54" fill="${C.green}"/>` + W.T('✓', 310, 1295, 70, '#fff');
  s += W.pop(310, 900, k1, lap);
  // phone: broken
  let ph = `<rect x="640" y="560" width="390" height="780" rx="50" fill="${INK}"/>` + clip('t63', 656, 610, 358, 690, brokenSite(656, 610, 358, 690, t, 24 * Math.sin(t * 9)));
  if (t > TURN + 1.0) ph += thumb(880, 1200 - 30 * Math.abs(Math.sin(t * 7)), -18, .75);
  ph += W.T('On a phone', 835, 1430, 44, '#fff', { ls: -1 }) + `<circle cx="835" cy="1520" r="54" fill="${C.red}"/>` + W.T('✕', 835, 1545, 64, '#fff');
  s += W.pop(835, 950, k2, ph);
  s += S.head(t, TURN + .05, 'Perfect on his laptop. | *Broken* *on* *a* *phone.*', { col: '#fff', acc: C.peach, size: 80, y: 240 });
  return s;
}

// ---------- 8.2–10.15 COST: next door, one tap ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="#f2c46b"/>`;
  const X0 = 240, Y0 = 560, PW = 600, PH = 900, lt = t - COST;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="#fff"/><rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="140" fill="#2f5d50"/>` + W.T('BARBER NEXT DOOR', X0 + PW / 2, Y0 + 150, 40, '#fff', { ls: 2 });
  ['10:00', '12:30', '2:30'].forEach((tm, i) => inner += `<rect x="${X0 + 60}" y="${Y0 + 250 + i * 120}" width="${PW - 120}" height="96" rx="20" fill="${i === 2 && lt > .9 ? C.green : '#eef2ef'}"/>` + W.T(tm, X0 + PW / 2, Y0 + 312 + i * 120, 44, i === 2 && lt > .9 ? '#fff' : INK, { mono: 1, w: 700, ls: 0 }));
  inner += `<rect x="${X0 + 60}" y="${Y0 + PH - 210}" width="${PW - 120}" height="120" rx="60" fill="${C.red}"/>` + W.T(lt > .9 ? 'Booked ✓' : 'Book', X0 + PW / 2, Y0 + PH - 132, 56, '#fff');
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, COST, COST + .3)), demo: false });
  s += thumb(X0 + PW / 2 + 60, 1500 - 140 * eo(seg(lt, .4, .7)) + 700 * seg(lt, .8, 1.1), -15, 1);
  s += S.head(t, COST + .05, 'Next door: | *one* *tap.* Booked.', { col: INK, acc: C.red, size: 92, y: 230 });
  return s;
}

// ---------- 10.15–14 FIX: his site, rebuilt for phones ----------
const BK = [11.0, 11.7, 12.4];
function fix(t) {
  let s = shop(t, 'happy') + `<rect width="1080" height="1920" fill="${NAVY}" opacity=".7"/>`;
  const X0 = 210, Y0 = 610, PW = 660, PH = 880;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="#fff"/><rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="150" fill="${NAVY}"/>` + W.T('YOUR BARBERS', X0 + PW / 2, Y0 + 160, 46, BRASS, { ls: 2 });
  ['1:00', '2:30', '4:00'].forEach((tm, i) => { const on = t > BK[i]; inner += `<rect x="${X0 + 60}" y="${Y0 + 260 + i * 130}" width="${PW - 120}" height="104" rx="22" fill="${on ? C.green : '#eef2f7'}"/>` + W.T(on ? tm + '  Booked ✓' : tm, X0 + PW / 2, Y0 + 328 + i * 130, 46, on ? '#fff' : INK, { mono: 1, w: 700, ls: 0 }); });
  inner += `<rect x="${X0 + 60}" y="${Y0 + PH - 220}" width="${PW - 120}" height="130" rx="65" fill="${C.red}"/>` + W.T('Book in one tap', X0 + PW / 2, Y0 + PH - 138, 52, '#fff');
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, FIX + .05, FIX + .4)), demo: false });
  const [n, last] = Z.count(t, BK);
  if (t > BK[0]) s += Z.chip(540, 530, 'BOOKED', n, last, t, { bg: C.green, w: 380, h: 110, ns: 84 });
  if (t > BK[2]) s += confetti(540, 1545, BK[2], t, 22);
  s += S.head(t, FIX + .1, 'Now booking him | takes *one* *tap.*', { col: '#fff', acc: C.peach, size: 84, y: 170 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, '#d7e4e1', 0.4) + S.wipe(t, TURN, NAVY, 0.4) + S.wipe(t, COST, '#f2c46b', 0.4) + S.wipe(t, FIX, C.red, 0.45);
    s += V.endCard(t, END, 'red', 'Comment MOBILE', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
