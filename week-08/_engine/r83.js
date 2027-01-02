// WEEK-08 #3 · Sat 2 Jan · Locksmith · few, old, unanswered reviews, so people call someone else (sheet rows 92, 93, 94) · Comment REVIEWS
// Owner feels: stands by his van all day with his phone in his hand, and it never rings, while another locksmith's van
//  goes past to job after job on his own street. Confused, then gutted. Customer feels: locked out, cold, scared of a
//  rogue trader; reads the reviews first and calls whoever looks trusted and active.
// Story on paper: HOOK he's big by his van, phone silent; at door after door a locked-out person reads "Your Locks · 3 old
//  reviews", "✕ Called someone else", and a red van goes by; "Customers lost" 1→5 → STORY he stays big while one of their
//  phones shows the two listings: his (3 reviews, 2 years old, no replies) vs one with new reviews and replies; she taps the
//  other → TURN that van arrives, she's let in → COST five doors, five other vans' jobs → FIX after every job a review request
//  goes out by itself; stars land, "New reviews" 1→5, a reply is drafted.
// No price. Generic names only ("Your Locks", "Locks Nearby"). No quoted review text. Brand colours; green only for done.
const { C, clamp, seg, eo, f } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const D = require('./dmotion');
const E = require('./w8');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 12.6;
const STORY = 3.0, TURN = 5.95, COST = 7.8, FIX = 9.5;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = E.PALE, MUTE = E.MUTE, GREY = E.GREY, GREEN = C.green;
const owner = { hair: 'bald', hairCol: HAIR.grey, skin: SKIN[1], top: INK, bottom: GREY, longSleeves: true, acc: { glasses: true }, blinkPh: .5 };
const CUS = [
  { female: true, hair: 'long', hairCol: HAIR.dark, skin: SKIN[2], top: RED }, { hair: 'short', hairCol: HAIR.blond, skin: SKIN[0], top: GREY },
  { female: true, hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[0], top: PEACH }, { hair: 'afro', hairCol: HAIR.black, skin: SKIN[4], top: PALE },
  { female: true, hair: 'pony', hairCol: HAIR.brown, skin: SKIN[1], top: INK },
];
const LOST = [0.5, 1.0, 1.5, 2.0, 2.5];
const DX = [108, 324, 540, 756, 972]; // doors

function street(t) {
  let s = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  DX.forEach((x, i) => {
    s += `<rect x="${x - 104}" y="${420 + (i % 2) * 30}" width="208" height="640" fill="${i % 2 ? PAPER : PALE}" stroke="${INK}" stroke-width="5"/>`;
    s += `<rect x="${x - 70}" y="${480 + (i % 2) * 30}" width="140" height="110" fill="${GREY}" opacity=".4"/>`;
    s += `<rect x="${x - 50}" y="800" width="100" height="260" rx="6" fill="${[RED, INK, GREY, RED, INK][i]}" stroke="${INK}" stroke-width="5"/><circle cx="${x + 30}" cy="940" r="8" fill="${PEACH}"/>`;
  });
  s += `<rect x="0" y="1060" width="1080" height="200" fill="${INK}"/>`;
  for (let i = 0; i < 7; i++) s += `<rect x="${i * 180 + 30}" y="1152" width="100" height="12" fill="${MUTE}"/>`;
  s += `<rect x="0" y="1260" width="1080" height="660" fill="#e3dfdb"/><rect x="0" y="1260" width="1080" height="12" fill="${MUTE}"/>`;
  return s;
}
// his van, parked, with a "Customers lost" board on its side
function hisVan(t, n, last) {
  let s = E.van(780, 1700, PAPER, 'YOUR LOCKS', t, { s: 1.1, lc: INK, dir: 1 });
  return s;
}
function doorPerson(t, i, L, part = 'all') {
  const a = L - .5, lt = t - a; if (lt < 0) return '';
  const x = DX[i];
  if (part === 'card' && t > L + .5) return '';
  if (t > L + .5) return W.T('✓', x, 760, 70, '#fff') + `<rect x="${x - 70}" y="700" width="140" height="70" rx="20" fill="${RED}"/>` + W.T('Other one', x, 746, 26, '#fff', { ls: 0 });
  let s = part === 'card' ? '' : Ch.person(x, 1060, t + i, { ...CUS[i], pose: 'phoneIdle', mood: t < L ? 'tired' : 'grumpy', s: .7, acc: { phone: '#fff' } });
  if (part === 'person') return s;
  const k = clamp(lt / .18), gone = t >= L;
  // item 30 (1 Jan 2027): the cause must read at a glance on a phone: cards 540x176, text 44-46 px, "Called someone else" white on red
  s += `<g opacity="${f(t > L + .35 ? 1 - seg(t, L + .35, L + .5) : k)}" transform="translate(${f(clamp(x, 290, 790))} ${i % 2 ? 690 : 490})"><rect x="-270" y="-88" width="540" height="176" rx="26" fill="${gone ? RED : '#fff'}" stroke="${INK}" stroke-width="6"/>`;
  s += gone ? W.T('✕ Called someone else', 0, 14, 44, '#fff', { ls: -.5 })
    : W.T('Your Locks', -236, -20, 46, INK, { a: 'start', ls: 0 }) + E.stars(90, -36, 3, 17) + W.T('3 old reviews', -236, 50, 46, RED, { a: 'start', ls: 0 });
  return s + `</g>`;
}
// the other locksmith's red van, driving past to the door just lost
function otherVan(t) {
  let s = '';
  LOST.forEach(L => { const k = seg(t, L, L + .45); if (k > 0 && k < 1) s += E.van(1350 - 1800 * Math.pow(k, 1.1), 1230, RED, 'LOCKS NEARBY', t, { s: .62, dir: -1, moving: true }); });
  return s;
}

