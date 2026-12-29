// WEEK-08 #1 · Tue 29 Dec · Café · her menu won't open on a phone, so customers give up and go elsewhere (sheet rows 90, 91) · Comment MENU
// Owner feels: stands behind her own counter and watches people at her window try her menu on their phones, wait, give up
//  and walk on. Helpless, embarrassed. Customer feels: just wants to see what's on and order, now; won't wait for a slow PDF.
// Story on paper: HOOK she's big behind her counter; at her window customer after customer holds up a phone, "Menu loading…",
//  then "✕ Gave up", and walks on; a cup on her counter turns red for each (1→6) → STORY she stays big while one of their
//  phones shows what happened: a spinner, a stuck bar, a tiny PDF, back → TURN the café opposite: the menu is right there,
//  one tap, "Ordered ✓" → COST six cups across the road, hers still red → FIX her menu opens in one tap; orders land 1→6.
// No price figures (rule 1). Generic names only ("Your Café", "Café Opposite"). Brand colours, green only for done.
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
const owner = { female: true, hair: 'bun', hairCol: HAIR.brown, skin: SKIN[1], top: INK, bottom: INK, acc: { apron: RED }, blinkPh: .4 };
const CUS = [
  { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], top: GREY }, { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: RED },
  { hair: 'spiky', hairCol: HAIR.ginger, skin: SKIN[0], top: PEACH }, { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[4], top: INK },
  { hair: 'buzz', hairCol: HAIR.grey, skin: SKIN[2], top: PALE }, { female: true, hair: 'pony', hairCol: HAIR.brown, skin: SKIN[1], top: GREY },
];
const LOST = [0.45, 0.87, 1.29, 1.71, 2.13, 2.55];
const CUPX = [600, 680, 760, 840, 920, 1000];

function wall(t) {
  let s = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  for (let x = 0; x < 1080; x += 120) s += `<rect x="${x}" y="330" width="60" height="1300" fill="${PALE}" opacity=".55"/>`;
  return s;
}
// her café window onto the street (x 90..990, y 380..1080) with a "MENU, scan me" sticker
function windowStreet(t, inside) {
  let s = `<rect x="80" y="370" width="920" height="720" rx="14" fill="${INK}"/><clipPath id="win"><rect x="96" y="386" width="888" height="688" rx="6"/></clipPath><g clip-path="url(#win)">`;
  s += `<rect x="96" y="386" width="888" height="688" fill="${PEACH}"/>`;
  for (let i = 0; i < 4; i++) s += `<rect x="${60 + i * 260}" y="${520 + (i % 2) * 40}" width="220" height="560" fill="${i % 2 ? PALE : PAPER}" stroke="${INK}" stroke-width="5"/><rect x="${90 + i * 260}" y="${580 + (i % 2) * 40}" width="60" height="80" fill="${GREY}" opacity=".45"/>`;
  s += `<rect x="96" y="980" width="888" height="100" fill="${MUTE}"/>`;
  s += (inside || '') + `</g>`;
  s += `<path d="M540 386 V1074" stroke="${INK}" stroke-width="12"/>`;
  return s;
}
const qrSticker = (x, y) => { let s = `<rect x="${x}" y="${y}" width="170" height="210" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/>`; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if ((r * 3 + c) % 3) s += `<rect x="${x + 25 + c * 30}" y="${y + 20 + r * 30}" width="26" height="26" fill="${INK}"/>`; return s + W.T('MENU', x + 85, y + 185, 34, RED, { ls: 1 }); };
function counter(t, cupState) {
  let s = `<rect x="0" y="1500" width="1080" height="420" fill="${PEACH}"/><rect x="0" y="1488" width="1080" height="34" fill="${INK}"/>`;
  for (let x = 40; x < 1080; x += 200) s += `<rect x="${x}" y="1580" width="160" height="280" rx="12" fill="#ff9c80" opacity=".6"/>`;
  CUPX.forEach((x, i) => s += cupState(x, i));
  return s;
}
// a customer at her window, holding up a phone; a big copy of their screen floats beside them
function atWindow(t, i, L, bubbleOnly) {
  const a = L - .45, lt = t - a; if (lt < 0 || t > L + .45) return '';
  const xs = i % 2 ? 840 : 650, cy = i % 2 ? 680 : 520;
  let x;
  if (lt < .25) x = 1150 - (1150 - xs) * eo(lt / .25); else if (t < L + .05) x = xs; else x = xs + 520 * Math.pow(seg(t, L + .05, L + .45), 1.3);
  const gone = t >= L;
  let s = bubbleOnly ? '' : Ch.person(x, 1180, t + i, { ...CUS[i], pose: 'phoneIdle', dir: -1, mood: gone ? 'grumpy' : 'tired', s: .78, acc: { phone: '#fff' } });
  const k = clamp(lt / .2);
  // 29 Dec daily review (item 30): the cause must read at a glance, so the bubble is big, dark-on-white, and stays put inside the window
  if (!bubbleOnly) return s;
  const bx = i % 2 ? 740 : 560;
  s += `<g opacity="${f(t > L + .3 ? 1 - seg(t, L + .3, L + .45) : k)}" transform="translate(${bx} ${cy})"><rect x="-220" y="-82" width="440" height="148" rx="32" fill="#fff" stroke="${INK}" stroke-width="7"/>`;
  s += gone ? W.T('✕ Gave up', 0, 14, 60, RED, { ls: -1 })
    : E.spinner(-170, -8, 28, t, INK) + W.T('Loading menu…', 36, 10, 44, INK, { ls: -1 });
  return s + `</g>`;
}

