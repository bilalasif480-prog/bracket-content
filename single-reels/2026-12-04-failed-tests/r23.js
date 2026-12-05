// REHOOK · SALON · WEBSITE ON A PHONE · "Her client tried to book on her website… and left after ten seconds."
// Hook: a client on the bus at night, salon website on her phone: tiny text, a menu covering the button → she leaves →
// story: she books the next salon instead → real turn ~6 s: the owner's own big screen, site looks fine →
// on a phone, nobody could find "Book" → payoff: phone-first site, big Book button, time picked, Booked ✓ → Comment SITE.
const { C, clamp, seg, eo, eb, f, confetti } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 15.0, END = 14.0;
const STORY = 3.3, TURN = 6.1, PAY = 10.15;

const owner = { female: true, hair: 'bun', hairCol: HAIR.black, skin: SKIN[2], top: '#7a3fa0', bottom: '#2f3a4a', acc: { earrings: 1 }, blinkPh: .5 };
const client = { female: true, hair: 'curly', hairCol: HAIR.ginger, skin: SKIN[1], top: '#3a7bd5', bottom: '#3d3a38', blinkPh: 1.2 };

// a cramped desktop-style site squeezed onto a phone
function badSite(x, y, w, t, menuOpen) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="760" fill="#fff"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="70" fill="#2f3a4a"/>` + W.T('Your Salon', x + 20, y + 46, 22, '#fff', { a: 'start', w: 800, ls: 0 });
  for (let i = 0; i < 5; i++) s += `<rect x="${x + 200 + i * 80}" y="${y + 28}" width="60" height="12" rx="4" fill="#9aa3ad"/>`;
  s += `<rect x="${x + 20}" y="${y + 100}" width="${w - 40}" height="200" fill="#e9c9d6"/>`;
  for (let i = 0; i < 16; i++) s += `<rect x="${x + 20}" y="${y + 330 + i * 18}" width="${w - 40 - (i % 3) * 60}" height="8" rx="4" fill="#cfcac5"/>`;
  // the tiny book button, bottom right
  s += `<rect x="${x + w - 120}" y="${y + 640}" width="90" height="34" rx="6" fill="${C.red}"/>` + W.T('Book', x + w - 75, y + 663, 18, '#fff', { ls: 0 });
  if (menuOpen) s += `<rect x="${x + w - 330}" y="${y + 520}" width="300" height="180" rx="10" fill="#2f3a4a" opacity=".96"/>` +
    ['Gallery', 'About us', 'Prices PDF'].map((m, i) => W.T(m, x + w - 300, y + 570 + i * 50, 26, '#fff', { a: 'start', w: 700, ls: 0 })).join('');
  return s;
}

// ---------- 0–3.3 HOOK: bus at night, trying to book ----------
function hook(t) {
  let s = `<rect width="1080" height="1920" fill="#232b45"/>`;
  // bus window with passing lights
  s += `<rect x="40" y="560" width="1000" height="420" rx="40" fill="#1a2036" stroke="#3d4a75" stroke-width="10"/>`;
  for (let i = 0; i < 8; i++) { const lx = ((i * 190 - t * 420) % 1200 + 1200) % 1200 - 60; s += `<circle cx="${f(lx)}" cy="${700 + (i % 3) * 60}" r="14" fill="#ffc94a" opacity=".6"/>`; }
  s += `<rect y="980" width="1080" height="940" fill="#3d4a75"/><rect x="120" y="1500" width="840" height="60" rx="20" fill="#2a3560"/>`;
  s += Ch.person(260, 1560, t, { ...client, pose: 'phoneIdle', mood: t > 2.4 ? 'grumpy' : 'tired', s: 1.05 });
  // her phone, big on the right: cramped site, menu pops over the Book button, pinch marks
  let inner = badSite(512, 1094, 436, t, t > 1.3);
  s += W.phone(490, 1030, 480, 860, inner, { k: eb(seg(t, .1, .4)), demo: false });
  if (t > .7 && t < 1.3) s += `<circle cx="${f(720 - 40 * seg(t, .7, 1.2))}" cy="1600" r="22" fill="none" stroke="#fff" stroke-width="5"/><circle cx="${f(820 + 40 * seg(t, .7, 1.2))}" cy="1680" r="22" fill="none" stroke="#fff" stroke-width="5"/>`;
  if (t > 2.4) s += Ch.bubble(300, 1000, 'Where’s BOOK?!', seg(t, 2.4, 2.6), { tail: 0, size: 40 });
  s += S.head(t, -2, 'Her client tried to | book on her website… | and *left* *after* | *ten* *seconds.*', { col: '#fff', acc: C.peach, size: 76, y: 130 });
  return s;
}

// ---------- 3.3–6.1 STORY: back, next salon, booked ----------
function story(t) {
  const lt = t - STORY;
  let s = `<rect width="1080" height="1920" fill="${C.peach}"/>`;
  let inner = `<rect x="352" y="474" width="656" height="110" fill="#f6f4f2"/>` + W.T('hair salon near me', 680, 540, 30, INK, { mono: 1, w: 700, ls: 0 });
  const rows = [['Your Salon', 'Tried · left', '#e9c9d6', 1], ['Salon round the corner', 'Booked ✓ 10:00 Sat', '#cfe9f5', 0]];
  rows.forEach(([n, sub, ph, bad], i) => {
    const a = .2 + i * .6; if (lt < a) return;
    let g = `<rect x="372" y="${610 + i * 170}" width="616" height="140" rx="22" fill="${bad ? '#fff' : '#e9f7ee'}" stroke="${bad ? '#e2ddd8' : C.green}" stroke-width="4"/><rect x="390" y="${628 + i * 170}" width="104" height="104" rx="16" fill="${ph}"/>`;
    g += W.T(n, 516, 672 + i * 170, 34, INK, { a: 'start', w: 800, ls: -.5 }) + W.T(sub, 516, 716 + i * 170, 28, bad ? C.red : '#188038', { a: 'start', mono: 1, w: 700, ls: 0 });
    inner += W.pop(680, 680 + i * 170, eb(seg(lt, a, a + .3)), g);
  });
  s += W.phone(330, 410, 700, 760, inner, { k: eb(seg(lt, 0, .3)), demo: false });
  s += `<circle cx="200" cy="1450" r="130" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(200, 1460, t, { ...client, mood: 'smile', s: 1 });
  if (lt > 1.3) s += Ch.bubble(560, 1330, 'Easy. Booked.', seg(lt, 1.3, 1.5), { tail: 0, size: 44 });
  s += S.head(t, STORY + .05, 'Tiny text. A menu over | the button… *she* *left.*', { col: INK, acc: C.red, size: 82, y: 170 });
  return s;
}