// ---------- 0–3.0 HOOK ----------
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let sc = street(t);
  LOST.forEach((L, i) => sc += doorPerson(t, i, L, 'person'));
  sc += otherVan(t);
  LOST.forEach((L, i) => sc += doorPerson(t, i, L, 'card')); // cards over every person and van (1 Jan 2027)
  sc += hisVan(t, n, last);
  // him, big, by his van, looking at a silent phone; head turns as each van goes past
  const look = last == null ? 0 : D.settle(t, last + .2, 9, 1.8, 3.5);
  sc += Ch.person(270, 2010, t, { ...owner, pose: 'phoneIdle', mood: n < 2 ? 'sad' : 'shock', s: 2.05, headTilt: -4 + look, acc: { ...owner.acc, phone: '#3a3735' }, sweat: n > 2 });
  sc += D.light(300, 1300, 620, .2);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.04, 400, 1300);
  s += `<rect y="0" width="1080" height="380" fill="${PAPER}"/>`;
  s += S.head(t, -2, 'He lost five | customers today. | *They* *read* *his* *reviews.*', { col: INK, acc: RED, size: 70, y: 40 });
  s += Z.chip(660, 1835, 'Customers lost', n, last, t, { w: 600, h: 128, bg: RED, ls: 42, ns: 96 });
  return s;
}

