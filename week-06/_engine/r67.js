// WEEK-06 #7 · Tue 15 Dec · Painter & decorator · old website that looks closed (sheet row 63) · Comment SITE
// Rebuilt 15 Dec 2026 (PM daily review): brand colours only (Past mistakes 21: ink/red/paper/peach, green only for calls),
// own layout (item 20: hook is a wall of 20 visitor faces that each leave without calling, headline on an ink band at the
// bottom, no counter chips in the hook; paper end card, unlike the last 3 reels' dark/peach/red), and the decorator now
// looks worried at his silent phone during the loss (winning shape step 2). Voice, timings, story and CTA unchanged.
// Owner feels: hard-working, worried why the phone's quiet, scared about an empty January. Customer feels: unsure he's still trading.
const { C, clamp, seg, eo, eb, f } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const K = require('./kit');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 14.0;
const STORY = 3.3, TURN = 6.1, COST = 8.2, FIX = 10.15;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, MUTE = '#9a948f', PALE = '#ffe2d6';
const dec = { hair: 'buzz', hairCol: HAIR.brown, skin: SKIN[2], top: '#fff', bottom: '#d9d4cf', acc: { cap: RED }, blinkPh: .5 };

function ladder(x, y0, y1) { let s = `<path d="M${x - 60} ${y1} L${x - 34} ${y0} M${x + 60} ${y1} L${x + 34} ${y0}" stroke="${MUTE}" stroke-width="14" stroke-linecap="round"/>`; for (let y = y0 + 40; y < y1; y += 70) { const k = (y - y0) / (y1 - y0); s += `<path d="M${f(x - 34 - 26 * k)} ${y} H${f(x + 34 + 26 * k)}" stroke="${MUTE}" stroke-width="10"/>`; } return s; }

// ---------- 0–3.3 HOOK: a wall of visitors, each one leaves without calling ----------
const VIS = Array.from({ length: 20 }, (_, i) => 0.05 + i * 0.14); // last face at 2.71 s
const SKINS = [0, 3, 1, 4, 2], HAIRS = ['short', 'long', 'curly', 'bun', 'spiky', 'pony', 'bald', 'afro'], HC = [HAIR.black, HAIR.blond, HAIR.brown, HAIR.ginger, HAIR.dark, HAIR.grey];
function visitor(i, t) {
  const a = VIS[i]; if (t < a) return '';
  const col = i % 5, row = Math.floor(i / 5), x = 170 + col * 185, y = 330 + row * 165;
  const k = eb(seg(t, a, a + .25)), gone = seg(t, a + .45, a + .75); // pops in, then leaves (fades, ✕ no call)
  let g = `<circle cx="0" cy="0" r="70" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
  g += `<g opacity="${f(1 - .6 * gone)}">` + Ch.head(0, 14, t, { hair: HAIRS[i % 8], hairCol: HC[i % 6], skin: SKIN[SKINS[i % 5]], mood: 'smile', female: i % 3 === 1, s: .52, blinkPh: i }) + `</g>`;
  if (gone > 0) g += `<g transform="translate(48 48) scale(${f(eb(gone))})"><circle r="26" fill="${RED}" stroke="${INK}" stroke-width="5"/><path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${f(k)})">${g}</g>`;
}
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  s += W.T('LOOKED AT HIS WEBSITE TODAY', 540, 205, 40, MUTE, { mono: 1, w: 1000, ls: 2 });
  for (let i = 0; i < 20; i++) s += visitor(i, t);
  // the decorator up his ladder, painting a peach wall, glancing at his silent phone
  const k = .3 + .4 * seg(t, 0, STORY);
  s += `<rect x="0" y="960" width="1080" height="360" fill="#e7e3e0"/><rect x="0" y="960" width="${f(1080 * k)}" height="360" fill="${PEACH}"/>`;
  const rollY = 1050 + Math.sin(t * 6) * 60, rx = 1080 * k - 40;
  s += ladder(800, 1010, 1320);
  s += Ch.person(800, 1230, t, { ...dec, pose: 'reach', mood: 'sad', sweat: t > 1.2, s: .62 });
  s += `<path d="M${f(rx + 20)} ${f(rollY)} L760 1110" stroke="${INK}" stroke-width="8"/><rect x="${f(rx)}" y="${f(rollY - 60)}" width="44" height="120" rx="16" fill="${PEACH}" stroke="${INK}" stroke-width="6"/>`;
  // his phone on the paint tin: silent, 0 calls
  s += `<rect x="150" y="1200" width="200" height="110" rx="10" fill="#d9d4cf" stroke="${INK}" stroke-width="6"/><ellipse cx="250" cy="1200" rx="100" ry="20" fill="${MUTE}" stroke="${INK}" stroke-width="6"/><rect x="180" y="1080" width="140" height="122" rx="16" fill="${INK}"/><rect x="190" y="1092" width="120" height="98" rx="10" fill="#3a3634"/>`;
  s += W.T('0', 250, 1158, 54, '#fff', { ls: 0 }) + W.T('calls', 250, 1186, 22, '#d9d4cf', { mono: 1, w: 200, ls: 0 });
  // the headline sits on an ink band at the bottom
  s += `<rect x="0" y="1318" width="1080" height="224" fill="${INK}"/>`;
  if (!process.env.NOHEAD) s += K.kinS(1330, '*Twenty* *people* looked at | his website today. | *Nobody* called.', t, -2, 60, { col: '#fff', acc: PEACH, step: .1, h: 200 });
  return s;
}