// ---------- 0–3.0 HOOK ----------
function hook(t) {
  const [n, last] = Z.count(t, LOST);
  let street = ''; LOST.forEach((L, i) => street += atWindow(t, i, L));
  let sc = wall(t) + windowStreet(t, street) + qrSticker(120, 420);
  LOST.forEach((L, i) => sc += atWindow(t, i, L, true)); // bubbles drawn over the window frame, never cut by the mullion
  // her, big, behind the counter: worried, head following each one away
  const look = last == null ? 0 : D.settle(t, last, 8, 1.8, 3.5);
  sc += Ch.person(300, 2000, t, { ...owner, pose: 'idle', mood: t < 1.2 ? 'sad' : 'shock', s: 2.15, headTilt: -4 + look, sweat: t > 1.3 });
  sc += counter(t, (x, i) => { const L = LOST[i], on = t >= L; return E.cup(x, 1490, .9, on ? 'lost' : 0, on ? seg(t, L, L + .2) : 0); });
  sc += D.light(330, 1250, 600, .2);
  let s = D.cam(sc, t, 0, STORY, 1.0, 1.04, 400, 1300);
  s += `<rect y="0" width="1080" height="362" fill="${PAPER}"/>`;
  s += S.head(t, -2, 'She lost | six customers | *this* *morning.*', { col: INK, acc: RED, size: 82, y: 34 });
  s += Z.chip(540, 1800, 'Customers lost', n, last, t, { w: 640, h: 132, bg: INK, ls: 44, ns: 100 });
  return s;
}

