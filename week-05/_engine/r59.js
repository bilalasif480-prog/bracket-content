// WEEK-05 #7 REBUILD · Mon 14 Dec 2026 · SEO · problem: customers search for a trade and can't find him, so they call someone else
// (research: week-05 #7 row, "where do you show up when people search for your trade").
// NEW FORMAT (Bilal 14 Dec: "no same-same copies"): split screen, the customer on top and him underneath at the same moment,
// subtitles on the seam between them (no headline at the top, no counter box), night-navy + electric-yellow palette, split end card.
const { C, clamp, seg, eo, eb, f } = require('./lib');
const Ch = require('./chars');
const W = require('./w4');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;

const DUR = 17.6, END = 13.85;
const STORY = 3.3, TURN = 6.1, CONS = 8.1, PAY = 10.1;
const NAVY = '#24305e', NAVY2 = '#1a2347', YEL = '#ffd23f', YEL2 = '#f2b705', SEAM_Y = 900, SEAM_H = 150, BOT = SEAM_Y + SEAM_H;
const GROUND = 1800;

const sparky = { hair: 'short', hairCol: HAIR.brown, skin: SKIN[1], top: '#ff7a1a', bottom: '#2f3a4a', acc: { beard: 1 }, blinkPh: .5 };
const people = [
  { female: true, hair: 'long', hairCol: HAIR.blond, skin: SKIN[0], top: '#5fa8d3', blinkPh: .2 },
  { hair: 'short', hairCol: HAIR.black, skin: SKIN[3], top: '#3f9a5c', blinkPh: .9 },
  { female: true, hair: 'curly', hairCol: HAIR.dark, skin: SKIN[2], top: '#e0607e', blinkPh: 1.4 },
  { hair: 'short', hairCol: HAIR.grey, skin: SKIN[0], top: '#8e7cc3', acc: { beard: 1 }, blinkPh: .4 },
];

// subtitles on the seam: [start, end, text]; the current line types in word by word
const SUBS = [ // [show from, voice end, hide at, text] (voice times from cues/r59.wav.json)
  [0.12, 2.29, 2.41, 'Four people needed an electrician today.'],
  [2.41, 3.28, 3.35, 'None called him.'],
  [3.4, 5.13, 6.1, 'His phone stayed silent all day.'],
  [6.2, 8.05, 8.15, 'They searched for him. He wasn’t there.'],
  [8.2, 9.75, 10.15, 'Four jobs went to someone else.'],
  [10.2, 12.56, 12.95, 'Now he shows up first, and his phone rings.'],
  [12.95, 14.15, 13.86, 'I can fix this for you.'],
];
function seam(t) {
  let s = `<rect x="0" y="${SEAM_Y}" width="1080" height="${SEAM_H}" fill="${INK}"/>`;
  s += `<rect x="0" y="${SEAM_Y}" width="1080" height="8" fill="${YEL}"/><rect x="0" y="${SEAM_Y + SEAM_H - 8}" width="1080" height="8" fill="${YEL}"/>`;
  const cur = SUBS.find(([a, , h]) => t >= a && t < h); if (!cur) return s;
  const words = cur[3].split(' '), step = (cur[1] - cur[0]) * .85 / words.length, shown = Math.min(words.length, Math.floor((t - cur[0]) / step) + 1);
  const size = Math.min(62, Math.floor(1000 / (cur[3].length * 0.53)));
  s += W.T(words.slice(0, shown).join(' '), 540, SEAM_Y + SEAM_H / 2 + size * .36, size, '#fff', { ls: -1 });
  return s;
}
const tagL = (x, y, txt, col) => `<rect x="${x}" y="${y}" width="${txt.length * 19 + 44}" height="52" rx="26" fill="${col}"/>` + W.T(txt, x + 22, y + 36, 30, col === YEL ? INK : '#fff', { a: 'start', mono: 1, w: 700, ls: 1 });