// ---------- 3.3–6.1 STORY: January's diary is empty ----------
function story(t) {
  let s = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  s += W.counter(60, 1300, 960, 220, INK, '#000');
  const pg = Math.floor(seg(t, STORY + .2, TURN) * 4);
  s += `<rect x="190" y="660" width="700" height="640" rx="20" fill="#fff" stroke="${INK}" stroke-width="8"/><rect x="190" y="660" width="700" height="110" rx="20" fill="${RED}"/>` + W.T(`JANUARY · week ${Math.min(pg + 1, 4)}`, 540, 735, 48, '#fff', { ls: 1 });
  ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d, i) => s += W.T(d, 230, 840 + i * 92, 40, INK, { a: 'start', mono: 1, w: 700, ls: 0 }) + `<path d="M360 ${850 + i * 92} H850" stroke="#d9d4cf" stroke-width="4"/>`);
  const flip = ((t - STORY - .2) % .7) / .7;
  if (t > STORY + .2 && t < TURN - .2) s += `<path d="M890 670 Q${f(890 - 700 * flip)} ${f(700 - 80 * Math.sin(flip * Math.PI))} ${f(890 - 700 * flip)} 1290" stroke="${INK}" stroke-width="5" fill="${PAPER}" opacity="${f(1 - flip)}"/>`;
  s += `<circle cx="880" cy="1480" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(880, 1490, t, { ...dec, mood: 'sad', sweat: true, s: .95 });
  s += S.head(t, STORY + .05, 'January’s diary: | *empty.*', { col: INK, acc: '#fff', size: 96, y: 240 });
  return s;
}

// ---------- 6.1–8.2 TURN: what they saw — an old site and a dead number ----------
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  const lt = t - TURN, X0 = 180, Y0 = 520, PW = 720, PH = 980;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="#ecebea"/>`;
  inner += `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="110" fill="${MUTE}"/>` + W.T('Your Decorating', X0 + 50, Y0 + 136, 44, '#fff', { a: 'start', it: 1, w: 800, ls: 0 });
  inner += `<rect x="${X0 + 60}" y="${Y0 + 210}" width="${PW - 120}" height="90" fill="${PALE}" transform="rotate(-2 540 ${Y0 + 255})"/>` + W.T('SUMMER OFFER 2019!', X0 + PW / 2, Y0 + 272, 46, RED, { rot: -2 });
  inner += `<rect x="${X0 + 60}" y="${Y0 + 340}" width="${PW - 120}" height="240" fill="#dedad6" stroke="#b9b4b0" stroke-width="4"/><path d="M${X0 + 300} ${Y0 + 420} l60 60 l60 -60 M${X0 + 300} ${Y0 + 480} l120 0" stroke="#b9b4b0" stroke-width="6" fill="none"/>` + W.T('image not found', X0 + PW / 2, Y0 + 550, 28, '#8a847f', { mono: 1, w: 700, ls: 0 });
  const tapped = lt > .9;
  inner += `<rect x="${X0 + 120}" y="${Y0 + 620}" width="${PW - 240}" height="100" rx="50" fill="${tapped ? RED : MUTE}"/>` + W.T(tapped ? 'Number not in use' : 'Call us', X0 + PW / 2, Y0 + 685, 40, '#fff', { ls: 0 });
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, TURN, TURN + .3)), demo: false });
  if (lt > .5 && lt < 1.3) { const k = eo(seg(lt, .5, .8)); s += `<g transform="translate(640 ${f(1850 - 560 * k)}) rotate(-12)"><path d="M-50 0 Q-55 -140 0 -160 Q55 -140 50 0 L55 240 H-55 Z" fill="${SKIN[0]}" stroke="${INK}" stroke-width="6"/></g>`; }
  if (lt > 1.2) s += Ch.bubble(780, 1500 - 60, 'Still trading?', seg(lt, 1.2, 1.4), { size: 44, tailUp: true, tail: -60 });
  s += S.head(t, TURN + .05, 'His site looked *closed.* | The number didn’t work.', { col: '#fff', acc: PEACH, size: 72, y: 250 });
  return s;
}

