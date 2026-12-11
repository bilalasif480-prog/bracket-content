// WEEK-06 #5 · Sat 19 Dec · Hair salon · can't buy gift vouchers online at Christmas (sheet row 51) · Comment GIFT
// Owner feels: (asleep) then gutted next morning. Customer feels: late-night Christmas panic, wants it sorted now.
// Beats: twelve windows light up at night, people want to buy from her (wanted 1→12, sold 0) → six days to Christmas →
// her page says "ask in the salon" (tap, nothing) → they bought next door's voucher → her voucher page sells and emails them by itself.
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
const NIGHT = '#1d1b3a', ROSE = '#e8738f', GOLD = '#f5c451';
const owner = { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[1], top: ROSE, bottom: '#2f3a4a', acc: { earrings: 1 }, blinkPh: .1 };
const FACE = [HAIR.dark, HAIR.blond, HAIR.black, HAIR.ginger, HAIR.brown, HAIR.grey];
const STY = ['long', 'short', 'curly', 'bun', 'buzz', 'pony'];

function stars(t) { let s = ''; for (let i = 0; i < 18; i++) s += `<circle cx="${(i * 233) % 1080}" cy="${60 + (i * 97) % 480}" r="${3 + (i % 3)}" fill="#fff" opacity="${f(.4 + .4 * Math.abs(Math.sin(t * 2 + i)))}"/>`; return s; }
function snow(t, y0 = 0, y1 = 1920) { let s = ''; for (let i = 0; i < 26; i++) { const p = (t * .18 + i * .137) % 1; s += `<circle cx="${f((i * 157 + Math.sin(t + i) * 30) % 1080)}" cy="${f(y0 + p * (y1 - y0))}" r="${4 + i % 4}" fill="#fff" opacity=".8"/>`; } return s; }
function voucherCard(x, y, w, col, label, k = 1) {
  return W.pop(x + w / 2, y + w * .3, k, `<rect x="${x}" y="${y}" width="${w}" height="${w * .6}" rx="22" fill="${col}" stroke="${INK}" stroke-width="6"/><path d="M${x + w * .72} ${y} v${w * .6}" stroke="${GOLD}" stroke-width="14"/><path d="M${x} ${y + w * .3} h${w}" stroke="${GOLD}" stroke-width="14"/>` + W.T('GIFT', x + w * .36, y + w * .25, w * .13, '#fff', { ls: 2 }) + W.T(label, x + w * .36, y + w * .45, w * .07, '#fff', { ls: 0, w: 800 }));
}