// ---------- top half: the customer and their phone ----------
function resultRow(x, y, w, name, sub, o = {}) {
  const hi = o.hi;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="104" rx="18" fill="${hi ? '#fff6cc' : '#fff'}" stroke="${hi ? YEL2 : '#e3dfdb'}" stroke-width="${hi ? 6 : 3}"/>`;
  s += W.T(name, x + 24, y + 46, 32, hi ? INK : '#2b4bb8', { a: 'start', ls: -.3 }) + W.T(sub, x + 24, y + 84, 24, '#77716c', { a: 'start', w: 700, ls: 0 });
  s += `<rect x="${x + w - 112}" y="${y + 28}" width="92" height="50" rx="25" fill="${o.callCol || '#e9e6e2'}"/>` + W.T('Call', x + w - 66, y + 62, 28, o.callCol ? '#fff' : INK, { ls: 0 });
  return s;
}
function topPhone(t, rows, o = {}) {
  const x = 500, y = 90, w = 540, h = 780;
  let inner = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f4f2ef"/>`;
  inner += `<rect x="${x + 40}" y="${y + 90}" width="${w - 80}" height="70" rx="35" fill="#fff" stroke="#d9d4cf" stroke-width="3"/>`;
  inner += W.T(o.q || 'electrician near me', x + 70, y + 136, 28, INK, { a: 'start', w: 700, ls: 0 });
  inner += `<clipPath id="lst"><rect x="${x}" y="${y + 180}" width="${w}" height="${h - 200}"/></clipPath><g clip-path="url(#lst)"><g transform="translate(0 ${f(o.scroll || 0)})">` + rows.map((r, i) => resultRow(x + 40, y + 190 + i * 124, w - 80, r[0], r[1], r[2] || {})).join('') + '</g></g>';
  if (o.tap) { const [tx, ty, k] = o.tap; if (k > 0 && k < 1) inner += `<circle cx="${tx}" cy="${ty}" r="${f(30 + 30 * k)}" fill="${INK}" opacity="${f(.35 * (1 - k))}"/><circle cx="${tx}" cy="${ty}" r="22" fill="${INK}" opacity=".55"/>`; }
  return W.phone(x, y, w, h, inner, { demo: false });
}
const OTHERS = [['Spark & Co', 'Open now · 2 mi'], ['City Power', 'Open now · 3 mi'], ['Volt Electric', 'Call-outs · 4 mi'], ['NW Wiring', 'Open 24 hours'], ['Bright Sparks', 'Open now · 5 mi'], ['Fuse Pros', 'Open now · 6 mi']];
const rot = i => [0, 1, 2, 3].map(j => OTHERS[(i + j) % OTHERS.length]);
function topBg(t, dim = 0) {
  let s = `<rect width="1080" height="${SEAM_Y}" fill="${NAVY}"/>`;
  for (let i = 0; i < 18; i++) s += `<circle cx="${(i * 197) % 1080}" cy="${40 + (i * 131) % 820}" r="${2 + i % 3}" fill="#fff" opacity=".25"/>`;
  s += W.windowNight(60, 120, 220, 190, t, { sky: NAVY2, frame: '#3a4678' });
  // lamp glow
  s += `<circle cx="320" cy="650" r="260" fill="${YEL}" opacity=".08"/>`;
  s += tagL(40, 30, 'THE CUSTOMER', YEL);
  return s + (dim ? `<rect width="1080" height="${SEAM_Y}" fill="#000" opacity="${f(dim)}"/>` : '');
}
function customer(t, who, mood, k = 1) {
  return W.pop(290, 600, k, `<circle cx="290" cy="600" r="190" fill="#33407a"/>` + Ch.head(290, 640, t, { ...who, mood, s: 1.45 }));
}