// ---------- 3.0–5.95 STORY: one of their phones: his listing vs the other one ----------
function story(t) {
  const lt = t - STORY;
  let sc = street(t) + hisVan(t, 5, null);
  let inner = `<rect x="472" y="420" width="540" height="100" fill="${INK}"/>` + W.T('locksmith near me', 500, 484, 34, '#fff', { a: 'start', ls: 0, mono: 1, w: 700 });
  // his listing
  const k1 = seg(t, STORY + .15, STORY + .4);
  inner += E.rise(k1, `<rect x="494" y="548" width="496" height="300" rx="22" fill="${PAPER}" stroke="${lt > 1.2 ? MUTE : INK}" stroke-width="5"/>` + W.T('Your Locks', 520, 610, 42, INK, { a: 'start', ls: -.5 }) + E.stars(534, 660, 3, 20) +
    W.T('3 reviews', 800, 672, 30, GREY, { a: 'start', ls: 0 }) + W.T('Last one: 2 years ago', 520, 734, 38, RED, { a: 'start', ls: 0 }) + W.T('No replies', 520, 798, 38, RED, { a: 'start', ls: 0 }), 40);
  // the other listing
  const k2 = seg(t, STORY + .75, STORY + 1.0);
  inner += E.rise(k2, `<rect x="494" y="872" width="496" height="300" rx="22" fill="#fff" stroke="${INK}" stroke-width="5"/>` + W.T('Locks Nearby', 520, 934, 42, INK, { a: 'start', ls: -.5 }) + E.stars(534, 984, 5, 20) +
    W.T('New reviews this week', 520, 1050, 34, GREEN, { a: 'start', ls: 0 }) + W.T('Owner replies ✓', 520, 1104, 34, GREEN, { a: 'start', ls: 0 }) +
    `<rect x="800" y="1100" width="170" height="56" rx="28" fill="${lt > 2.0 ? GREEN : INK}"/>` + W.T(lt > 2.0 ? 'Calling' : 'Call', 885, 1139, 30, '#fff', { ls: 0 }), 40);
  const py = 260 * (1 - eo(seg(t, STORY, STORY + .4)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(450, 350, 584, 900, inner, { demo: false }) + `</g>`;
  // thumb: hovers his, then taps the other one's Call
  let tx = 1000, ty = 1600;
  if (lt > .9 && lt < 1.3) { const k = eo(seg(t, STORY + .9, STORY + 1.2)); tx = 1000 - 200 * k; ty = 1600 - 820 * k; }
  else if (lt >= 1.3 && lt < 1.7) { tx = 800; ty = 780; }
  else if (lt >= 1.7) { const k = D.wind(t, STORY + 1.7, STORY + 2.0, .12, .3); tx = 800 + 85 * k; ty = 780 + 350 * k; }
  if (lt < 2.6) sc += E.thumb(tx + 60, ty + 140, -24, SKIN[2]);
  sc += E.ring(885, 1128, seg(t, STORY + 2.0, STORY + 2.3));
  // him, big, by his van, gutted
  sc += Ch.person(250, 2010, t, { ...owner, pose: lt > 2.2 ? 'facepalm' : 'phoneIdle', mood: lt < 2.0 ? 'sad' : 'shock', s: 2.05, headTilt: -6 + D.settle(t, STORY + 2.0, 8, 1.6, 3), acc: { ...owner.acc, phone: '#3a3735' } });
  sc += D.light(260, 1300, 600, .22);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 540, 1200);
  s += `<rect y="0" width="1080" height="330" fill="${INK}"/>`;
  s += S.head(t, STORY + .05, 'Three old reviews. | *None* *answered.*', { col: '#fff', acc: PEACH, size: 82, y: 100 });
  return s;
}

// ---------- 5.95–7.8 TURN: the other van pulls up at her door; she's let in; he stays big, watching it happen ----------
// 2 Jan daily review: was a cut to her door with him small in a circle inset (items 27/28); now he stays big in frame.
function turn(t) {
  const lt = t - TURN;
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  // her house across the road, right side
  sc += `<rect x="470" y="380" width="610" height="1040" fill="${PAPER}" stroke="${INK}" stroke-width="7"/><rect x="500" y="640" width="150" height="150" fill="${GREY}" stroke="${INK}" stroke-width="5"/>`;
  sc += `<rect x="700" y="640" width="220" height="780" rx="8" fill="${RED}" stroke="${INK}" stroke-width="7"/>`;
  const open = eo(seg(t, TURN + 1.05, TURN + 1.4));
  if (open > 0) sc += `<rect x="${f(708 + 204 * (1 - open))}" y="648" width="${f(204 * open)}" height="764" fill="#3a3735"/>`;
  sc += `<circle cx="${f(890 - 170 * open)}" cy="1040" r="12" fill="${PEACH}"/>`;
  sc += `<rect x="0" y="1420" width="1080" height="500" fill="#dedad6"/><rect x="0" y="1420" width="1080" height="14" fill="${INK}"/>`;
  // her, at the door, waiting, then let in
  sc += Ch.person(lt > 1.3 ? 810 + 30 * seg(t, TURN + 1.3, TURN + 1.8) : 810, 1420, t, { ...CUS[0], pose: lt > 1.3 ? 'walk' : 'idle', dir: -1, mood: lt > .7 ? 'happy' : 'tired', s: .95 });
  // the other van pulls up outside her house
  const vx = 1500 - 740 * eo(seg(t, TURN + .1, TURN + .7)) + D.settle(t, TURN + .7, 18, 1.2, 3);
  sc += E.van(vx, 1700, RED, 'LOCKS NEARBY', t, { s: .9, dir: -1, moving: lt < .7 });
  if (lt > .75) sc += E.rise(seg(t, TURN + .75, TURN + 1.0), `<rect x="600" y="450" width="420" height="130" rx="30" fill="${GREEN}" stroke="${INK}" stroke-width="5"/>` + W.T('Let in ✓', 810, 536, 64, '#fff'), 40);
  // him, big, bottom-left, on his own side of the road, watching the job go to someone else
  sc += Ch.person(250, 2010, t, { ...owner, pose: 'phoneIdle', mood: lt > .8 ? 'shock' : 'sad', s: 2.05, headTilt: 6 + D.settle(t, TURN + .8, 6, 1.4, 3), acc: { ...owner.acc, phone: '#3a3735' } });
  sc += D.light(260, 1250, 520, .2);
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.04, 540, 1100);
  s += `<rect y="0" width="1080" height="350" fill="${PALE}"/>`;
  s += S.head(t, TURN + .05, 'So they called the one | with *new* *reviews.*', { col: INK, acc: RED, size: 76, y: 110 });
  return s;
}

