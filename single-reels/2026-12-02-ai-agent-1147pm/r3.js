// r3: "11:47 pm" — a late-night DM to "Your salon" answered and booked in seconds by an AI agent.
// Real-looking phone chat (no cartoon), no price, free-check ending (Comment REPLY). Generic name, no fake client.
const DUR = 15.0, END = 13.85;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3);
const eb = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const f = n => (+n).toFixed(1);
const RED = '#ec3013', INK = '#201e1d', PEACH = '#ff8360', BG = '#101014', GREEN = '#1fa463';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (s, x, y, size, col, o = {}) => `<text x="${f(x)}" y="${f(y)}" font-family="Archivo" font-weight="${o.w || 900}" font-size="${size}" fill="${col}" text-anchor="${o.a || 'middle'}" letter-spacing="${o.ls ?? -1}"${o.op != null ? ` opacity="${f(o.op)}"` : ''}>${esc(s)}</text>`;

// headline: lines separated by |, words wrapped in * are accent coloured
function head(t, a, b, str, o = {}) {
  if (t < a || t >= b) return '';
  const k = eo(seg(t, a, a + 0.25)), out = 1 - eo(seg(t, b - 0.15, b));
  const lines = str.split('|').map(s => s.trim());
  const size = o.size || 76, y0 = o.y || 190;
  let s = `<g opacity="${f(Math.min(k, out))}" transform="translate(0 ${f((1 - k) * 30)})">`;
  lines.forEach((ln, i) => {
    const parts = ln.split(/(\*[^*]+\*)/).filter(Boolean).map(p => p.startsWith('*') ? `<tspan fill="${o.acc || PEACH}">${esc(p.slice(1, -1))}</tspan>` : esc(p));
    s += `<text x="540" y="${f(y0 + i * size * 1.08)}" font-family="Archivo" font-weight="900" font-size="${size}" fill="#fff" text-anchor="middle" letter-spacing="-2">${parts.join('')}</text>`;
  });
  return s + '</g>';
}

// chat bubble with wrapped lines
function bubble(t, at, x, y, lines, out, o = {}) {
  if (t < at) return '';
  const k = eb(seg(t, at, at + 0.3));
  const size = 38, lh = 50, padX = 30, padY = 24;
  const w = o.w || Math.max(...lines.map(l => l.length)) * size * 0.52 + padX * 2;
  const h = lines.length * lh + padY * 2 - 10;
  const bx = out ? x - w : x;
  const fill = out ? (o.fill || '#3d5afe') : '#2a2a31';
  let s = `<g transform="translate(${f(bx + (out ? w : 0))} ${f(y)}) scale(${f(k)}) translate(${f(-(out ? w : 0))} 0)" opacity="${f(clamp(k))}">`;
  s += `<rect x="0" y="0" width="${f(w)}" height="${f(h)}" rx="34" fill="${fill}"/>`;
  lines.forEach((ln, i) => { s += T(ln, padX, padY + 34 + i * lh, size, '#fff', { a: 'start', w: 800, ls: -0.5 }); });
  return s + '</g>';
}

function typing(t, a, b, x, y) {
  if (t < a || t >= b) return '';
  let s = `<rect x="${x - 130}" y="${y}" width="130" height="72" rx="34" fill="#3d5afe" opacity=".85"/>`;
  for (let i = 0; i < 3; i++) { const p = 0.5 + 0.5 * Math.sin((t - a) * 9 - i * 0.9); s += `<circle cx="${x - 95 + i * 30}" cy="${y + 36}" r="${f(8 + 3 * p)}" fill="#fff" opacity="${f(0.5 + 0.5 * p)}"/>`; }
  return s;
}

