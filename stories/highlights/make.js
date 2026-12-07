// Highlight story slides + covers for @bracketkw (1080x1920 PNG).
// Run from week-05/_engine (for node_modules): node ../../stories/highlights/make.js
const path = require('path');
const { chromium } = require('playwright');
const FS = path.resolve(__dirname, '../../week-05/_engine/node_modules/@fontsource');
const OUT = __dirname + '/out';

const css = `
@import url('file://${FS}/archivo/800.css');
@import url('file://${FS}/archivo/900.css');
@import url('file://${FS}/jetbrains-mono/500.css');
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;font-family:Archivo;color:#201e1d;background:#f3f2f2;overflow:hidden}
.s{position:absolute;inset:0;padding:230px 96px 260px;display:flex;flex-direction:column}
.top{font:500 30px 'JetBrains Mono';letter-spacing:2px;text-transform:uppercase;color:#201e1d;opacity:.75}
.top b{color:#ec3013}
h1{font-weight:900;font-size:104px;line-height:1.02;letter-spacing:-2px;margin-top:70px}
h1 em{font-style:normal;color:#ec3013}
p{font-weight:800;font-size:46px;line-height:1.3;margin-top:46px;opacity:.85}
ul{list-style:none;margin-top:60px}
li{font-weight:800;font-size:52px;line-height:1.2;padding:30px 0;border-bottom:3px solid #201e1d22;display:flex;gap:28px}
li i{font-style:normal;color:#ec3013;font:500 40px 'JetBrains Mono';padding-top:8px;min-width:70px}
li small{display:block;font-size:36px;opacity:.65;margin-top:8px;font-weight:800}
.step{font:500 40px 'JetBrains Mono';color:#ec3013;margin-top:80px}
.foot{position:absolute;left:96px;right:96px;bottom:250px;display:flex;justify-content:space-between;align-items:center;font:500 30px 'JetBrains Mono'}
.logo{font-weight:900;font-family:Archivo;font-size:44px;letter-spacing:1px}
.logo span{color:#ec3013}
.dark{background:#201e1d;color:#f3f2f2}
.dark .top{color:#f3f2f2}.dark .logo span{color:#ff8360}
.dark li{border-color:#f3f2f222}
.cta{margin-top:70px;background:#ec3013;color:#fff;border-radius:28px;padding:44px 50px;font-weight:900;font-size:56px;line-height:1.15}
.cta small{display:block;font:800 36px Archivo;margin-top:14px;opacity:.9}
`;

const foot = `<div class="foot"><div class="logo"><span>[</span> BRACKET <span>]</span></div><div>bracketkw.com</div></div>`;
const slide = (label, inner, dark) =>
  `<div class="s ${dark ? 'dark' : ''}"><div class="top"><b>[</b> ${label} <b>]</b></div>${inner}${foot}</div>`;