// ---------- bottom half: him, his van, his phone ----------
function van(x, y, o = {}) {
  let s = `<rect x="${x}" y="${y - 300}" width="380" height="250" rx="26" fill="#fff" stroke="${INK}" stroke-width="7"/>`;
  s += `<path d="M${x + 380} ${y - 230} H${x + 470} Q${x + 500} ${y - 230} ${x + 510} ${y - 190} L${x + 530} ${y - 110} V${y - 50} H${x + 380} Z" fill="#fff" stroke="${INK}" stroke-width="7"/>`;
  s += `<path d="M${x + 400} ${y - 210} H${x + 460} Q${x + 480} ${y - 210} ${x + 488} ${y - 180} L${x + 500} ${y - 140} H${x + 400} Z" fill="#cfe9f5" stroke="${INK}" stroke-width="5"/>`;
  s += `<path d="M${x + 175} ${y - 250} L${x + 135} ${y - 165} H${x + 175} L${x + 150} ${y - 85} L${x + 235} ${y - 190} H${x + 192} L${x + 215} ${y - 250} Z" fill="${YEL2}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  s += W.T('ELECTRICAL', x + 190, y - 262, 30, INK, { ls: 2 });
  for (const wx of [x + 90, x + 430]) s += `<circle cx="${wx}" cy="${y - 40}" r="46" fill="${INK}"/><circle cx="${wx}" cy="${y - 40}" r="18" fill="#9aa3ad"/>`;
  return s;
}
function botBg(t, dim = 0) {
  let s = `<rect x="0" y="${BOT}" width="1080" height="${1920 - BOT}" fill="${YEL}"/>`;
  for (let x = -40; x < 1080; x += 160) s += `<path d="M${x} ${BOT} L${x + 80} ${BOT} L${x - 120} ${GROUND} L${x - 200} ${GROUND} Z" fill="${YEL2}" opacity=".35"/>`;
  s += `<rect x="0" y="${GROUND}" width="1080" height="${1920 - GROUND}" fill="#8f9aa6"/><rect x="0" y="${GROUND}" width="1080" height="10" fill="rgba(0,0,0,.12)"/>`;
  s += tagL(40, BOT + 26, 'HIM', INK);
  return s + (dim ? `<rect x="0" y="${BOT}" width="1080" height="${1920 - BOT}" fill="#000" opacity="${f(dim)}"/>` : '');
}
function hisPhone(t, state, k = 1) {
  const x = 610, y = BOT + 40, w = 400, h = 240;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="30" fill="${INK}"/>`;
  if (state.ring) {
    const sh = Math.sin(t * 50) * 4;
    s = `<g transform="translate(${f(sh)} 0)">${s}<rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="20" fill="${C.green}"/>` + W.T('Incoming call…', x + w / 2, y + 100, 40, '#fff', { ls: -.5 }) + W.T('New customer', x + w / 2, y + 160, 32, '#e6fff0', { w: 700, ls: 0 }) + '</g>';
    for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; s += `<path d="M${f(x + w + 20 + p * 60)} ${y + 60} q${f(30 + p * 30)} 60 0 120" stroke="${INK}" stroke-width="6" fill="none" opacity="${f(1 - p)}"/>`; }
  } else {
    s += `<rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="20" fill="#2d3340"/>` + W.T('Calls today', x + w / 2, y + 90, 34, '#c9d1e3', { w: 800, ls: 0 }) + W.T(String(state.calls ?? 0), x + w / 2, y + 190, 96, state.calls ? C.green : '#ff6b5b', { ls: 0 });
  }
  return W.pop(x + w / 2, y + h / 2, k, s);
}
function him(t, pose, mood) { return Ch.person(330, GROUND, t, { ...sparky, pose, mood, s: .95 }); }