function phone(t) {
  const X = 110, Y = 430, W = 860, H = 1330;
  let s = `<rect x="${X - 14}" y="${Y - 14}" width="${W + 28}" height="${H + 28}" rx="80" fill="#000"/>`;
  s += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="66" fill="#16161b"/>`;
  // status bar
  const clock = t < 8.0 ? '11:47' : '11:48';
  s += T(clock, X + 70, Y + 62, 34, '#fff', { a: 'start', w: 800, ls: 0 });
  s += `<rect x="${X + W - 120}" y="${Y + 38}" width="52" height="26" rx="7" fill="none" stroke="#fff" stroke-width="3"/><rect x="${X + W - 116}" y="${Y + 42}" width="34" height="18" rx="4" fill="#fff"/>`;
  // header
  const agent = t >= 10.6;
  s += `<line x1="${X}" y1="${Y + 190}" x2="${X + W}" y2="${Y + 190}" stroke="#2c2c33" stroke-width="2"/>`;
  s += T('‹', X + 50, Y + 155, 70, '#fff', { w: 800 });
  s += `<circle cx="${X + 140}" cy="${Y + 135}" r="38" fill="${PEACH}"/>` + T('YS', X + 140, Y + 148, 32, '#fff', { ls: 0 });
  s += T('Your salon', X + 196, Y + 128, 40, '#fff', { a: 'start', w: 900, ls: -0.5 });
  const sub = agent ? 'AI agent · replies 24/7' : 'Active now';
  const subCol = agent ? '#7fd6a2' : '#9a9aa6';
  s += T(sub, X + 196, Y + 170, 28, subCol, { a: 'start', w: 800, ls: 0 });
  // date chip
  s += T('TODAY 11:47 PM', X + W / 2, Y + 250, 24, '#8c8c97', { w: 800, ls: 2 });
  // messages
  const L = X + 40, R = X + W - 40;
  s += bubble(t, 0.15, L, Y + 280, ['Hi! Can I book a cut and', 'blow-dry for tomorrow?'], false);
  s += typing(t, 3.5, 4.3, R, Y + 450);
  s += bubble(t, 4.3, R, Y + 450, ['Hi! Yes, we have 10:00 or', '14:30 tomorrow. Which', 'suits you best?'], true);
  if (t > 4.45) s += T('Replied in 3 seconds', R, Y + 690, 26, '#8c8c97', { a: 'end', w: 800, ls: 0, op: seg(t, 4.45, 4.75) });
  s += bubble(t, 6.7, L, Y + 730, ['10:00 please!'], false);
  s += typing(t, 7.2, 7.9, R, Y + 860);
  s += bubble(t, 7.9, R, Y + 860, ['Booked for 10:00 tomorrow.', 'Cut and blow-dry. See you', 'then!'], true);
  // booking card
  if (t > 8.5) {
    const k = eb(seg(t, 8.5, 8.85));
    s += `<g opacity="${f(clamp(k))}" transform="translate(${f(R - 470)} ${f(Y + 1090)}) scale(${f(k)})">`;
    s += `<rect x="0" y="0" width="470" height="150" rx="26" fill="#fff"/><rect x="0" y="0" width="16" height="150" rx="8" fill="${GREEN}"/>`;
    s += `<circle cx="70" cy="75" r="30" fill="${GREEN}"/><path d="M55 75 l11 12 l21 -24" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += T('BOOKED', 120, 62, 30, GREEN, { a: 'start', w: 900, ls: 1 }) + T('Tomorrow · 10:00', 120, 110, 34, INK, { a: 'start', w: 800, ls: -0.5 });
    s += '</g>';
    if (t > 8.9) s += T('11:48 PM', R - 480, Y + 1175, 26, '#8c8c97', { a: 'end', w: 800, ls: 0, op: seg(t, 8.9, 9.2) });
  }
  // "asleep" overlay during the turn
  if (t >= 6.2 && t < 8.2) {
    const o = Math.min(eo(seg(t, 6.2, 6.5)), 1 - seg(t, 7.9, 8.2));
    s += `<g opacity="${f(o)}"><rect x="${X + W / 2 - 250}" y="${Y + 1200}" width="500" height="84" rx="42" fill="#2a2a31"/>` + T('Owner: asleep since 10:30 pm', X + W / 2, Y + 1253, 30, '#c9c9d3', { w: 800, ls: 0 }) + '</g>';
  }
  return s;
}

function endCard(t) {
  const lt = t - END; if (lt < 0) return '';
  const r = 1300 * eo(seg(lt, 0, 0.3));
  let s = `<circle cx="540" cy="900" r="${f(r)}" fill="${INK}"/>`;
  const k = eb(seg(lt, 0.1, 0.5)), spread = (1 - eo(seg(lt, 0.15, 0.55))) * 140;
  s += `<g opacity="${f(clamp(lt / 0.15))}">`;
  s += `<text x="${f(150 + spread)}" y="860" font-family="Archivo" font-weight="900" font-size="170" fill="${PEACH}" text-anchor="middle">[</text>`;
  s += `<text x="${f(930 - spread)}" y="860" font-family="Archivo" font-weight="900" font-size="170" fill="${PEACH}" text-anchor="middle">]</text>`;
  s += `<text x="540" y="850" font-family="Archivo" font-weight="900" font-size="${f(128 * k)}" fill="#fff" text-anchor="middle" letter-spacing="-4">BRACKET</text></g>`;
  const kc = eb(seg(lt, 0.4, 0.75));
  s += `<g transform="translate(540 1080) scale(${f(kc)})"><rect x="-320" y="-65" width="640" height="130" rx="65" fill="${RED}"/>` + T('Comment REPLY', 0, 22, 60, '#fff') + '</g>';
  s += T('Free check of how fast you reply', 540, 1230, 44, '#fff', { w: 800, ls: -0.5, op: eo(seg(lt, 0.55, 0.85)) });
  return s;
}

module.exports = {
  dur: DUR,
  frame(t) {
    let s = `<rect width="1080" height="1920" fill="${BG}"/>`;
    s += phone(t);
    s += head(t, 0, 4.2, '*11:47 pm.* A customer | messages your salon.');
    s += head(t, 4.2, 6.2, 'Someone replies | in *3 seconds.*');
    s += head(t, 6.2, 8.2, 'But you were | *fast asleep.*');
    s += head(t, 8.2, 10.6, 'Booked by *11:48 pm.*');
    s += head(t, 10.6, END, 'It was an *AI agent.* | It answers while you sleep.', { size: 70 });
    s += endCard(t);
    return s;
  },
};
