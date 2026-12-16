// WEEK-06 #2 · Wed 16 Dec · Florist · website contact form doesn't send (sheet row 32) · Comment FORM
// Rebuilt 16 Dec 2026 (PM daily review), because the 12 Dec build predates Past mistakes 20–24:
//  - item 21: brand colours only (ink, red, paper, peach; green only for "sent"/new-request signals). Was sage, pink, navy, blue, leaf green.
//  - item 20: own layout. Hook on ink: quote cards fly towards her phone and burst before they reach it, lost ones pile up
//    with a bare peach tally (no counter box, no shopfront like the 13 Dec café reel). Peach end card from the side
//    (last three: paper 15 Dec, paper/ink 14 Dec, red 13 Dec).
//  - item 23: no empty inbox held for 2.5 s. The story beat shows the three customers waiting ("No reply", days ticking)
//    with her quiet inbox underneath.
// Voice, timings, story and CTA unchanged (cues/r62.json).
// Owner feels: busy and happy, then puzzled why it's so quiet, then gutted. Customer feels: ignored, so goes elsewhere.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 14.0;
const STORY = 3.3, TURN = 6.1, COST = 8.2, FIX = 10.15;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', MUTE = '#9a948f', DPEACH = '#e56a48';
const flo = { female: true, hair: 'bun', hairCol: HAIR.ginger, skin: SKIN[0], top: INK, bottom: '#5f5a56', acc: { apron: PALE, earrings: 1 }, blinkPh: .3 };
const CUS = [
  { female: true, hair: 'long', hairCol: HAIR.dark, skin: SKIN[3], top: '#fff' },
  { hair: 'short', hairCol: HAIR.blond, skin: SKIN[0], top: PEACH },
  { female: true, hair: 'curly', hairCol: HAIR.black, skin: SKIN[4], top: '#5f5a56' },
];
const ASK = ['Wedding flowers?', 'Funeral wreath?', 'Office flowers?'];

function bouquet(x, y, s = 1, t = 0, droop = 0) {
  let g = `<path d="M-30 0 L0 120 L30 0 Z" fill="${PALE}" stroke="${INK}" stroke-width="5"/>`;
  const cols = [RED, PEACH, '#fff', DPEACH, PALE];
  for (let i = 0; i < 7; i++) { const a = (-70 + i * 23) * Math.PI / 180, r = 60 - droop * 30; g += `<path d="M0 10 L${f(Math.sin(a) * r)} ${f(-Math.cos(a) * r + droop * 40)}" stroke="${INK}" stroke-width="5"/><circle cx="${f(Math.sin(a) * r)}" cy="${f(-Math.cos(a) * r + droop * 40)}" r="20" fill="${cols[i % 5]}" stroke="${INK}" stroke-width="3"/>`; }
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${g}</g>`;
}
function envelope(x, y, rot, s = 1) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)})"><rect x="-60" y="-40" width="120" height="80" rx="8" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M-60 -40 L0 8 L60 -40" stroke="${INK}" stroke-width="6" fill="none"/></g>`;
}
function xMark(x, y, k, r = 46) {
  if (k <= 0) return '';
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(eb(clamp(k)))})"><circle r="${r}" fill="${RED}" stroke="#fff" stroke-width="6"/><path d="M${-r * .4} ${-r * .4} L${r * .4} ${r * .4} M${r * .4} ${-r * .4} L${-r * .4} ${r * .4}" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>`;
}
function reqCard(x, y, i, t, k, sent) {
  return W.pop(x, y, k, `<rect x="${x - 145}" y="${y - 150}" width="290" height="290" rx="34" fill="#fff" stroke="${PEACH}" stroke-width="6"/>` + Ch.head(x, y - 60, t, { ...CUS[i], mood: 'smile', s: .5 }) + W.T(ASK[i], x, y + 20, 28, INK, { ls: 0 }) + `<rect x="${x - 80}" y="${y + 44}" width="160" height="54" rx="27" fill="${sent ? C.green : RED}"/>` + W.T(sent ? 'Sent ✓' : 'Send', x, y + 81, 30, '#fff', { ls: 0 }));
}

