// WEEK-05 #7 · Mon 14 Dec · SEO · problem: buried on page 3 of Google (electrician)
// Format: a long Google results scroll with page markers → hook: proud electrician "We're on Google!" → story: a customer with
// a flickering light searches and calls the first name → turn: the scroll to page 3, cobwebs → why: his site never said what
// or where → payoff: a page for every job + area; his phone rings (loops to his phone at the start) → Comment PAGE (spoken).
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const M = require('./mk');
const V = require('./w5');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.0, END = 13.85;
const STORY = 3.3, TURN = 6.1, CONS = 8.85, PAY = 10.8;
const G = 1500;

const spark = { hair: 'short', hairCol: HAIR.brown, skin: SKIN[1], top: '#ff8c1a', bottom: '#2f3a4a', acc: { cap: '#3a7bd5', stripe: '#fff36b' }, blinkPh: .5 };
const cust = { female: true, hair: 'long', hairCol: HAIR.dark, skin: SKIN[3], top: '#e05a9a', bottom: '#3d3a38', blinkPh: 1.3 };

function van(t, x) {
  let s = `<rect x="${x}" y="1120" width="520" height="300" rx="30" fill="#fff" stroke="${INK}" stroke-width="7"/><path d="M${x + 520} 1200 h110 l60 90 v130 h-170 z" fill="#fff" stroke="${INK}" stroke-width="7"/><rect x="${x + 540}" y="1215" width="80" height="70" rx="8" fill="#cfe9f5"/>`;
  s += `<path d="M${x + 210} 1180 l-40 90 h40 l-30 90 l90 -120 h-44 l34 -60z" fill="${C.gold}" stroke="${INK}" stroke-width="5"/>` + W.T('ELECTRICAL', x + 300, 1400, 34, INK, { ls: 2 });
  for (const wx of [x + 110, x + 560]) s += `<circle cx="${wx}" cy="1430" r="52" fill="${INK}"/><circle cx="${wx}" cy="1430" r="22" fill="#9aa3ad"/>`;
  return s;
}
function result(x, y, w, title, sub, o = {}) {
  let g = `<rect x="${x}" y="${y}" width="${w}" height="150" rx="18" fill="${o.hi ? '#fff8e1' : '#fff'}" stroke="${o.hi ? C.gold : '#e6e2de'}" stroke-width="${o.hi ? 6 : 3}"/>`;
  g += W.T(title, x + 26, y + 64, 36, '#1a0dab', { a: 'start', w: 800, ls: -.5 }) + W.T(sub, x + 26, y + 112, 26, '#4d5156', { a: 'start', w: 800, ls: 0 });
  return g;
}