// ---------- 6.1–10.15 TURN: owner's big screen vs a phone ----------
function turn(t) {
  const lt = t - TURN;
  let s = `<rect width="1080" height="1920" fill="#fff4dc"/>`;
  if (lt < 2.0) {
    // owner proudly at a big monitor: the site looks fine
    s += `<rect x="340" y="620" width="640" height="420" rx="24" fill="${INK}"/><rect x="360" y="640" width="600" height="360" rx="10" fill="#fff"/>`;
    s += `<rect x="360" y="640" width="600" height="60" fill="#2f3a4a"/>` + W.T('Your Salon', 390, 680, 26, '#fff', { a: 'start', w: 800, ls: 0 });
    s += `<rect x="390" y="730" width="300" height="200" fill="#e9c9d6"/><rect x="720" y="760" width="200" height="70" rx="12" fill="${C.red}"/>` + W.T('Book now', 820, 806, 30, '#fff', { ls: 0 });
    s += `<rect x="620" y="1040" width="80" height="80" fill="${INK}"/><rect x="540" y="1120" width="240" height="20" rx="8" fill="${INK}"/>`;
    s += Ch.person(200, 1520, t, { ...owner, pose: 'thumbs', mood: 'happy', s: 1 });
  } else {
    // same site on a phone: the Book button hidden under the menu
    s += Ch.person(200, 1520, t, { ...owner, pose: 'phoneIdle', mood: lt > 2.6 ? 'shock' : 'smile', s: 1 });
    s += W.phone(440, 560, 560, 1000, badSite(462, 624, 516, t, true), { k: eb(seg(lt, 2.0, 2.3)), demo: false });
    if (lt > 2.7) s += W.pop(720, 1620, eb(seg(lt, 2.7, 3.0)), `<rect x="460" y="1570" width="520" height="100" rx="50" fill="${C.red}"/>` + W.T('“Book” is hidden', 720, 1635, 40, '#fff', { ls: 0 }));
  }
  s += lt < 2.0
    ? S.head(t, TURN + .05, 'On her own screen… | *it* *looked* *fine.*', { col: INK, acc: C.red, size: 88, y: 170 })
    : S.head(t, TURN + 2.0, 'On a phone, nobody | could find *“Book”.*', { col: INK, acc: C.red, size: 86, y: 170 });
  return s;
}

