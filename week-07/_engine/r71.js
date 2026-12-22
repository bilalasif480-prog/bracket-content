// WEEK-07 #1 · Tue 22 Dec · Window cleaner (works for any trade) · jobs done, not paid (sheet rows 72, 61; AI-agent admin rows 21, 78) · Comment PAY
// Owner feels: gutted and awkward. He did the work, in the cold, and now has to chase people he likes. Christmas bills coming.
// Customer feels: means to pay, has no cash on the doorstep, forgets by the weekend.
// Story on paper: HOOK he cleans window after window; his round sheet fills with "later" and the unpaid count climbs to 5
//  → STORY every door: "I'll pay you later" → TURN no cash on them, a reminder note slips behind the fridge as the weeks flip
//  → COST night, five unpaid slips, he can't bring himself to send the chasing text → FIX after each job a pay link goes out
//  by itself, "Paid ✓" lands, his round goes 3 → 8 paid. Built fresh 18 Dec 2026 (week-07 PM run) to the motion/sound brief.
const { C, clamp, seg, eo, eb, f } = require('./lib');
const Ch = require('./chars');
const S = require('./scene');
const W = require('./w4');
const V = require('./w5');
const Z = require('./w6');
const D = require('./dmotion');
const { SKIN, HAIR, INK } = Ch;
Ch.cfg.scale = 1.25;
const DUR = 17.4, END = 14.0;
const STORY = 3.3, TURN = 6.1, COST = 8.2, FIX = 10.15;
const PAPER = C.paper, PEACH = C.peach, RED = C.red, PALE = '#ffe2d6', MUTE = '#9a948f', GREY = '#5f5a56', GREEN = C.green, BRICK = '#f2a07f';
const owner = { hair: 'short', hairCol: HAIR.brown, skin: SKIN[1], top: RED, bottom: INK, longSleeves: true, blinkPh: .3 };
const PPL = [
  { female: true, hair: 'bun', hairCol: HAIR.grey, skin: SKIN[0], top: PEACH, bottom: INK },
  { hair: 'buzz', hairCol: HAIR.black, skin: SKIN[4], top: GREY, bottom: INK },
  { female: true, hair: 'long', hairCol: HAIR.dark, skin: SKIN[2], top: PALE, bottom: INK },
  { hair: 'short', hairCol: HAIR.ginger, skin: SKIN[0], top: INK, bottom: GREY },
];
const rise = (k, inner, d = 120) => k <= 0 ? '' : `<g transform="translate(0 ${f(d * (1 - eo(k)))})" opacity="${f(clamp(k * 2.5))}">${inner}</g>`;
const bubble = (x, y, w, txt, k, o = {}) => k <= 0 ? '' : `<g transform="translate(${f(x)} ${f(y + 40 * (1 - eo(k)))})" opacity="${f(clamp(k * 3))}"><rect x="${-w / 2}" y="-58" width="${w}" height="84" rx="26" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M${o.tail ?? -20} 24 l-14 34 l38 -34z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="${(o.tail ?? -20) - 18}" y="18" width="46" height="10" fill="#fff"/>` + W.T(txt, 0, 0, o.size || 38, o.col || INK, { ls: -.5 }) + `</g>`;