// ---------- 0–3.3 HOOK (ink): three quote requests fly to her phone and burst before they arrive ----------
const SENDS = [-0.2, 0.75, 1.7], FLY = .75, PHX = 820, PHY = 1190;
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  // her counter, flowers, and her phone lying face up: silent
  s += W.counter(60, 1430, 960, 260, PEACH, DPEACH);
  s += Ch.person(330, 1560, t, { ...flo, pose: 'phoneIdle', mood: 'happy', s: .95 });
  s += bouquet(420, 1330, .8, t);
  s += `<rect x="${PHX - 90}" y="${PHY - 20}" width="180" height="260" rx="26" fill="#000" stroke="#5f5a56" stroke-width="6"/><rect x="${PHX - 74}" y="${PHY + 4}" width="148" height="212" rx="14" fill="#2c2927"/>`;
  s += W.T('0', PHX, PHY + 120, 80, '#fff', { ls: 0 }) + W.T('messages', PHX, PHY + 166, 24, '#bdb7b2', { mono: 1, w: 700, ls: 0 });
  let lost = 0, lastLost = null;
  SENDS.forEach((a, i) => {
    const x = 200 + i * 340, y = 590;
    const sent = t > a + .15, k = i === 0 ? 1 : eb(seg(t, a - .3, a));
    s += reqCard(x, y, i, t, k, sent);
    // the request flies towards her phone…
    const lt = t - a - .15;
    if (lt > 0 && lt < FLY) {
      const k2 = eo(clamp(lt / FLY)), ex = x + (PHX - x) * k2, ey = y + 170 + (PHY - 70 - y - 170) * k2 - Math.sin(k2 * Math.PI) * 90;
      s += `<path d="M${x} ${y + 170} Q${f((x + PHX) / 2)} ${f(y + 150)} ${PHX} ${PHY - 70}" stroke="${PEACH}" stroke-width="4" stroke-dasharray="12 14" fill="none" opacity=".45"/>`;
      s += envelope(ex, ey, k2 * 30, 1);
    }
    // …and bursts just before it gets there
    const bt = t - (a + .15 + FLY);
    if (bt >= 0) {
      lost++; lastLost = a + .15 + FLY;
      if (bt < .6) for (let j = 0; j < 7; j++) { const ang = j * 0.9 + i, d = 40 + bt * 380; s += `<rect x="${f(PHX + Math.cos(ang) * d - 14)}" y="${f(PHY - 70 + Math.sin(ang) * d * .7 + bt * bt * 600 - 10)}" width="28" height="20" fill="#fff" opacity="${f(1 - bt / .6)}" transform="rotate(${f(j * 40 + bt * 400)} ${f(PHX + Math.cos(ang) * d)} ${f(PHY - 70 + Math.sin(ang) * d * .7)})"/>`; }
      if (bt < .9) s += xMark(PHX, PHY - 70, seg(bt, 0, .2) * (1 - seg(bt, .7, .9)));
      // card grey + crossed out once its request is lost
      s += `<g opacity="${f(.55 * seg(bt, 0, .2))}"><rect x="${x - 145}" y="${y - 150}" width="290" height="290" rx="34" fill="${INK}"/></g>` + xMark(x + 110, y - 116, seg(bt, .05, .3), 34);
    }
  });
  // the tally: a big ink number on the counter front, no box
  if (lost > 0) {
    const bump = 1 + .22 * Math.sin(Math.PI * clamp((t - lastLost) / .25)) * (t - lastLost < .25 ? 1 : 0);
    s += `<g transform="translate(580 1575) scale(${f(bump)})">` + W.T(String(lost), 0, 55, 170, INK, { ls: -4 }) + `</g>` + W.T(lost === 1 ? 'quote lost' : 'quotes lost', 660, 1610, 46, INK, { a: 'start', mono: 1, w: 700, ls: 0 });
  }
  s += S.head(t, -2, '*Three* *people* asked | her for a quote. | She never knew.', { col: '#fff', acc: PEACH, size: 80, y: 120 });
  return s;
}

