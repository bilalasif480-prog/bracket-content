// 3 story slides: the Instagram AI agent answering a nail studio's DMs (1080x1920 PNG).
// Run from week-05/_engine (for node_modules): node ../../stories/ai-agent/make.js
const path = require('path');
const { chromium } = require('playwright');
const FS = path.resolve(__dirname, '../../week-05/_engine/node_modules/@fontsource');
const OUT = __dirname + '/out';

const css = `
@import url('file://${FS}/archivo/700.css');
@import url('file://${FS}/archivo/800.css');
@import url('file://${FS}/archivo/900.css');
@import url('file://${FS}/jetbrains-mono/500.css');
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1920px;font-family:Archivo;color:#201e1d;background:#f3f2f2;overflow:hidden}
.s{position:absolute;inset:0;padding:230px 90px 260px}
.top{font:500 30px 'JetBrains Mono';letter-spacing:2px;text-transform:uppercase;opacity:.75}
.top b{color:#ec3013}
h1{font-weight:900;font-size:84px;line-height:1.04;letter-spacing:-1.5px;margin-top:40px}
h1 em{font-style:normal;color:#ec3013}
.phone{margin-top:46px;background:#fff;border-radius:46px;box-shadow:0 30px 80px #201e1d26;overflow:hidden}
.bar{display:flex;align-items:center;gap:22px;padding:28px 34px;border-bottom:2px solid #eee}
.av{width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#f9a8d4,#ec4899);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:900;font-size:30px}
.nm{font-weight:800;font-size:34px}.nm small{display:block;font-weight:700;font-size:24px;opacity:.55;margin-top:4px}
.chat{padding:30px 30px 36px;display:flex;flex-direction:column;gap:18px}
.time{align-self:center;font:500 22px 'JetBrains Mono';opacity:.45;margin:4px 0}
.m{max-width:78%;padding:22px 28px;border-radius:34px;font-weight:700;font-size:32px;line-height:1.3}
.them{align-self:flex-start;background:#efefef}
.me{align-self:flex-end;background:#3797f0;color:#fff}
.tag{align-self:flex-end;font:500 21px 'JetBrains Mono';color:#ec3013;margin-top:-8px}
.slot{display:inline-block;background:#fff;color:#3797f0;border-radius:20px;padding:6px 16px;margin:10px 8px 0 0;font-size:28px}
p.note{font-weight:800;font-size:40px;line-height:1.3;margin-top:44px;opacity:.85}
.foot{position:absolute;left:90px;right:90px;bottom:250px;display:flex;justify-content:space-between;align-items:center;font:500 30px 'JetBrains Mono'}
.logo{font-weight:900;font-family:Archivo;font-size:44px;letter-spacing:1px}.logo span{color:#ec3013}
.dark{background:#201e1d;color:#f3f2f2}.dark .logo span{color:#ff8360}
.dark h1{font-size:96px;margin-top:70px}
.cta{margin-top:70px;background:#ec3013;color:#fff;border-radius:28px;padding:44px 50px;font-weight:900;font-size:54px;line-height:1.15}
.cta small{display:block;font:800 34px Archivo;margin-top:14px;opacity:.92}
ul{list-style:none;margin-top:56px}
li{font-weight:800;font-size:46px;line-height:1.25;padding:24px 0;border-bottom:3px solid #f3f2f222;display:flex;gap:26px}
li i{font-style:normal;color:#ff8360;font:500 36px 'JetBrains Mono';padding-top:8px;min-width:64px}
`;
const foot = `<div class="foot"><div class="logo"><span>[</span> BRACKET <span>]</span></div><div>bracketkw.com</div></div>`;
const head = `<div class="bar"><div class="av">N</div><div class="nm">Your nail studio<small>Instagram messages</small></div></div>`;

const slides = [
  `<div class="s"><div class="top"><b>[</b> AI assistant <b>]</b></div>
   <h1>11:48 pm. You're asleep. <em>She wants a set on Saturday.</em></h1>
   <div class="phone">${head}<div class="chat">
     <div class="time">Fri 11:48 pm</div>
     <div class="m them">Hiya, do you have anything Saturday for a gel set?</div>
     <div class="m them">Need it for a party x</div>
   </div></div>
   <p class="note">Lots of people won't wait till morning. They message the next salon.</p>${foot}</div>`,

  `<div class="s"><div class="top"><b>[</b> AI assistant <b>]</b></div>
   <h1>Answered in seconds. <em>Booked before you wake up.</em></h1>
   <div class="phone">${head}<div class="chat">
     <div class="time">Fri 11:48 pm</div>
     <div class="m them">Hiya, do you have anything Saturday for a gel set?</div>
     <div class="m me">Hi! Yes, Saturday has 10:30 or 2:15 free. Which suits you?<br><span class="slot">10:30</span><span class="slot">2:15</span></div>
     <div class="tag">AI assistant</div>
     <div class="m them">2:15 please!</div>
     <div class="m me">Done, you're booked for Saturday 2:15. See you then!</div>
     <div class="tag">AI assistant</div>
   </div></div>${foot}</div>`,

  `<div class="s dark"><div class="top"><b>[</b> AI assistant <b>]</b></div>
   <h1>It answers your DMs <span style="color:#ff8360">while you work and sleep.</span></h1>
   <ul>
     <li><i>01</i><div>Replies in seconds, day and night</div></li>
     <li><i>02</i><div>Knows your prices, hours and free slots</div></li>
     <li><i>03</i><div>Hands anything tricky to you</div></li>
   </ul>
   <div class="cta">Try it now: send us a message.<small>Our own AI assistant will reply to you.</small></div>${foot}</div>`,
];

(async () => {
  require('fs').mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (let i = 0; i < slides.length; i++) {
    const f = `${OUT}/_tmp.html`;
    require('fs').writeFileSync(f, `<html><head><style>${css}</style></head><body>${slides[i]}</body></html>`);
    await p.goto('file://' + f);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${OUT}/ai-agent-${i + 1}.png` });
  }
  await b.close();
  require('fs').unlinkSync(`${OUT}/_tmp.html`);
  console.log('ok');
})();