const sets = {
  'free-check': [
    slide('Free check', `<h1>Customers searching for you… <em>and finding someone else?</em></h1><p>It's often one small thing. I'll find it for free.</p>`, true),
    slide('Free check', `<h1>What I <em>check for free</em></h1><ul>
      <li><i>01</i><div>Can people find you on Google Maps?</div></li>
      <li><i>02</i><div>Does your website work on a phone?</div></li>
      <li><i>03</i><div>Can customers book or order online?</div></li>
      <li><i>04</i><div>Do messages get a quick reply?</div></li>
      <li><i>05</i><div>Do your Google reviews get answers?</div></li></ul>`),
    slide('Free check', `<h1>How to <em>get it</em></h1><p>Send me a DM with your business name.</p>
      <div class="cta">You get a short report with screenshots.<small>Free. No sales call.</small></div>`),
  ],
  'services': [
    slide('Services', `<h1>Your problem. <em>My fix.</em></h1><ul>
      <li><i>→</i><div>Not showing on Google<small>SEO</small></div></li>
      <li><i>→</i><div>No website, or an old one<small>A new website</small></div></li>
      <li><i>→</i><div>Missed calls and messages<small>An AI agent</small></div></li>
      <li><i>→</i><div>Customers want an app<small>A mobile app</small></div></li>
      <li><i>→</i><div>Not in ChatGPT's answers<small>GEO</small></div></li></ul>`, true),
    slide('Websites', `<h1>A website that <em>gets you enquiries</em></h1><ul>
      <li><i>→</i><div>Works well on a phone</div></li>
      <li><i>→</i><div>Ready for Google</div></li>
      <li><i>→</i><div>I write the words for you<small>from one short call</small></div></li></ul>`),
    slide('AI agents', `<h1>Never miss a <em>customer message</em></h1><p>An AI agent answers customers on WhatsApp and your website, takes bookings, and passes anything tricky to you.</p>`),
    slide('Apps', `<h1>An app for your <em>customers or staff</em></h1><p>iPhone and Android. Bookings, orders, loyalty, or the jobs your team does every day.</p>`),
    slide('SEO + GEO', `<h1>Get found when <em>people search</em></h1><ul>
      <li><i>SEO</i><div>On Google and Google Maps</div></li>
      <li><i>GEO</i><div>In AI answers<small>like ChatGPT and Gemini</small></div></li></ul>`),
  ],
  'how-it-works': [
    slide('How it works', `<div class="step">STEP 1 / 4</div><h1>Free <em>check</em></h1><p>Tell me your business. I send you what's losing you customers.</p>`, true),
    slide('How it works', `<div class="step">STEP 2 / 4</div><h1>Free <em>preview</em></h1><p>I show you the fix, made for your business, so you can see it first.</p>`),
    slide('How it works', `<div class="step">STEP 3 / 4</div><h1><em>Build</em></h1><p>Price agreed in writing first. You see it as it's built and approve it.</p>`),
    slide('How it works', `<div class="step">STEP 4 / 4</div><h1><em>Launch</em></h1><p>Checked before it goes live. 30 days of free fixes. It's yours.</p>`),
  ],
  'work': [
    slide('Work', `<h1 style="font-size:86px">A booking system for an <em>AC company</em></h1><ul>
      <li><i>→</i><div>Customers book in 4 steps</div></li>
      <li><i>→</i><div>The owner sees every job on one screen</div></li>
      <li><i>→</i><div>Technicians get their own page</div></li>
      <li><i>→</i><div>Automatic WhatsApp and email updates</div></li>
      <li><i>→</i><div>A parts shop</div></li></ul><p style="font-size:34px">Client name kept private.</p>`, true),
    slide('Work', `<h1><em>bracketkw.com</em></h1><p>Designed, written and built by me. Works on any phone, ready for Google.</p>`),
  ],
  'about': [
    slide('About', `<h1>Hi, I'm <em>Bilal.</em></h1><p>I fix the things that cost small businesses customers: not showing on Google, missed messages and old websites.</p>`, true),
    slide('About', `<h1>Based in Kuwait, <em>working with UK businesses</em></h1><p>All online: WhatsApp and video calls, at UK-friendly hours. Manchester first.</p>`),
    slide('About', `<h1>Say <em>hi</em></h1><div class="cta">DM @bracketkw<small>or visit bracketkw.com</small></div>`),
  ],
};

const covers = { 'free-check': 'CHECK', 'services': '5', 'how-it-works': '1→4', 'work': 'WORK', 'about': 'HI' };
const coverHtml = (t) => `<div style="position:absolute;inset:0;background:#201e1d;display:flex;align-items:center;justify-content:center">
  <div style="width:720px;height:720px;border-radius:50%;background:#ec3013;display:flex;align-items:center;justify-content:center;
  font:900 ${t.length > 3 ? 150 : 230}px Archivo;color:#fff;letter-spacing:-2px">${t}</div></div>`;

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const shot = async (html, file) => {
    const f = OUT + '/_tmp.html';
    require('fs').writeFileSync(f, `<html><head><style>${css}</style></head><body>${html}</body></html>`);
    await pg.goto('file://' + f);
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: `${OUT}/${file}` });
  };
  for (const [k, list] of Object.entries(sets)) {
    await shot(coverHtml(covers[k]), `${k}-0-cover.png`);
    for (let i = 0; i < list.length; i++) await shot(list[i], `${k}-${i + 1}.png`);
  }
  await b.close();
  require('fs').unlinkSync(OUT + '/_tmp.html');
})();