// ---------- 3.0–5.95 STORY: she stays big; one of their phones shows what they saw ----------
function story(t) {
  const lt = t - STORY;
  let sc = wall(t) + `<rect x="0" y="330" width="1080" height="1170" fill="${PALE}"/>`;
  let inner = `<rect x="472" y="430" width="540" height="110" fill="${INK}"/>` + W.T('Your Café', 500, 502, 44, '#fff', { a: 'start' });
  if (lt < 1.25) {
    inner += E.spinner(742, 760, 70, t, INK) + W.T('Loading menu…', 742, 920, 44, GREY, { ls: -.5 });
    const p = .03 + .09 * seg(t, STORY + .2, STORY + 1.25);
    inner += `<rect x="530" y="980" width="424" height="30" rx="15" fill="#e6e2de"/><rect x="530" y="980" width="${f(424 * p)}" height="30" rx="15" fill="${RED}"/>`;
    inner += W.T('menu.pdf · 18 MB', 742, 1070, 32, MUTE, { ls: 0, mono: 1, w: 700 });
  } else {
    // a tiny, unreadable PDF page finally shows; text far too small to read
    const k = seg(t, STORY + 1.25, STORY + 1.5);
    let pg = `<rect x="580" y="600" width="324" height="440" fill="#fff" stroke="${MUTE}" stroke-width="3"/>`;
    for (let r = 0; r < 14; r++) pg += `<rect x="606" y="${630 + r * 28}" width="${f(150 + (r * 53) % 120)}" height="8" rx="4" fill="${MUTE}"/>`;
    inner += E.rise(k, pg, 40) + W.T('Too small to read', 742, 1130, 40, RED, { op: seg(t, STORY + 1.5, STORY + 1.7) });
    inner += `<rect x="496" y="1180" width="200" height="74" rx="37" fill="${INK}" opacity="${f(seg(t, STORY + 1.6, STORY + 1.8))}"/>` + W.T('‹ Back', 596, 1230, 36, '#fff', { op: seg(t, STORY + 1.6, STORY + 1.8) });
  }
  const swipe = D.wind(t, STORY + 2.05, STORY + 2.55, .08, .3);
  const py = 260 * (1 - eo(seg(t, STORY, STORY + .4)));
  sc += `<g transform="translate(${f(1100 * Math.max(0, swipe))} ${f(py)}) rotate(${f(8 * Math.max(0, swipe))} 742 900)">` + W.phone(450, 350, 584, 1000, inner, { demo: false }) + `</g>`;
  // thumb: waits, then taps Back
  if (t < STORY + 2.1) {
    let tx = 980, ty = 1600;
    if (lt > 1.6 && lt < 1.95) { const k = D.wind(t, STORY + 1.6, STORY + 1.95, .12, .3); tx = 980 - 380 * k; ty = 1600 - 380 * k; }
    else if (lt >= 1.95) { tx = 600; ty = 1220; }
    sc += E.thumb(tx + 60, ty + 140);
    sc += E.ring(596, 1218, seg(t, STORY + 1.95, STORY + 2.25));
  }
  if (t > STORY + 2.4) sc += E.rise(seg(t, STORY + 2.4, STORY + 2.7), `<g transform="rotate(-4 760 860)"><rect x="520" y="700" width="490" height="280" rx="30" fill="#fff" stroke="${INK}" stroke-width="7"/>` + W.T('Gave up.', 765, 810, 62, INK, { ls: -1 }) + W.T('Café opposite…', 765, 900, 50, RED, { ls: -1 }) + `</g>`, 90);
  // her, still big, watching it: worried, then a facepalm as the page goes
  sc += Ch.person(250, 2000, t, { ...owner, pose: lt > 2.25 ? 'facepalm' : 'idle', mood: lt < 1.6 ? 'sad' : 'shock', s: 2.15, headTilt: -6 + D.settle(t, STORY + 2.1, 8, 1.6, 3) });
  sc += counter(t, (x, i) => E.cup(x, 1490, .9, 'lost', 1));
  sc += D.light(260, 1300, 600, .2);
  let s = D.cam(sc, t, STORY, TURN, 1.0, 1.04, 540, 1200);
  s += `<rect y="0" width="1080" height="330" fill="${INK}"/>`;
  s += S.head(t, STORY + .05, 'Her menu wouldn\'t open | *on* *their* *phones.*', { col: '#fff', acc: PEACH, size: 76, y: 130 });
  return s;
}