// ---------- 3.3–6.1 STORY (paper): they wait for a reply that never comes; her inbox stays quiet ----------
function story(t) {
  let s = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  const lt = t - STORY, days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], d = Math.min(4, Math.floor(lt / .5));
  // three customers, each staring at a phone with no reply
  CUS.forEach((c, i) => {
    const x = 200 + i * 340, y = 560, k = eb(seg(t, STORY + .05 + i * .12, STORY + .35 + i * .12));
    const mood = lt > 1.4 ? 'grumpy' : 'smile';
    let g = `<rect x="${x - 150}" y="${y - 150}" width="300" height="420" rx="30" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
    g += Ch.head(x, y - 40, t + i * .4, { ...c, mood, s: .62 });
    g += `<rect x="${x - 134}" y="${y + 70}" width="268" height="70" rx="22" fill="${C.green}"/>` + W.T(ASK[i], x, y + 115, 23, '#fff', { ls: 0 });
    g += W.T('No reply', x, y + 200, 34, RED, { ls: 0 });
    g += W.T(`${d + 1} ${d ? 'days' : 'day'}`, x, y + 246, 28, MUTE, { mono: 1, w: 700, ls: 0 });
    s += W.pop(x, y + 60, k, g);
  });
  // the day ticking over
  s += `<rect x="370" y="1010" width="340" height="110" rx="55" fill="${INK}"/>` + W.T(days[d], 540, 1086, 60, '#fff', { mono: 1, w: 700, ls: 0 });
  // her side: refreshing a quiet inbox
  s += W.counter(60, 1500, 960, 260, PEACH, DPEACH);
  s += `<rect x="560" y="1220" width="400" height="270" rx="18" fill="${INK}"/><rect x="576" y="1236" width="368" height="238" rx="10" fill="#fff"/><rect x="576" y="1236" width="368" height="60" fill="${INK}"/>` + W.T('Inbox', 600, 1278, 32, '#fff', { a: 'start' });
  const spin = (t * 400) % 360;
  s += `<g transform="translate(910 1266) rotate(${f(spin)})"><path d="M-14 0 a14 14 0 1 1 5 10" stroke="#fff" stroke-width="6" fill="none"/></g>`;
  s += W.T('No new messages', 760, 1400, 34, MUTE, { ls: 0 });
  s += Ch.person(300, 1660, t, { ...flo, pose: lt > 1.4 ? 'shrug' : 'phoneIdle', mood: 'sad', s: .9 });
  s += bouquet(120, 1420, .75, t, seg(t, STORY, TURN));
  s += S.head(t, STORY + .05, 'Her inbox: *empty.* | All week.', { col: INK, acc: RED, size: 92, y: 130 });
  return s;
}

// ---------- 6.1–8.2 TURN (peach): her site says Sent!, the message never arrives ----------
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="${PEACH}"/>`;
  const lt = t - TURN;
  let inner = `<rect x="182" y="600" width="456" height="80" fill="${INK}"/>` + W.T('Your Florist · Contact', 204, 652, 30, '#fff', { a: 'start' });
  ['Name: Amy', 'Wedding, 14 June', '40 guests. Quote?'].forEach((v, i) => inner += `<rect x="204" y="${710 + i * 100}" width="412" height="76" rx="14" fill="${PAPER}" stroke="#d9d4cf" stroke-width="3"/>` + W.T(v, 226, 758 + i * 100, 30, INK, { a: 'start', w: 800, ls: 0 }));
  const sent = lt > .5;
  inner += `<rect x="234" y="1020" width="352" height="90" rx="45" fill="${sent ? C.green : RED}"/>` + W.T(sent ? 'Sent! ✓' : 'Send', 410, 1080, 44, '#fff');
  s += W.phone(160, 520, 500, 700, inner, { k: eb(seg(t, TURN, TURN + .25)), demo: false });
  if (lt > .25 && lt < .5) s += `<circle cx="410" cy="1060" r="${f(20 + (lt - .25) * 200)}" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/>`;
  // the message sets off towards her shop… and drops
  if (lt > .6) {
    const k = clamp((lt - .6) / .7);
    const ex = 470 + 360 * Math.min(1, k * 1.6), ey = 1000 - 150 * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) + Math.max(0, k - .62) * 1400;
    s += `<path d="M470 1000 Q650 820 830 860" stroke="${INK}" stroke-width="5" stroke-dasharray="14 14" fill="none" opacity=".4"/>`;
    s += envelope(ex, ey, Math.max(0, k - .62) * 300, 1);
  }
  // her shop, waiting
  s += `<rect x="740" y="1240" width="280" height="260" rx="14" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="730" y="1210" width="300" height="50" rx="8" fill="${INK}"/>` + W.T('HER SHOP', 880, 1246, 30, '#fff', { ls: 2 }) + bouquet(880, 1430, .7, t);
  if (lt > 1.4) s += require('./w6').stamp(700, 1380, 'NEVER ARRIVED', seg(t, TURN + 1.4, TURN + 1.65), { size: 52, rot: -10 });
  s += `<rect x="0" y="170" width="1080" height="250" fill="${INK}"/>` + S.head(t, TURN + .05, 'Her website said *‘Sent!’* | It never reached her.', { col: '#fff', acc: PEACH, size: 76, y: 220 });
  return s;
}