// ---------- 10.15–14.0 PAYOFF: phone-first site ----------
function payoff(t) {
  let s = `<rect width="1080" height="1920" fill="#232b45"/>`;
  let inner = `<rect x="352" y="474" width="656" height="860" fill="#fff"/>`;
  inner += `<rect x="352" y="474" width="656" height="90" fill="#7a3fa0"/>` + W.T('Your Salon', 680, 532, 38, '#fff', { ls: -.5 });
  inner += `<rect x="382" y="590" width="596" height="200" rx="20" fill="#e9c9d6"/>` + W.T('Cuts · Colour · Blow-dry', 680, 700, 34, INK, { ls: -.5 });
  const tapped = t > 11.2;
  inner += `<rect x="382" y="820" width="596" height="120" rx="60" fill="${tapped ? '#5a2c78' : '#7a3fa0'}"/>` + W.T('Book now', 680, 897, 50, '#fff', { ls: -1 });
  if (t > 11.5) ['Sat 10:00', 'Sat 11:30', 'Sat 14:00'].forEach((tm, i) => {
    const sel = i === 0 && t > 12.0;
    inner += W.pop(680, 1000 + i * 90, eb(seg(t, 11.5 + i * .1, 11.8 + i * .1)), `<rect x="452" y="${962 + i * 90}" width="456" height="74" rx="37" fill="${sel ? C.green : '#f1f3f4'}"/>` + W.T(tm, 680, 1010 + i * 90, 34, sel ? '#fff' : INK, { mono: 1, w: 700, ls: 0 }));
  });
  if (t > 12.4) inner += W.pop(680, 1260, eb(seg(t, 12.4, 12.7)), `<rect x="412" y="1215" width="536" height="90" rx="45" fill="${C.green}"/>` + W.T('Booked ✓', 680, 1275, 44, '#fff', { ls: 0 }));
  s += W.phone(330, 410, 700, 990, inner, { k: eb(seg(t, PAY + .05, PAY + .35)), demo: false });
  if (tapped && t < 11.6) s += `<circle cx="680" cy="880" r="${f(30 + 40 * seg(t, 11.2, 11.6))}" fill="none" stroke="#fff" stroke-width="6" opacity="${f(1 - seg(t, 11.2, 11.6))}"/>`;
  if (t > 12.6) s += confetti(680, 1000, 12.65, t, 24);
  s += `<circle cx="180" cy="1580" r="120" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(180, 1590, t, { ...owner, mood: t > 12.5 ? 'happy' : 'smile', s: .95 });
  if (t > 13.2) s += Ch.bubble(420, 1700, 'Free check?', seg(t, 13.2, 13.4), { tail: 0, size: 48, fill: C.peach });
  s += S.head(t, PAY + .1, 'Now it works | on a phone… | *and* *she* *books* *in* *seconds.*', { col: '#fff', acc: C.peach, size: 70, y: 110 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < PAY ? turn(t) : payoff(t);
    s += S.wipe(t, STORY, C.peach, 0.4) + S.wipe(t, TURN, '#ffc94a', 0.45) + S.wipe(t, PAY, '#7a3fa0', 0.45);
    s += S.endOnly(t, END, 'dark', 'Comment SITE', 'free check · no sales call');
    return s;
  },
};