// ---------- 5.95–7.8 TURN: the café opposite: menu right there, one tap, ordered ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/><circle cx="700" cy="930" r="520" fill="${GREY}" opacity=".35"/>`;
  let inner = `<rect x="402" y="420" width="596" height="110" fill="${RED}"/>` + W.T('Café Opposite', 426, 492, 44, '#fff', { a: 'start' });
  ['Flat white', 'Bacon roll', 'Porridge', 'Hot choc'].forEach((j, i) => {
    const a = D.stagger(TURN + .12, i, .06), k = seg(t, a, a + .25), y = 556 + i * 112;
    inner += E.rise(k, `<rect x="426" y="${y}" width="548" height="94" rx="16" fill="${PAPER}"/>` + W.T(j, 452, y + 62, 40, INK, { a: 'start', ls: -.5 }) + `<rect x="790" y="${y + 17}" width="164" height="60" rx="30" fill="${INK}"/>` + W.T('Order', 872, y + 58, 32, '#fff', { ls: 0 }), 40);
  });
  if (t > TURN + 1.05) inner += E.rise(seg(t, TURN + 1.05, TURN + 1.3), `<rect x="426" y="1030" width="548" height="120" rx="24" fill="${GREEN}"/>` + W.T('Ordered ✓', 700, 1108, 56, '#fff'), 50);
  const sw = 760 * (1 - eo(seg(t, TURN, TURN + .35)));
  sc += `<g transform="translate(${f(sw)} 0)">` + W.phone(380, 340, 640, 900, inner, { demo: false }) + `</g>`;
  if (t > TURN + .6 && t < TURN + 1.3) { const k = D.wind(t, TURN + .6, TURN + .9, .12, .3); sc += E.thumb(1000 - 140 * k, 1500 - 860 * k); }
  sc += E.ring(872, 590, seg(t, TURN + .9, TURN + 1.2));
  // her, big on the left, in her doorway: shock as they order across the road
  sc += `<rect x="0" y="1300" width="1080" height="620" fill="${GREY}"/><rect x="0" y="1300" width="1080" height="14" fill="${MUTE}"/>`;
  sc += Ch.person(220, 1980, t, { ...owner, pose: 'idle', mood: t > TURN + 1.1 ? 'shock' : 'sad', s: 1.9, headTilt: 6 + D.settle(t, TURN + 1.1, 7, 1.8, 3.5) });
  // customers walk off to the right holding the other café's cups
  for (let i = 0; i < 3; i++) { const a = TURN + .5 + i * .35, k = seg(t, a, a + 1.2); if (k > 0) sc += Ch.person(520 + 600 * k, 1860, t + i, { ...CUS[i], pose: 'walk', s: .8, mood: 'happy' }); }
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.04, 540, 900);
  s += S.head(t, TURN + .05, 'Across the road: | one tap, *ordered.*', { col: '#fff', acc: PEACH, size: 80, y: 140 });
  return s;
}

// ---------- 7.8–9.5 COST: six cups across the road; hers still red ----------
function cost(t) {
  let inner = `<rect x="96" y="386" width="888" height="688" fill="${PEACH}"/>`;
  inner += `<rect x="560" y="470" width="420" height="610" fill="${PAPER}" stroke="${INK}" stroke-width="6"/><rect x="540" y="440" width="460" height="70" rx="10" fill="${RED}"/>` + W.T('CAFÉ OPPOSITE', 770, 488, 34, '#fff', { ls: 2 });
  for (let i = 0; i < 6; i++) { const a = D.stagger(COST + .15, i, .12), k = seg(t, a, a + .3); if (k > 0) inner += Ch.person(590 + i * 68, 1060 + 180 * (1 - eo(k)), t + i, { ...CUS[i], pose: 'idle', s: .62, mood: 'happy' }); }
  let sc = wall(t) + windowStreet(t, inner);
  sc += Ch.person(300, 2000, t, { ...owner, pose: 'idle', mood: 'sad', s: 2.15, headTilt: 8 + D.settle(t, COST + .9, 5, 1.6, 3) });
  sc += counter(t, (x, i) => E.cup(x, 1490, .9, 'lost', 1));
  sc += D.light(300, 1200, 520, .25);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.05, 400, 1200);
  s += `<rect y="0" width="1080" height="362" fill="${PAPER}"/>`;
  s += S.head(t, COST + .05, 'Six customers. | *Gone.*', { col: INK, acc: RED, size: 100, y: 70 });
  s += Z.chip(540, 1800, 'Customers lost', 6, null, t, { w: 640, h: 132, bg: RED, ls: 44, ns: 100 });
  return s;
}