// ---------- 0–3.3 HOOK: twelve windows, twelve people wanting to buy ----------
const ON = Array.from({ length: 12 }, (_, i) => -0.25 + i * 0.25);
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="${NIGHT}"/>` + stars(t);
  s += `<circle cx="900" cy="520" r="60" fill="#fff4c8"/><circle cx="925" cy="505" r="54" fill="${NIGHT}"/>`;
  s += `<rect x="60" y="560" width="960" height="580" fill="#3a3560" stroke="${INK}" stroke-width="7"/>`;
  ON.forEach((a, i) => {
    const c = i % 4, r = Math.floor(i / 4), x = 100 + c * 232, y = 585 + r * 180, lit = t >= a;
    s += `<rect x="${x}" y="${y}" width="190" height="160" rx="8" fill="${lit ? '#ffd98a' : '#26233f'}" stroke="${INK}" stroke-width="5"/>`;
    if (lit) {
      const k = eb(seg(t, a, a + .2));
      s += W.pop(x + 95, y + 110, k, Ch.head(x + 80, y + 105, t + i, { female: i % 2 === 0, hair: STY[i % 6], hairCol: FACE[i % 6], skin: SKIN[i % 5], mood: 'smile', s: .42 }) + `<rect x="${x + 116}" y="${y + 80}" width="30" height="52" rx="6" fill="${INK}"/><rect x="${x + 119}" y="${y + 84}" width="24" height="42" rx="4" fill="#bfe3f2"/>`);
      s += W.pop(x + 140, y + 36, eb(seg(t, a + .05, a + .3)), `<rect x="${x + 96}" y="${y + 12}" width="88" height="44" rx="12" fill="#fff" stroke="${INK}" stroke-width="3"/>` + W.T('Gift?', x + 140, y + 44, 26, C.red, { ls: 0 }));
    }
  });
  // her salon, closed for the night
  s += `<rect x="60" y="1150" width="960" height="230" fill="#f6d5dd" stroke="${INK}" stroke-width="7"/><rect x="40" y="1130" width="1000" height="60" rx="8" fill="${ROSE}"/>` + W.T('YOUR SALON', 540, 1173, 40, '#fff', { ls: 4 });
  for (let y = 1210; y < 1378; y += 26) s += `<path d="M120 ${y} H960" stroke="#b9a7ad" stroke-width="6"/>`;
  s += W.sign(540, 1300, 300, 70, 'CLOSED', { bg: INK, size: 40, ls: 3 });
  s += `<rect y="1380" width="1080" height="540" fill="#2c2a40"/>` + snow(t, 470, 1390);
  const [n, last] = Z.count(t, ON);
  s += Z.chip(330, 1465, 'WANTED', n, last, t, { w: 380, h: 110, ns: 80, bg: C.red });
  s += Z.chip(760, 1465, 'SOLD', 0, null, t, { w: 320, h: 110, ns: 80, bg: '#4a4566' });
  s += S.head(t, -2, '*Twelve* *people* wanted | to buy from her tonight. | She sold *nothing.*', { col: '#fff', acc: GOLD, size: 76, y: 150 });
  return s;
}

// ---------- 3.3–6.1 STORY: six days to Christmas, late-night panic ----------
function story(t) {
  let s = W.room(t, { wall: '#3b3f6b', floor: '#2b2d4a', pattern: 'stripes', pcol: 'rgba(255,255,255,.04)', fy: 1440 });
  s += W.windowNight(90, 600, 300, 300, t) + snow(t, 610, 890).replace(/cx="(\d+)/g, (m, x) => `cx="${90 + (+x % 300)}`);
  // tree
  s += `<path d="M880 640 L1000 1000 H760 Z M880 800 L1030 1200 H730 Z" fill="#2f7d4f" stroke="${INK}" stroke-width="6"/><rect x="860" y="1200" width="40" height="80" fill="#7a4b2f"/><circle cx="880" cy="630" r="22" fill="${GOLD}"/>`;
  for (let i = 0; i < 7; i++) s += `<circle cx="${780 + (i * 61) % 200}" cy="${880 + (i * 47) % 280}" r="12" fill="${[C.red, GOLD, '#7cc4ff'][i % 3]}" opacity="${f(.6 + .4 * Math.sin(t * 5 + i))}"/>`;
  // sofa + customer, phone in hand
  s += `<rect x="140" y="1180" width="560" height="200" rx="40" fill="#8e7cc3" stroke="${INK}" stroke-width="6"/><rect x="140" y="1080" width="560" height="140" rx="40" fill="#7a68b0" stroke="${INK}" stroke-width="6"/>`;
  s += Ch.person(420, 1500, t, { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[3], top: GOLD, bottom: '#2f3a4a', pose: 'phoneIdle', mood: 'shock', sweat: true, s: 1.0 });
  // calendar countdown
  const d = 6;
  s += W.pop(560, 700, eb(seg(t, STORY + .2, STORY + .5)), `<rect x="430" y="600" width="260" height="230" rx="18" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="430" y="600" width="260" height="66" rx="18" fill="${C.red}"/>` + W.T('19 DEC', 560, 648, 38, '#fff', { ls: 1 }) + W.T(String(d), 560, 770, 100, INK) + W.T('days to go', 560, 812, 28, '#5f5a56', { ls: 0 }));
  s += W.T('11:04 PM', 560, 888, 50, GOLD, { mono: 1, w: 700, ls: 0 });
  s += S.head(t, STORY + .05, 'Six days to Christmas. | They needed a *present.*', { col: '#fff', acc: GOLD, size: 80, y: 240 });
  return s;
}

// ---------- 6.1–8.2 TURN: her page says "ask in the salon" ----------
function turn(t) {
  let s = `<rect width="1080" height="1920" fill="#5b2a3c"/>`;
  const lt = t - TURN;
  let inner = `<rect x="212" y="560" width="656" height="140" fill="${ROSE}"/>` + W.T('YOUR SALON', 540, 650, 50, '#fff', { ls: 3 });
  inner += voucherCard(300, 760, 480, '#c9a3ad', 'Gift vouchers', 1);
  inner += `<rect x="252" y="1080" width="576" height="150" rx="24" fill="#fff4c8" stroke="${GOLD}" stroke-width="5"/>` + W.T('Gift vouchers:', 540, 1140, 44, INK) + W.T('ask in the salon.', 540, 1200, 44, C.red);
  const tapped = lt > .9;
  inner += `<rect x="292" y="1270" width="496" height="110" rx="55" fill="${tapped ? '#b9b4b0' : C.red}"/>` + W.T(tapped ? 'Can’t buy online' : 'Buy a voucher', 540, 1342, 44, '#fff');
  s += W.phone(190, 480, 700, 1000, inner, { k: eb(seg(t, TURN, TURN + .3)), demo: false });
  if (lt > .55 && lt < 1.4) { const k = eo(seg(lt, .55, .85)); s += `<g transform="translate(700 ${f(1700 - 330 * k)}) rotate(-15)"><path d="M-50 0 Q-55 -140 0 -160 Q55 -140 50 0 L55 240 H-55 Z" fill="${SKIN[3]}" stroke="${INK}" stroke-width="6"/></g>`; }
  if (lt > 1.0) s += Z.stamp(540, 1450, 'NOT ONLINE', seg(lt, 1.0, 1.2), { size: 56, rot: -8 });
  s += S.head(t, TURN + .05, 'Her page said: | *‘Ask* *in* *the* *salon.’*', { col: '#fff', acc: GOLD, size: 84, y: 220 });
  return s;
}