// ---------- 8.2–10.15 COST (red): they ordered from another florist ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="${RED}"/>`;
  s += `<rect x="90" y="620" width="900" height="300" rx="20" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="70" y="590" width="940" height="70" rx="12" fill="${INK}"/>` + W.T('ANOTHER FLORIST', 540, 640, 44, '#fff', { ls: 3 });
  for (let i = 0; i < 5; i++) s += bouquet(200 + i * 170, 860, .8, t);
  CUS.forEach((c, i) => {
    const a = COST + .15 + i * .25, x = S.tw(t, a, a + .7, 1300, 220 + i * 320);
    s += Ch.person(x, 1500, t + i * .3, { ...c, pose: t > a + .7 ? 'thumbs' : 'walk', mood: 'happy', s: .85, dir: -1, ph: i * .2 });
    if (t > a + .7) s += bouquet(x - 50, 1150, .75, t) + W.pop(x, 1020, eb(seg(t, a + .7, a + .95)), `<rect x="${x - 110}" y="975" width="220" height="70" rx="20" fill="${INK}"/>` + W.T('Ordered ✓', x, 1022, 34, '#fff', { ls: 0 }));
  });
  s += S.head(t, COST + .05, 'So they asked | *another* *florist.*', { col: '#fff', acc: INK, size: 92, y: 230 });
  return s;
}

// ---------- 10.15–14 FIX (paper): every message lands on her phone; each customer gets a reply ----------
const NOTE = [[10.55, 'Wedding, 14 June · 40 guests'], [11.25, 'Funeral wreath · Friday'], [11.95, 'Office flowers · weekly']];
function fix(t) {
  let s = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  s += W.counter(60, 1380, 960, 200, PEACH, DPEACH) + bouquet(140, 1300, .9, t) + bouquet(950, 1300, .9, t);
  let inner = `<rect x="212" y="460" width="656" height="1000" fill="${INK}"/>` + W.T('12:41', 540, 620, 110, '#fff', { ls: -2 }) + W.T('Wednesday', 540, 680, 32, '#d9d4cf', { ls: 0 });
  NOTE.forEach(([a, txt], i) => {
    if (t < a) return; const k = eo(seg(t, a, a + .3)), y = 740 + i * 170 - (1 - k) * 80;
    inner += `<g opacity="${f(k)}"><rect x="236" y="${f(y)}" width="608" height="150" rx="26" fill="#fff"/><circle cx="290" cy="${f(y + 52)}" r="26" fill="${C.green}"/>` + W.T('New quote request', 334, y + 62, 32, INK, { a: 'start', w: 900, ls: 0 }) + W.T(txt, 262, y + 116, 28, '#5f5a56', { a: 'start', w: 800, ls: 0 }) + `</g>`;
  });
  if (t > 12.6) {
    const k = eb(seg(t, 12.6, 12.9));
    inner += W.pop(540, 1340, k, `<rect x="236" y="1270" width="608" height="140" rx="26" fill="${C.green}"/>` + W.T('Auto reply sent to each:', 540, 1322, 28, '#e6f6ee', { ls: 0 }) + W.T('“Thanks! Your quote today.”', 540, 1378, 32, '#fff', { ls: 0 }));
  }
  s += W.phone(190, 400, 700, 1080, inner, { k: eb(seg(t, FIX + .05, FIX + .35)), demo: false, screen: INK });
  s += `<circle cx="900" cy="1600" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(900, 1610, t, { ...flo, mood: 'happy', s: .85 });
  if (t > 12.6) s += confetti(540, 1560, 12.6, t, 20);
  s += S.head(t, FIX + .1, 'Now every message | *lands* *on* *her* *phone.*', { col: INK, acc: RED, size: 80, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PAPER, 0.4) + S.wipe(t, TURN, PEACH, 0.4) + S.wipe(t, COST, RED, 0.4) + S.wipe(t, FIX, INK, 0.45);
    s += V.endCard(t, END, 'peach', 'Comment FORM', 'Free check · no sales call', { reveal: 'side' });
    return s;
  },
};