// ---------- 0–3.3 HOOK: four people needed an electrician today; each calls someone else ----------
function hook(t) {
  const i = Math.min(3, Math.floor(t / .8)), lt = t - i * .8;
  let s = topBg(t);
  s += customer(t, people[i], lt > .5 ? 'happy' : 'smile', eb(seg(lt, 0, .18)));
  const callAt = .45, tapK = seg(lt, callAt, callAt + .3);
  s += topPhone(t, rot(i).map((r, j) => [r[0], r[1], j === 0 && lt > callAt ? { callCol: C.green } : {}]), { tap: [934, 90 + 190 + 52, tapK] });
  // tally of people who called someone else
  const n = Math.min(4, Math.floor((t - callAt) / .8) + 1);
  if (t > callAt) s += `<rect x="40" y="820" width="440" height="64" rx="32" fill="${INK}"/>` + W.T(`Called someone else: ${n}`, 260, 864, 32, YEL, { ls: 0 });
  s += botBg(t) + van(480, GROUND) + him(t, 'phoneIdle', t > .8 ? 'sad' : 'tired') + hisPhone(t, { calls: 0 });
  return s;
}

// ---------- 3.3–6.1 FEELING: his phone stays silent; he keeps checking it ----------
function story(t) {
  const lt = t - STORY;
  let s = topBg(t, .45);
  s += customer(t, people[3], 'smile') + topPhone(t, rot(3).map(r => [r[0], r[1]]));
  s += botBg(t) + van(480, GROUND);
  s += him(t, lt < 1.4 ? 'phoneIdle' : 'facepalm', lt < 1.4 ? 'tired' : 'sad');
  s += hisPhone(t, { calls: 0 });
  if (lt > 1.6) s += Ch.bubble(660, BOT + 330, 'Quiet again…', seg(lt, 1.6, 1.8), { tail: -60, size: 38 });
  return s;
}

// ---------- 6.1–8.1 TURN: shown happening: she searches and scrolls; he's not on the list at all ----------
function turn(t) {
  const lt = t - TURN;
  let s = topBg(t);
  s += customer(t, people[0], lt > 1 ? 'grumpy' : 'smile');
  const scroll = -496 * eo(seg(lt, .2, 1.4));
  const rows = OTHERS.concat([['Watts Electric', 'Open now · 7 mi'], ['Live Wire', 'Open now · 8 mi']]).map(r => [r[0], r[1]]);
  s += topPhone(t, rows, { scroll });
  // "where is he?" ghost slot that never fills
  if (lt > 1.3) s += W.pop(290, 852, eb(seg(lt, 1.3, 1.55)), `<rect x="60" y="816" width="460" height="72" rx="36" fill="#ff6b5b"/>` + W.T('He’s not on the list', 290, 864, 36, '#fff', { ls: 0 }));
  s += botBg(t) + van(480, GROUND) + him(t, 'shrug', 'sad') + hisPhone(t, { calls: 0 });
  return s;
}

// ---------- 8.1–10.1 COST: four jobs leave his side and go up to someone else ----------
const JOBS = ['Fuse box', 'New sockets', 'Rewiring', 'EV charger'];
function cons(t) {
  const lt = t - CONS;
  let s = topBg(t);
  s += `<rect x="540" y="110" width="480" height="720" rx="30" fill="#fff" stroke="${INK}" stroke-width="7"/>` + W.T('Spark & Co', 780, 190, 46, INK, { ls: -.5 }) + W.T('JOBS THIS WEEK', 780, 240, 28, '#77716c', { mono: 1, w: 700, ls: 2 });
  for (let i = 0; i < 4; i++) s += `<rect x="600" y="${300 + i * 125}" width="360" height="96" rx="20" fill="#f4f2ef" stroke="#e3dfdb" stroke-width="3"/>`;
  s += customer(t, people[2], 'happy');
  s += botBg(t) + van(480, GROUND) + him(t, 'facepalm', 'sad');
  JOBS.forEach((j, i) => {
    const a = .3 + i * .3; if (lt < a) return;
    const p = eo(seg(lt, a, a + .7)), x0 = 200 + i * 220, y0 = 1560, x1 = 780, y1 = 348 + i * 125;
    const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - 160 * Math.sin(Math.PI * p);
    s += `<g transform="rotate(${f((i % 2 ? 8 : -8) * (1 - p))} ${f(x)} ${f(y)})"><rect x="${f(x - 170)}" y="${f(y - 44)}" width="340" height="88" rx="20" fill="${p >= 1 ? '#e6f7ec' : '#fff'}" stroke="${p >= 1 ? C.green : INK}" stroke-width="5"/>` + W.T(j, x, y + 13, 36, INK, { ls: -.5 }) + '</g>';
  });
  return s;
}