// ---------- 9.5–12.6 FIX: her menu opens in one tap; orders land 1→6 while she works ----------
const ORD = [10.25, 10.55, 10.85, 11.15, 11.45, 11.75];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/><circle cx="700" cy="860" r="560" fill="#fff" opacity=".6"/>`;
  let inner = `<rect x="402" y="420" width="596" height="100" fill="${INK}"/>` + W.T('Your Café', 426, 486, 42, '#fff', { a: 'start' });
  ['Flat white', 'Bacon roll', 'Porridge'].forEach((j, i) => {
    const a = D.stagger(FIX + .12, i, .08), k = seg(t, a, a + .25), y = 548 + i * 104;
    inner += E.rise(k, `<rect x="426" y="${y}" width="548" height="88" rx="16" fill="${PAPER}"/>` + W.T(j, 452, y + 58, 38, INK, { a: 'start', ls: -.5 }) + `<rect x="790" y="${y + 15}" width="164" height="58" rx="29" fill="${RED}"/>` + W.T('Order', 872, y + 55, 32, '#fff', { ls: 0 }), 40);
  });
  inner += E.rise(seg(t, FIX + .4, FIX + .65), `<rect x="426" y="870" width="548" height="64" rx="20" fill="#e3f5ec"/>` + W.T('Opens in one tap ✓', 700, 914, 32, GREEN, { ls: 0 }), 30);
  const [n, last] = Z.count(t, ORD);
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<rect x="426" y="960" width="548" height="180" rx="24" fill="#e3f5ec"/>` + W.T('New orders', 700, 1016, 34, GREEN, { ls: 0 });
  inner += `<g transform="translate(700 1104) scale(${f(bump)})">` + W.T(String(n), 0, 0, 80, GREEN, { ls: -2 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .45)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(380, 340, 640, 860, inner, { demo: false }) + `</g>`;
  ORD.forEach(a => { if (t > a && t < a + .5) sc += `<g opacity="${f(1 - seg(t, a + .25, a + .5))}" transform="translate(860 ${f(1300 - 110 * seg(t, a, a + .5))})"><rect x="-120" y="-40" width="240" height="70" rx="22" fill="${GREEN}"/>` + W.T('+1 order', 0, 8, 34, '#fff', { ls: 0 }) + `</g>`; });
  // her, making coffee, relieved; cups turn green as orders land
  sc += Ch.person(230, 2000, t, { ...owner, pose: 'idle', mood: t > 10.4 ? 'happy' : 'sad', s: 2.0, headTilt: 4 * Math.sin(t * 3) });
  sc += counter(t, (x, i) => { const a = ORD[i], on = t >= a; return E.cup(x, 1490, .9, on ? 'ok' : 0, on ? seg(t, a, a + .2) : 0); });
  for (let i = 0; i < 3; i++) { const p = (t * .8 + i / 3) % 1; sc += `<path d="M${f(560 + i * 40 + Math.sin(p * 9) * 10)} ${f(1300 - p * 160)} q14 -20 0 -40" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity="${f(.9 * (1 - p))}"/>`; }
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += `<rect y="0" width="1080" height="320" fill="${PALE}"/>`;
  s += S.head(t, FIX + .1, 'Her menu opens | *in* *one* *tap.*', { col: INK, acc: RED, size: 86, y: 130 });
  s += `<rect x="190" y="1730" width="700" height="130" rx="30" fill="${INK}"/>` + W.T('While she works.', 540, 1818, 60, '#fff', { ls: -1 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, INK, 0.3) + S.wipe(t, TURN, INK, 0.35) + S.wipe(t, COST, PEACH, 0.35) + S.wipe(t, FIX, PALE, 0.4);
    s += V.endCard(t, END, 'dark', 'Comment MENU', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