// ---------- 0–3.3 HOOK: window after window; his round sheet fills with "later"; UNPAID climbs to 5 ----------
const JOBS = [0.15, 0.48, 0.81, 1.14, 1.47, 1.8, 2.13, 2.46]; // a job finishes (window sparkles, row lands on his sheet)
const PAID = [0, 1, 0, 0, 1, 0, 1, 0];
const DOOR = [2, 4, 6, 8, 10, 12, 14, 16];
const LATER = JOBS.filter((_, i) => !PAID[i]);
function house(t, n, last) {
  let s = `<rect width="1080" height="1920" fill="${PAPER}"/>`;
  s += `<rect x="20" y="540" width="560" height="980" fill="${BRICK}" stroke="${INK}" stroke-width="7"/>`;
  for (let r = 0; r < 24; r++) for (let c = 0; c < 6; c++) s += `<rect x="${24 + c * 94 + (r % 2) * 47}" y="${546 + r * 40}" width="90" height="36" fill="none" stroke="#e98c66" stroke-width="3"/>`;
  s += `<rect x="20" y="540" width="560" height="980" fill="none" stroke="${INK}" stroke-width="7"/>`;
  // big sash window: dirty → clean with each job
  const k = n ? clamp((t - JOBS[n - 1]) / .25) : 0;
  s += `<rect x="70" y="610" width="330" height="400" rx="6" fill="#fff" stroke="${INK}" stroke-width="10"/>`;
  s += `<rect x="86" y="626" width="298" height="368" fill="#d8eef6"/><path d="M86 810 H384 M235 626 V994" stroke="${INK}" stroke-width="8"/>`;
  s += `<rect x="86" y="626" width="298" height="368" fill="${MUTE}" opacity="${f(.45 * (1 - k))}"/>`;
  if (n && k < 1) for (let i = 0; i < 3; i++) { const a = i * 2.1 + n; s += `<path d="M${f(150 + Math.cos(a) * 90)} ${f(760 + Math.sin(a) * 120)} l0 -30 m-15 15 h30" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${f(1 - k)}"/>`; }
  // front door with its number changing each job
  s += `<rect x="130" y="1110" width="190" height="410" fill="${INK}"/><rect x="150" y="1140" width="150" height="150" fill="#3a3735"/><circle cx="290" cy="1330" r="10" fill="${PEACH}"/>`;
  const no = n ? DOOR[n - 1] : 2;
  s += `<rect x="176" y="1170" width="98" height="78" rx="10" fill="${PEACH}"/>` + W.T(String(no), 225, 1230, 56, INK);
  // "Later!" from the door each time
  LATER.forEach(L => { if (t > L && t < L + .55) s += bubble(330, 1080, 210, 'Later!', seg(t, L, L + .2), { size: 46, col: RED, tail: -60 }); });
  s += `<rect y="1520" width="1080" height="400" fill="#d9d4cf"/><rect y="1520" width="1080" height="14" fill="${MUTE}"/>`;
  // ladder + bucket
  s += `<path d="M450 1530 L392 560 M540 1530 L482 560" stroke="${GREY}" stroke-width="16" stroke-linecap="round"/>`;
  for (let i = 0; i < 9; i++) { const y = 1460 - i * 110, dx = (1530 - y) * .06; s += `<path d="M${f(450 - dx)} ${y} H${f(540 - dx)}" stroke="${GREY}" stroke-width="12"/>`; }
  s += `<path d="M590 1460 h90 l-10 70 h-70z" fill="${RED}" stroke="${INK}" stroke-width="5"/><path d="M596 1462 q39 -60 78 0" stroke="${INK}" stroke-width="5" fill="none"/>`;
  // the cleaner up the ladder, wiping; head turns to the sheet when a "later" lands
  const wipe = Math.sin(t * 9) * 46;
  const look = last != null && !PAID[n - 1] ? D.settle(t, last, -12, 2, 4) : 0;
  s += Ch.person(520, 1240, t, { ...owner, pose: 'reach', dir: -1, mood: 'sad', s: .95, headTilt: look });
  s += `<g transform="translate(${f(300 + wipe)} ${f(780 + wipe * .4)}) rotate(${f(-12 + wipe * .1)})"><rect x="-8" y="-4" width="16" height="90" rx="6" fill="${INK}"/><rect x="-60" y="-22" width="120" height="24" rx="8" fill="${RED}" stroke="${INK}" stroke-width="4"/></g>`;
  return s;
}
function roundSheet(t, n, nUnpaid, lastUnpaid, o = {}) {
  const x = o.x ?? 600, y = o.y ?? 560, w = 450;
  let s = `<g transform="rotate(2 ${x + w / 2} ${y + 450})">`;
  s += `<rect x="${x + 10}" y="${y + 14}" width="${w}" height="900" rx="24" fill="#000" opacity=".14"/><rect x="${x}" y="${y}" width="${w}" height="900" rx="24" fill="#fff" stroke="${INK}" stroke-width="7"/>`;
  s += `<rect x="${x + 150}" y="${y - 26}" width="150" height="54" rx="14" fill="${GREY}" stroke="${INK}" stroke-width="5"/>`;
  s += W.T('MY ROUND', x + 30, y + 84, 34, GREY, { a: 'start', mono: 1, w: 700, ls: 2 });
  for (let i = 0; i < n; i++) {
    const k = seg(t, JOBS[i], JOBS[i] + .2), ry = y + 112 + i * 76;
    s += `<g opacity="${f(clamp(k * 3))}" transform="translate(${f(30 * (1 - eo(k)))} 0)">`;
    s += W.T('No. ' + DOOR[i], x + 30, ry + 52, 38, INK, { a: 'start', ls: -.5 });
    if (PAID[i]) s += W.T('Paid ✓', x + w - 30, ry + 52, 38, GREEN, { a: 'end', ls: -.5 });
    else s += W.T('later', x + w - 30, ry + 52, 38, RED, { a: 'end', ls: -.5, it: 1, w: 800 });
    s += `<path d="M${x + 24} ${ry + 72} H${x + w - 24}" stroke="#e4e1df" stroke-width="3"/></g>`;
  }
  // big unpaid count at the foot of his sheet (what he loses)
  const bump = lastUnpaid == null ? 1 : 1 + .22 * Math.sin(Math.PI * clamp((t - lastUnpaid) / .25));
  s += `<rect x="${x + 24}" y="${y + 740}" width="${w - 48}" height="136" rx="22" fill="${RED}"/>` + W.T('UNPAID', x + 52, y + 830, 52, '#fff', { a: 'start', ls: 0 });
  s += `<g transform="translate(${x + w - 90} ${y + 808}) scale(${f(bump)})">` + W.T(String(nUnpaid), 0, 34, 104, '#fff', { ls: -2 }) + `</g>`;
  return s + `</g>`;
}
function hook(t) {
  const [n, last] = Z.count(t, JOBS);
  const [nu, lu] = Z.count(t, LATER);
  let scene = house(t, n, last) + D.light(400, 900, 520, .16);
  let s = D.cam(scene, t, 0, STORY, 1.0, 1.05, 330, 950);
  s += roundSheet(t, n, nu, lu);
  s += S.head(t, -2, 'Eight jobs this week. | Paid for *three.*', { col: INK, acc: RED, size: 80, y: 170 });
  return s;
}