// ---------- 10.1–13.85 FIX: now he shows up first, she taps Call, his phone rings ----------
function payoff(t) {
  const lt = t - PAY;
  let s = topBg(t);
  s += customer(t, people[1], lt > 1.3 ? 'happy' : 'smile');
  const rows = [['Your Electrical', 'Top result · 1 mi', { hi: true, callCol: lt > 1 ? C.green : null }]].concat(OTHERS.slice(0, 3).map(r => [r[0], r[1]]));
  s += topPhone(t, rows, { tap: [934, 90 + 190 + 52, seg(lt, 1, 1.3)] });
  if (lt > .3) s += W.pop(270, 858, eb(seg(lt, .3, .55)), `<rect x="60" y="826" width="420" height="64" rx="32" fill="${YEL}"/>` + W.T('He’s the first she sees', 270, 870, 34, INK, { ls: 0 }));
  s += botBg(t) + van(480, GROUND);
  const ring = lt > 1.3;
  s += him(t, ring && lt > 2 ? 'thumbs' : 'phoneIdle', ring ? 'happy' : 'smile');
  s += hisPhone(t, ring ? { ring: true } : { calls: 0 });
  return s;
}

// ---------- END CARD: split, navy top with the brand, yellow bottom with the CTA (a look no other reel uses) ----------
function endSplit(t) {
  const lt = t - END; if (lt < 0) return '';
  const k1 = eo(seg(lt, 0, .3)), k2 = eo(seg(lt, .08, .38));
  let s = `<rect x="0" y="${f(-960 + 960 * k1)}" width="1080" height="960" fill="${NAVY}"/><rect x="0" y="${f(1920 - 960 * k2)}" width="1080" height="960" fill="${YEL}"/>`;
  const kb = eb(seg(lt, .2, .55)), sp = (1 - eo(seg(lt, .25, .6))) * 120;
  s += `<g opacity="${f(clamp((lt - .2) / .15))}"><text x="${f(150 + sp)}" y="760" font-family="Archivo" font-weight="900" font-size="170" fill="${YEL}" text-anchor="middle">[</text><text x="${f(930 - sp)}" y="760" font-family="Archivo" font-weight="900" font-size="170" fill="${YEL}" text-anchor="middle">]</text>`;
  s += `<text x="540" y="750" font-family="Archivo" font-weight="900" font-size="${f(128 * kb)}" fill="#fff" text-anchor="middle" letter-spacing="-4">BRACKET</text></g>`;
  const kc = eb(seg(lt, .45, .8)) * (1 + .03 * Math.sin(lt * 7));
  s += W.pop(540, 1130, kc, `<rect x="250" y="1060" width="580" height="140" rx="70" fill="${INK}"/>` + W.T('Comment PAGE', 540, 1153, 66, YEL, { ls: -1 }));
  s += W.T('Free check · no sales call', 540, 1290, 46, INK, { w: 800, ls: -.5, op: clamp((lt - .85) / .3) });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < CONS ? turn(t) : t < PAY ? cons(t) : payoff(t);
    s += seam(t);
    // quick flash on each beat change instead of a diagonal wipe
    for (const a of [STORY, TURN, CONS, PAY]) { const d = t - a; if (d >= 0 && d < .12) s += `<rect width="1080" height="1920" fill="#fff" opacity="${f(.5 * (1 - d / .12))}"/>`; }
    s += endSplit(t);
    return s;
  },
};