// ---------- 0–3.3 HOOK ----------
// 14 Dec daily review: counted loss from frame 1 (jobs lost this week 1 -> 4), each lost job lands as a card; silent phone.
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="#dceefa"/>` + W.cloud(240, 560, .6, '#fff') + `<rect y="${G - 20}" width="1080" height="440" fill="#9aa3ad"/>`;
  s += van(t, 360);
  s += Ch.person(220, G + 30, t, { ...spark, pose: 'phoneIdle', mood: t > 1.2 ? 'sad' : 'tired', s: 1, acc: { ...spark.acc, phone: '#bfe3f2' } });
  const ticks = [.3, 1.0, 1.7, 2.4];
  const n = ticks.filter(a => t >= a).length;
  s += `<rect x="270" y="400" width="540" height="170" rx="24" fill="${INK}"/>` + W.T('Jobs lost this week', 540, 452, 34, '#fff', { w: 800, ls: 0 }) + W.T(String(Math.max(1, n)), 540, 548, 92, n >= 4 ? '#ff4d3d' : '#ffb3a8', { ls: -2 });
  const who = ['Electrician one', 'Electrician two', 'Electrician three', 'Electrician one'];
  ticks.forEach((a, i) => { if (t < a) return; const y = 640 + i * 100;
    s += W.pop(780, y + 40, eb(seg(t, a, a + .25)), `<rect x="560" y="${y}" width="440" height="80" rx="40" fill="#fff" stroke="${C.red}" stroke-width="5"/>` + W.T('Booked ' + who[i], 780, y + 52, 30, INK, { w: 800, ls: -.5 })); });
  if (t > 2.6) s += M.qmarks(330, 820, t, 2.6, 2);
  s += S.head(t, -2, 'He lost *four* *jobs* | *this* *week.*', { col: INK, acc: C.red, size: 96, y: 120 });
  return s;
}

// ---------- 3.3–6.1 STORY: flickering light, she searches, calls the first ----------
function story(t) {
  const lt = t - STORY;
  const on = Math.sin(t * 37) > .2 || (t * 3) % 1 > .6;
  let s = W.room(t, { wall: on ? '#f4ead8' : '#5b5550', floor: on ? '#cdb89c' : '#4a4540', fy: G - 40 });
  s += `<path d="M300 380 V470" stroke="${INK}" stroke-width="6"/><circle cx="300" cy="500" r="40" fill="${on ? '#ffe98a' : '#8a847f'}" stroke="${INK}" stroke-width="5"/>`;
  if (on) s += `<circle cx="300" cy="500" r="90" fill="#ffe98a" opacity=".3"/>`;
  s += Ch.person(220, G + 30, t, { ...cust, pose: 'phoneIdle', mood: 'tired', s: 1, acc: { phone: '#bfe3f2' } });
  let inner = `<rect x="452" y="574" width="536" height="900" fill="#f6f4f2"/><rect x="472" y="594" width="496" height="70" rx="35" fill="#fff"/>` + W.T('electrician Salford', 500, 640, 30, INK, { a: 'start', w: 800, ls: 0 });
  inner += W.T('PAGE 1', 720, 720, 24, '#8a847f', { mono: 1, w: 700, ls: 2 });
  [['Electrician one', 'Salford · Open 24 hours'], ['Electrician two', 'Salford · Call now'], ['Electrician three', 'Eccles · Open now']].forEach(([n, sub], i) => { const a = STORY + .4 + i * .25; if (t > a) inner += W.pop(720, 820 + i * 170, eb(seg(t, a, a + .25)), result(472, 745 + i * 170, 496, n, sub, { hi: i === 0 && lt > 1.6 })); });
  s += W.phone(430, 510, 580, 1000, inner, { k: eb(seg(lt, 0, .3)), demo: false });
  if (lt > 1.6) s += M.ripple(720, 820, t, STORY + 1.6);
  if (lt > 1.9) s += Ch.bubble(250, 820, 'Calling the|first one.', seg(lt, 1.9, 2.1), { tail: 0, size: 40 });
  s += S.head(t, STORY + .05, 'She needed one | *tonight.*', { col: on ? INK : '#fff', acc: C.red, size: 96, y: 150 });
  return s;
}

// ---------- 6.1–8.1 TURN: the scroll to page 3 ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="#f6f4f2"/>`;
  const scroll = 1700 * eo(seg(lt, .1, 1.1));
  let list = '';
  const rows = [];
  for (let p = 1; p <= 3; p++) { rows.push(['page', p]); for (let i = 0; i < 4; i++) rows.push(['r', p, i]); }
  let y = 520;
  rows.forEach(r => {
    const yy = y - scroll;
    if (r[0] === 'page') { list += `<rect x="0" y="${f(yy)}" width="1080" height="90" fill="${r[1] === 3 ? C.red : INK}"/>` + W.T('PAGE ' + r[1], 540, yy + 62, 48, '#fff', { ls: 4 }); y += 110; }
    else { const mine = r[1] === 3 && r[2] === 2;
      list += result(90, yy, 900, mine ? 'Your Electrical' : 'Another result', mine ? 'Salford · electrician' : 'Directory listing', { hi: mine });
      if (mine && lt > 1.2) list += W.cobweb(90, yy, 120, seg(lt, 1.2, 1.6)) + W.cobweb(990, yy, 120, seg(lt, 1.3, 1.7), -1) + Ch.dust(540, yy + 150, lt - 1.2, { n: 7, spread: 300 });
      y += 180; }
  });
  s += list;
  s += `<rect width="1080" height="440" fill="#f6f4f2"/>`;
  if (lt > 1.3) s += M.stamp(540, 1560, t, TURN + 1.3, 'NOBODY SCROLLS HERE', { w: 820, size: 58, rot: -4 });
  s += S.head(t, TURN + .05, 'He was on | *page* *3.*', { col: INK, acc: C.red, size: 110, y: 130 });
  return s;
}