// ---------- 8.2–10.15 COST: next door's voucher, bought in two taps ----------
function cost(t) {
  let s = `<rect width="1080" height="1920" fill="#f6d5dd"/>`;
  for (let i = 0; i < 3; i++) {
    const a = COST + .15 + i * .35, x = 130 + i * 40, y = 620 + i * 260;
    s += W.pop(540, y + 120, eb(seg(t, a, a + .25)), `<g transform="rotate(${[-4, 3, -2][i]} 540 ${y + 120})"><rect x="${x}" y="${y}" width="740" height="240" rx="26" fill="#fff" stroke="${INK}" stroke-width="6"/>` + voucherCard(x + 30, y + 30, 300, '#4a6fa5', 'Salon next door', 1) + W.T('Bought ✓', x + 360, y + 100, 54, C.green, { a: 'start' }) + W.T('Emailed in seconds', x + 360, y + 160, 30, '#5f5a56', { a: 'start', w: 800, ls: 0 }) + `</g>`);
  }
  s += S.head(t, COST + .05, 'So they bought | *next* *door’s.*', { col: INK, acc: C.red, size: 96, y: 240 });
  return s;
}

// ---------- 10.15–14 FIX: her voucher page sells while she sleeps ----------
const SOLD = [10.9, 11.5, 12.1, 12.7];
function fix(t) {
  let s = `<rect width="1080" height="1920" fill="${NIGHT}"/>` + stars(t);
  // bedroom: she's asleep
  s += `<rect x="80" y="1260" width="620" height="200" rx="30" fill="#f6d5dd" stroke="${INK}" stroke-width="6"/><rect x="80" y="1180" width="120" height="280" rx="20" fill="${ROSE}" stroke="${INK}" stroke-width="6"/>`;
  s += Ch.head(280, 1230, t, { ...owner, mood: 'sleep', s: .85, rot: -70 }) + `<path d="M330 1250 h360 v90 h-360 z" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.zzz(330, 1120, t, '#fff', 1.2);
  // the phone on the bedside table, lighting up
  let inner = `<rect x="560" y="560" width="400" height="80" fill="${ROSE}"/>` + W.T('Your Salon · vouchers', 760, 612, 30, '#fff');
  SOLD.forEach((a, i) => { if (t < a) return; const k = eb(seg(t, a, a + .25)), y = 670 + i * 130; inner += W.pop(760, y + 55, k, `<rect x="580" y="${y}" width="360" height="110" rx="20" fill="#fff"/><circle cx="625" cy="${y + 55}" r="24" fill="${C.green}"/>` + W.T('Voucher sold ✓', 665, y + 50, 30, INK, { a: 'start', w: 900, ls: 0 }) + W.T('emailed to buyer', 665, y + 86, 24, '#5f5a56', { a: 'start', w: 800, ls: 0 })); });
  s += W.phone(540, 500, 440, 760, inner, { k: eb(seg(t, FIX + .05, FIX + .35)), demo: false, screen: '#2c2a40' });
  s += `<rect x="520" y="1300" width="480" height="40" rx="10" fill="#7a4b2f"/>`;
  s += W.T('11:12 PM', 260, 700, 60, GOLD, { mono: 1, w: 700, ls: 0 });
  const [n, last] = Z.count(t, SOLD);
  s += Z.chip(280, 860, 'SOLD', n, last, t, { w: 340, h: 110, ns: 80, bg: C.green });
  if (t > SOLD[3]) s += confetti(760, 1545, SOLD[3], t, 22);
  s += S.head(t, FIX + .1, 'Now her vouchers sell | *while* *she* *sleeps.*', { col: '#fff', acc: GOLD, size: 76, y: 220 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, '#3b3f6b', 0.4) + S.wipe(t, TURN, '#5b2a3c', 0.4) + S.wipe(t, COST, '#f6d5dd', 0.4) + S.wipe(t, FIX, NIGHT, 0.45);
    s += V.endCard(t, END, 'dark', 'Comment GIFT', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