// ---------- 8.2–10.15 COST: they called the next decorator ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="${RED}"/>`;
  const lt = t - COST, ok = lt > .8;
  let inner = `<rect x="262" y="600" width="556" height="820" fill="${ok ? '#1f6b47' : INK}"/>` + W.T(ok ? 'Connected' : 'Calling…', 540, 720, 40, '#cfe7da', { ls: 0 }) + W.T('Another decorator', 540, 800, 46, '#fff');
  inner += `<circle cx="540" cy="980" r="110" fill="#fff" opacity=".15"/>` + Ch.head(540, 990, t, { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], mood: 'happy', s: .8 });
  if (lt > 1.2) inner += W.pop(540, 1250, eb(seg(lt, 1.2, 1.45)), `<rect x="300" y="1190" width="480" height="120" rx="24" fill="#fff"/>` + W.T('Quote visit booked ✓', 540, 1240, 34, C.green, { ls: 0 }) + W.T('Mon 4 Jan · 9 am', 540, 1286, 30, INK, { mono: 1, w: 700, ls: 0 }));
  s += W.phone(240, 520, 600, 960, inner, { k: eb(seg(t, COST, COST + .3)), demo: false, screen: INK });
  s += S.head(t, COST + .05, 'So they called | *the* *next* *decorator.*', { col: '#fff', acc: INK, size: 84, y: 220 });
  return s;
}

// ---------- 10.15–14 FIX: a fresh site that shows he's open for work ----------
const CALLS = [11.6, 12.2, 12.8];
function fix(t) {
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  const X0 = 200, Y0 = 470, PW = 680, PH = 930;
  let inner = `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="${PH - 100}" fill="#fff"/>`;
  inner += `<rect x="${X0 + 22}" y="${Y0 + 64}" width="${PW - 44}" height="130" fill="${INK}"/>` + W.T('YOUR DECORATING', X0 + PW / 2, Y0 + 145, 44, '#fff', { ls: 2 });
  inner += `<rect x="${X0 + 50}" y="${Y0 + 220}" width="${PW - 100}" height="70" rx="35" fill="${PALE}"/>` + W.T('Booking January now', X0 + PW / 2, Y0 + 266, 34, RED, { ls: 0 });
  const cols = [PEACH, RED, '#5f5a56', '#d9d4cf'];
  cols.forEach((c, i) => { const a = FIX + .4 + i * .15, k = eo(seg(t, a, a + .3)), x = X0 + 50 + (i % 2) * 300, y = Y0 + 320 + Math.floor(i / 2) * 190; inner += `<g opacity="${f(k)}" transform="translate(${f((1 - k) * 80)} 0)"><rect x="${x}" y="${y}" width="280" height="170" rx="16" fill="${c}"/><rect x="${x + 20}" y="${y + 100}" width="100" height="70" fill="#fff" opacity=".5"/></g>`; });
  inner += W.T('Recent work · December', X0 + PW / 2, Y0 + 720, 28, '#5f5a56', { ls: 0 });
  inner += `<rect x="${X0 + 50}" y="${Y0 + 760}" width="${PW - 100}" height="120" rx="60" fill="${C.green}"/>` + W.T('Call now · Get a quote', X0 + PW / 2, Y0 + 835, 42, '#fff', { ls: 0 });
  s += W.phone(X0, Y0, PW, PH, inner, { k: eb(seg(t, FIX + .05, FIX + .35)), demo: false });
  const [n, last] = Z.count(t, CALLS);
  if (n > 0) s += Z.chip(540, 1470, 'CALLS COMING IN', n, last, t, { bg: C.green, w: 560, h: 110, ns: 80 });
  s += S.head(t, FIX + .1, 'Now his site shows | he’s *open* *for* *work.*', { col: '#fff', acc: PEACH, size: 80, y: 180 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PEACH, 0.4) + S.wipe(t, TURN, INK, 0.4) + S.wipe(t, COST, RED, 0.4) + S.wipe(t, FIX, INK, 0.45);
    s += V.endCard(t, END, 'paper', 'Comment SITE', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