// ---------- 3.3–6.1 STORY: a terrace of doors; every one: "I'll pay you later" ----------
const LINES = ["I'll pay you later!", 'Can I owe you?', 'Next week, OK?', "I'll transfer it!"];
const DOORC = [RED, INK, PEACH, GREY];
function story(t) {
  let sc = `<rect width="1080" height="1920" fill="${PALE}"/>`;
  sc += `<rect x="0" y="760" width="1080" height="760" fill="${BRICK}"/>`;
  for (let r = 0; r < 19; r++) for (let c = 0; c < 12; c++) sc += `<rect x="${c * 94 + (r % 2) * 47 - 40}" y="${764 + r * 40}" width="90" height="36" fill="none" stroke="#e98c66" stroke-width="3"/>`;
  sc += `<rect y="740" width="1080" height="26" fill="${INK}"/>`;
  for (let i = 0; i < 4; i++) {
    const x = 40 + i * 262, a = D.stagger(STORY + .15, i, .55), k = seg(t, a, a + .35);
    sc += `<rect x="${x - 10}" y="990" width="220" height="530" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>`;
    sc += `<rect x="${x}" y="1000" width="200" height="520" fill="#3a3735"/>`;
    // someone in the doorway once it opens
    if (k > 0) sc += Ch.head(x + 100, 1180, t + i, { ...PPL[i], mood: 'smile', s: .8 }) + `<rect x="${x + 50}" y="1250" width="100" height="270" rx="30" fill="${PPL[i].top}"/>`;
    // door swings open (hinged on the left), settles
    const open = eo(k) * .82 + (k >= 1 ? D.settle(t, a + .35, .05, 2.6, 5) : 0);
    sc += `<g transform="translate(${x} 0) scale(${f(1 - open)} 1)"><rect x="0" y="1000" width="200" height="520" fill="${DOORC[i]}" stroke="${INK}" stroke-width="5"/><rect x="30" y="1040" width="140" height="150" rx="6" fill="none" stroke="${INK}" stroke-width="4" opacity=".5"/><circle cx="170" cy="1290" r="10" fill="${PEACH}"/></g>`;
    sc += `<rect x="${x + 60}" y="940" width="80" height="44" rx="8" fill="#fff" stroke="${INK}" stroke-width="4"/>` + W.T(String(DOOR[i * 2 + 1]), x + 100, 975, 32, INK);
  }
  sc += `<rect y="1520" width="1080" height="400" fill="#d9d4cf"/>`;
  sc += D.light(540, 1200, 620, .2);
  let s = D.cam(sc, t, STORY, TURN, 1.06, 1.0, 540, 1200);
  // their words float up from each door (on top so nothing clips)
  for (let i = 0; i < 4; i++) {
    const a = D.stagger(STORY + .35, i, .55);
    s += bubble(i % 2 ? 680 : 400, 540 + i * 104, 520, LINES[i], seg(t, a, a + .3), { size: 46, tail: i % 2 ? -60 : 40 });
  }
  // him in the foreground, worried, round sheet in hand
  s += rise(seg(t, STORY + .05, STORY + .45), Ch.person(880, 1700, t, { ...owner, pose: 'phoneIdle', dir: -1, mood: 'sad', s: 1.15, acc: { phone: '#fff' } }), 200);
  s += S.head(t, STORY + .05, 'Every door: | *“I’ll* *pay* *you* *later.”*', { col: INK, acc: RED, size: 88, y: 170 });
  return s;
}