// ---------- 8.1–10.1 WHY: his site never said what or where ----------
function cons(t) {
  const lt = t - CONS;
  let s = `<rect width="1080" height="1920" fill="${INK}"/>`;
  for (let i = 0; i < 20; i++) s += `<circle cx="${(i * 197) % 1080}" cy="${(i * 331) % 1920}" r="${4 + i % 3 * 3}" fill="#3a3634"/>`;
  s += `<rect x="90" y="500" width="900" height="760" rx="30" fill="#fff" stroke="#fff" stroke-width="4"/><rect x="90" y="500" width="900" height="80" rx="30" fill="#3a3735"/><rect x="90" y="550" width="900" height="30" fill="#3a3735"/>`;
  s += `<rect x="130" y="620" width="820" height="300" rx="16" fill="#e7e2dc"/>` + W.T('Welcome to', 540, 750, 64, '#9a948f', { ls: -2 }) + W.T('our website!', 540, 840, 64, '#9a948f', { ls: -2 });
  const miss = [['“electrician”', .3], ['“Salford”', .6], ['the jobs he does', .9]];
  miss.forEach(([m, a], i) => { if (lt < a) return; const yy = 980 + i * 90;
    s += W.pop(540, yy, eb(seg(lt, a, a + .25)), `<rect x="170" y="${yy - 38}" width="740" height="76" rx="38" fill="#fde3df"/>` + W.T('Never says ' + m, 220, yy + 14, 36, INK, { a: 'start', w: 800, ls: -.5 }) + `<circle cx="860" cy="${yy}" r="26" fill="${C.red}"/><path d="M849 ${yy - 11} l22 22 M871 ${yy - 11} l-22 22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`); });
  s += `<circle cx="170" cy="1430" r="110" fill="#fff" stroke="${C.peach}" stroke-width="7"/>` + Ch.head(170, 1440, t, { ...spark, mood: 'shock', s: .9 });
  s += S.head(t, CONS + .05, 'His site never said | *“electrician”.*', { col: '#fff', acc: C.peach, size: 84, y: 150 });
  return s;
}

// ---------- 10.1–13.85 PAYOFF: a page for every job; his phone rings ----------
function payoff(t) {
  let s;
  if (t < 12.9) {
    s = `<rect width="1080" height="1920" fill="#3a7bd5"/>`;
    const pages = [['Electrician in Salford', 11.1], ['Fuse box upgrades', 11.3], ['EV charger fitting', 11.5], ['Emergency call-outs', 11.7], ['Areas: Salford, Eccles, Swinton', 11.9]];
    pages.forEach(([n, a], i) => { if (t < a) return; const y = 520 + i * 165;
      s += W.pop(540, y + 65, eb(seg(t, a, a + .25)), `<g transform="rotate(${(i % 2 ? 1.5 : -1.5)} 540 ${y + 65})"><rect x="110" y="${y}" width="860" height="130" rx="24" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="110" y="${y}" width="22" height="130" rx="11" fill="${C.gold}"/>` + W.T(n, 170, y + 82, 42, INK, { a: 'start', ls: -1 }) + `</g>`); });
    s += S.head(t, PAY + .1, 'Now there’s a page | *for* *every* *job* *he* *does.*', { col: '#fff', acc: '#ffe28a', size: 84, y: 140 });
  } else {
    s = `<rect width="1080" height="1920" fill="#dceefa"/>` + W.cloud(240, 560, .6, '#fff') + `<rect y="${G - 20}" width="1080" height="440" fill="#9aa3ad"/>`;
    s += van(t, 360);
    const ring = (t % .5) < .3;
    s += Ch.person(220, G + 30, t, { ...spark, pose: 'phoneIdle', mood: 'happy', s: 1, acc: { ...spark.acc, phone: ring ? '#7cff9a' : '#bfe3f2' } });
    s += Ch.impact(330, 980, ((t - 12.9) % .6) / .6, 'RING', { r: 60, fill: '#fff', stroke: INK, col: C.green });
    s += Ch.bubble(330, 780, 'Hello, Your|Electrical?', seg(t, 13.1, 13.3), { tail: -60, size: 46 });
    s += S.head(t, 12.9, 'Built to be | *found* *on* *Google.*', { col: INK, acc: C.red, size: 92, y: 140 });
  }
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += S.wipe(t, STORY, '#f4ead8', 0.4) + S.wipe(t, TURN, '#f6f4f2', 0.35) + S.wipe(t, CONS, INK, 0.4) + S.wipe(t, PAY, '#3a7bd5', 0.45) + S.wipe(t, 12.9, '#dceefa', 0.35);
    s += V.endCard(t, END, 'paper', 'Comment PAGE', 'Free check · no sales call', { reveal: 'up' });
    return s;
  },
};