// ---------- 7.8–9.5 COST: five doors, five jobs for the other van ----------
function cost(t) {
  let sc = street(t);
  DX.forEach((x, i) => { const a = D.stagger(COST + .1, i, .12), k = seg(t, a, a + .3); sc += E.rise(k, `<rect x="${x - 86}" y="700" width="172" height="70" rx="20" fill="${RED}" stroke="${INK}" stroke-width="4"/>` + W.T('Other one ✓', x, 746, 26, '#fff', { ls: 0 }), 50); });
  sc += E.van(780, 1700, PAPER, 'YOUR LOCKS', t, { s: 1.1, lc: INK });
  sc += Ch.person(260, 2010, t, { ...owner, pose: 'idle', mood: 'sad', s: 2.05, headTilt: 8 + D.settle(t, COST + .8, 5, 1.6, 3) });
  sc += D.light(300, 1300, 560, .24);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.05, 540, 1300);
  s += `<rect y="0" width="1080" height="380" fill="${PAPER}"/>`;
  s += S.head(t, COST + .05, 'Five customers. | *Gone.*', { col: INK, acc: RED, size: 100, y: 100 });
  s += Z.chip(660, 1835, 'Customers lost', 5, null, t, { w: 600, h: 128, bg: RED, ls: 42, ns: 96 });
  return s;
}

// ---------- 9.5–12.6 FIX: after each job a review request goes out by itself; reviews land 1→5 ----------
const REV = [10.35, 10.65, 10.95, 11.25, 11.55];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PAPER}"/><circle cx="540" cy="900" r="560" fill="${PALE}" opacity=".8"/>`;
  let inner = `<rect x="222" y="404" width="636" height="104" fill="${INK}"/>` + W.T('Your Locks', 246, 472, 40, '#fff', { a: 'start' });
  const b1 = E.bubble(250, 540, 580, 'Job done. Thanks for|choosing us! Could you|leave a quick review?', 'out', { size: 32, fill: INK });
  inner += E.rise(seg(t, FIX + .12, FIX + .37), b1.svg, 40);
  inner += E.rise(seg(t, FIX + .35, FIX + .6), E.timeTag(830, 540 + b1.h + 34, 'sent by itself', GREY, 24).replace('text-anchor="middle"', 'text-anchor="end"'), 20);
  const sk = seg(t, FIX + .5, FIX + .75);
  inner += E.rise(sk, `<rect x="250" y="${560 + b1.h + 40}" width="580" height="110" rx="24" fill="#fff" stroke="${INK}" stroke-width="4"/>` + E.stars(300, 615 + b1.h + 40, Math.round(5 * seg(t, FIX + .6, FIX + .95)), 28), 30);
  const [n, last] = Z.count(t, REV);
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<rect x="250" y="1000" width="580" height="170" rx="24" fill="#e3f5ec"/>` + W.T('New reviews this week', 540, 1052, 32, GREEN, { ls: 0 });
  inner += `<g transform="translate(540 1140) scale(${f(bump)})">` + W.T(String(n), 0, 0, 74, GREEN, { ls: -2 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(200, 340, 680, 880, inner, { demo: false }) + `</g>`;
  REV.forEach(a => { if (t > a && t < a + .5) sc += `<g opacity="${f(1 - seg(t, a + .25, a + .5))}" transform="translate(880 ${f(1320 - 110 * seg(t, a, a + .5))})"><rect x="-140" y="-44" width="280" height="76" rx="22" fill="#fff" stroke="${INK}" stroke-width="4"/>` + E.stars(-104, -6, 5, 18) + `</g>`; });
  sc += `<rect x="0" y="1300" width="1080" height="620" fill="#e3dfdb"/>`;
  sc += E.van(800, 1820, PAPER, 'YOUR LOCKS', t, { s: .9, lc: INK });
  sc += Ch.person(260, 2050, t, { ...owner, pose: t > 11.4 ? 'thumbs' : 'idle', mood: t > 10.5 ? 'happy' : 'sad', s: 1.85 });
  if (t > 11.7) sc += E.rise(seg(t, 11.7, 11.95), `<rect x="560" y="1380" width="460" height="100" rx="26" fill="${GREEN}"/>` + W.T('Phone rings ✓', 790, 1448, 44, '#fff'), 40);
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += `<rect y="0" width="1080" height="320" fill="${PAPER}"/>`;
  s += S.head(t, FIX + .1, 'Every job asks | *for* *a* *review.*', { col: INK, acc: RED, size: 86, y: 100 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, INK, 0.3) + S.wipe(t, TURN, PALE, 0.35) + S.wipe(t, COST, PEACH, 0.35) + S.wipe(t, FIX, PAPER, 0.4);
    s += V.endCard(t, END, 'peach', 'Comment REVIEWS', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