// ---------- 6.1–8.2 TURN: no cash on them; the note slips behind the fridge as the weeks go by ----------
function turn(t) {
  let sc = `<rect width="1080" height="1920" fill="${RED}"/>`;
  sc += `<circle cx="300" cy="1150" r="420" fill="#ff5a3c" opacity=".5"/>`;
  // left: customer turns out empty pockets
  const pk = seg(t, TURN + .15, TURN + .5);
  sc += Ch.person(300, 1560, t, { ...PPL[2], pose: 'shrug', mood: 'shock', s: 1.15 });
  for (const px of [222, 378]) sc += `<path d="M${px - 26} 1300 h52 l-8 ${f(60 * eo(pk))} h-36z" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
  if (t > TURN + .45) sc += bubble(300, 820, 400, 'No cash on me!', seg(t, TURN + .45, TURN + .7), { size: 44, tail: -10 });
  // right: the fridge, a calendar flipping weeks, the "pay the window man" note sliding down
  sc += `<rect x="600" y="760" width="420" height="800" rx="30" fill="${PAPER}" stroke="${INK}" stroke-width="8"/><path d="M600 1020 H1020" stroke="${INK}" stroke-width="6"/><rect x="630" y="900" width="18" height="90" rx="8" fill="${GREY}"/><rect x="630" y="1060" width="18" height="120" rx="8" fill="${GREY}"/>`;
  const WK = [TURN + .7, TURN + 1.05, TURN + 1.4];
  const [w] = Z.count(t, WK);
  sc += `<rect x="700" y="1080" width="260" height="300" rx="10" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="700" y="1080" width="260" height="70" rx="10" fill="${INK}"/>` + W.T('DECEMBER', 830, 1128, 32, '#fff', { ls: 2 });
  sc += W.T('Week ' + (w + 1), 830, 1290, 64, INK, { ls: -1 });
  WK.forEach(a => { const k = seg(t, a, a + .3); if (k > 0 && k < 1) sc += `<g transform="translate(830 1150) rotate(${f(-80 * eo(k))}) translate(-830 -1150)" opacity="${f(1 - k)}"><rect x="700" y="1150" width="260" height="230" fill="#fff" stroke="${INK}" stroke-width="5"/></g>`; });
  // the sticky note slides down behind the fridge
  const nk = D.wind(t, TURN + .9, TURN + 1.9, .1, .3);
  sc += `<g transform="translate(0 ${f(nk * 520)}) rotate(${f(-6 + nk * 14)} 810 860)" opacity="${f(1 - seg(t, TURN + 1.7, TURN + 1.95))}"><rect x="700" y="800" width="230" height="150" fill="${PEACH}" stroke="${INK}" stroke-width="4"/>` + W.T('Pay window', 815, 862, 34, INK, { ls: -1 }) + W.T('cleaner!', 815, 908, 34, INK, { ls: -1 }) + `</g>`;
  sc += D.light(300, 1200, 560, .18);
  let s = D.cam(sc, t, TURN, COST, 1.0, 1.05, 540, 1150);
  s += S.head(t, TURN + .05, 'No cash on them. | So they *forget.*', { col: '#fff', acc: INK, size: 92, y: 190 });
  return s;
}

// ---------- 8.2–10.15 COST: night, five unpaid slips, he can't send the chasing text ----------
function cost(t) {
  let sc = `<rect width="1080" height="1920" fill="${INK}"/>`;
  sc += `<rect x="640" y="560" width="360" height="300" rx="10" fill="#2c2a40" stroke="#3a3735" stroke-width="10"/><circle cx="900" cy="650" r="44" fill="${PALE}"/><circle cx="880" cy="636" r="44" fill="#2c2a40"/>`;
  // five unpaid slips pinned on the board, one by one
  for (let i = 0; i < 5; i++) {
    const a = D.stagger(COST + .1, i, .12), dr = D.drop(t, a, .3, 120); if (!dr) continue;
    const x = 80 + (i % 3) * 170, y = 560 + Math.floor(i / 3) * 190;
    sc += `<g transform="translate(0 ${f(dr.y)}) rotate(${[-6, 4, -3, 5, -4][i]} ${x + 70} ${y + 70})" opacity="${f(dr.op)}"><rect x="${x}" y="${y}" width="150" height="160" fill="#fff" stroke="${RED}" stroke-width="6"/>` + W.T('No. ' + DOOR[[0, 2, 3, 5, 7][i]], x + 75, y + 64, 34, INK) + W.T('UNPAID', x + 75, y + 120, 28, RED, { ls: 1 }) + `<circle cx="${x + 75}" cy="${y + 10}" r="10" fill="${PEACH}"/></g>`;
  }
  // a tiny bit of tinsel: it's Christmas week
  let ts = ''; for (let i = 0; i < 14; i++) ts += `<circle cx="${40 + i * 75}" cy="${520 + Math.sin(i) * 14}" r="12" fill="${i % 2 ? RED : PEACH}"/>`;
  sc += ts;
  // him at the kitchen table, head in hand, phone in the other
  sc += `<rect x="20" y="1400" width="1040" height="40" rx="12" fill="${GREY}"/>`;
  sc += Ch.person(420, 1720, t, { ...owner, pose: 'facepalm', mood: 'sad', s: 1.45 });
  sc += `<rect x="20" y="1430" width="1040" height="490" fill="${INK}"/>`;
  const typed = 'Sorry to bother you…', nch = Math.floor(clamp((t - COST - .8) / .7) * typed.length) - Math.floor(clamp((t - COST - 1.55) / .3) * typed.length);
  sc += `<rect x="620" y="1060" width="420" height="260" rx="30" fill="#fff" stroke="${PEACH}" stroke-width="6"/>` + W.T('To: No. 2', 650, 1124, 30, GREY, { a: 'start', mono: 1, w: 700, ls: 0 });
  sc += W.T(typed.slice(0, Math.max(0, nch)) + (Math.sin(t * 12) > 0 ? '|' : ''), 650, 1220, 36, INK, { a: 'start', w: 800, ls: 0 });
  sc += D.light(480, 1200, 560, .3);
  let s = D.cam(sc, t, COST, FIX, 1.0, 1.06, 480, 1250);
  s += S.head(t, COST + .05, 'Five jobs. *Unpaid.* | At Christmas.', { col: '#fff', acc: PEACH, size: 92, y: 200 });
  return s;
}

// ---------- 10.15–14 FIX: job done → pay link goes out by itself → "Paid ✓" lands, round goes 3 → 8 paid ----------
const PAYS = [11.3, 11.75, 12.15, 12.55, 12.95];
function fix(t) {
  let sc = `<rect width="1080" height="1920" fill="${PEACH}"/><circle cx="540" cy="1040" r="540" fill="${PALE}" opacity=".5"/>`;
  let inner = `<rect x="212" y="500" width="616" height="96" fill="${INK}"/>` + W.T('No. 2 · windows done ✓', 236, 562, 32, '#fff', { a: 'start' });
  inner += W.T('Sent by itself', 236, 652, 26, GREY, { a: 'start', mono: 1, w: 700, ls: 0 });
  const r1 = Z.chatRow(236, 676, 560, 'Windows done!|Pay in one tap:', 'out', { size: 36, col: GREEN });
  inner += rise(seg(t, FIX + .3, FIX + .65), r1.svg, 70);
  const bk = seg(t, FIX + .55, FIX + .9);
  inner += rise(bk, `<rect x="436" y="${676 + r1.h + 14}" width="360" height="86" rx="43" fill="${INK}"/>` + W.T('Pay now', 616, 676 + r1.h + 72, 40, '#fff'), 50);
  // paid lands
  if (t > 11.05) inner += rise(seg(t, 11.05, 11.3), `<rect x="236" y="${676 + r1.h + 130}" width="560" height="100" rx="24" fill="${GREEN}"/>` + W.T('Paid ✓', 516, 676 + r1.h + 196, 50, '#fff'), 60);
  const ROWS = [6, 8, 12, 16];
  ROWS.forEach((no, i) => { const k = seg(t, PAYS[i + 1] - .2, PAYS[i + 1]); if (k <= 0) return; const cx = 236 + (i % 2) * 290, cy = 1050 + Math.floor(i / 2) * 70;
    inner += `<g opacity="${f(clamp(k * 3))}" transform="translate(0 ${f(20 * (1 - eo(k)))})"><rect x="${cx}" y="${cy}" width="270" height="58" rx="18" fill="#e3f5ec"/>` + W.T('No. ' + no + ' · Paid ✓', cx + 135, cy + 40, 30, GREEN, { ls: -.5 }) + `</g>`; });
  // paid this week 3 → 8
  const [n, last] = Z.count(t, PAYS);
  const bump = last == null ? 1 : 1 + .2 * Math.sin(Math.PI * clamp((t - last) / .25));
  inner += `<rect x="236" y="1200" width="560" height="190" rx="24" fill="${PAPER}"/>` + W.T('Paid this week', 516, 1260, 34, GREY, { ls: 0 });
  inner += `<g transform="translate(516 1356) scale(${f(bump)})">` + W.T(`${3 + n} of 8`, 0, 0, 78, GREEN, { ls: -2 }) + `</g>`;
  const py = 300 * (1 - eo(seg(t, FIX + .02, FIX + .5)));
  sc += `<g transform="translate(0 ${f(py)})">` + W.phone(190, 420, 700, 1020, inner, { demo: false }) + `</g>`;
  // the customer's thumb taps Pay now
  if (t > FIX + .85 && t < 11.15) { const k = D.wind(t, FIX + .85, FIX + 1.1, .12, .3); sc += `<g transform="translate(${f(900 - 230 * k)} ${f(1560 - 330 * k)}) rotate(-24)"><path d="M-46 0 Q-50 -125 0 -145 Q50 -125 46 0 L52 230 H-52 Z" fill="${SKIN[2]}" stroke="${INK}" stroke-width="6"/></g>`; }
  // only now he smiles, back up his ladder
  if (t > 12.6) sc += rise(seg(t, 12.6, 13.0), `<circle cx="900" cy="1600" r="110" fill="#fff" stroke="${INK}" stroke-width="6"/>` + Ch.head(900, 1610, t, { ...owner, mood: 'happy', s: .85 }), 120);
  let s = D.cam(sc, t, FIX, END, 1.0, 1.04, 540, 1000);
  s += S.head(t, FIX + .1, 'A pay link after every job. | *By* *itself.*', { col: INK, acc: '#fff', size: 72, y: 150 });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = t < STORY ? hook(t) : t < TURN ? story(t) : t < COST ? turn(t) : t < FIX ? cost(t) : fix(t);
    s += S.wipe(t, STORY, PALE, 0.4) + S.wipe(t, TURN, RED, 0.4) + S.wipe(t, COST, INK, 0.4) + S.wipe(t, FIX, PEACH, 0.45);
    s += V.endCard(t, END, 'dark', 'Comment PAY', 'Free check · no sales call', { reveal: 'circle' });
    return s;
  },
};
