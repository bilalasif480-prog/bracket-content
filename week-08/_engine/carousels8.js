// week-08 carousels (1080x1350 PNG). Run from week-07/_engine: node carousels6.js  -> ../carousels/<name>/slide-K.png
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');
const FS = path.resolve(__dirname, 'node_modules/@fontsource');
const b64 = p => fs.readFileSync(path.join(FS, p)).toString('base64');
const css = `
@font-face{font-family:Archivo;font-weight:800;src:url(data:font/woff2;base64,${b64('archivo/files/archivo-latin-800-normal.woff2')})}
@font-face{font-family:Archivo;font-weight:900;src:url(data:font/woff2;base64,${b64('archivo/files/archivo-latin-900-normal.woff2')})}
@font-face{font-family:JB;font-weight:700;src:url(data:font/woff2;base64,${b64('jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:Archivo;color:#201e1d;background:#f3f2f2;overflow:hidden}
.s{position:absolute;inset:0;padding:110px 90px 0;display:flex;flex-direction:column}
.top{font:700 28px JB;letter-spacing:2px;text-transform:uppercase;opacity:.8;display:flex;justify-content:space-between}
.top b{color:#ec3013}
h1{font-weight:900;font-size:112px;line-height:1.02;letter-spacing:-3px;margin-top:110px}
h1 em{font-style:normal;color:#ec3013}
h2{font-weight:900;font-size:100px;line-height:1.04;letter-spacing:-3px;margin-top:50px}
h2 em{font-style:normal;color:#ec3013}
.n{font:700 170px JB;color:#ec3013;margin-top:90px;line-height:1}
p{font-weight:800;font-size:54px;line-height:1.28;margin-top:56px;opacity:.9}
.box{margin-top:50px;border:5px solid #201e1d;border-radius:28px;padding:34px 40px;font-weight:800;font-size:38px;line-height:1.3;background:#fff}
.box b{color:#ec3013}
.foot{position:absolute;left:90px;right:90px;bottom:90px;display:flex;justify-content:space-between;align-items:center;font:700 28px JB}
.logo{font-weight:900;font-family:Archivo;font-size:42px;letter-spacing:1px}
.logo span{color:#ec3013}
.dark{background:#201e1d;color:#f3f2f2}.dark .logo span,.dark .top b,.dark h1 em,.dark h2 em,.dark .n{color:#ff8360}
.red{background:#ec3013;color:#fff}.red .logo span,.red .top b{color:#201e1d}.red h1 em{color:#201e1d}
.peach{background:#ff8360}.peach .n,.peach h2 em{color:#201e1d}.peach .logo span,.peach .top b{color:#fff}
.cta{margin-top:90px;background:#201e1d;color:#fff;border-radius:34px;padding:60px 60px;font-weight:900;font-size:76px;line-height:1.1}
.cta small{display:block;font:800 48px Archivo;margin-top:22px;color:#ff8360}
.swipe{position:absolute;right:90px;bottom:170px;font:700 30px JB;opacity:.8}
`;
const foot = (k, n) => `<div class="foot"><div class="logo"><span>[</span> BRACKET <span>]</span></div><div>${k}/${n}</div></div>`;
const slide = (label, cls, inner, k, n, swipe) => `<div class="s ${cls}"><div class="top"><div><b>[</b> ${label} <b>]</b></div><div>save this</div></div>${inner}${swipe ? '<div class="swipe">swipe →</div>' : ''}${foot(k, n)}</div>`;

const SETS = {
  'menu-on-a-phone': { label: 'Your menu on a phone', slides: [
    ['dark', `<h1>Your menu won’t open? <em>They won’t wait.</em></h1><p>Most people check your menu on their phone, standing outside or on the bus. Five fixes so it opens in one tap.</p>`, 1],
    ['', `<div class="n">01</div><h2>Ditch the <em>big PDF</em></h2><p>A PDF has to download before anyone sees a thing, then it’s tiny on a phone. Put the menu on a proper web page instead.</p>`, 1],
    ['', `<div class="n">02</div><h2>Text, not a <em>photo</em> of the menu</h2><p>Words load fast and grow to fit any screen. A photo of a printed menu means pinching and zooming.</p>`, 1],
    ['', `<div class="n">03</div><h2>Test it on <em>your own phone</em></h2><p>Turn off Wi‑Fi, scan your own QR code and count. If you get bored waiting, so do your customers.</p>`, 1],
    ['', `<div class="n">04</div><h2>One link, <em>everywhere</em></h2><p>The same menu link on your window, your Google listing and your Instagram bio. Change it once, it’s right everywhere.</p>`, 1],
    ['peach', `<div class="n">05</div><h2>Let them <em>order</em> from it</h2><p>A menu people can order from straight away turns a look into a sale, even when you’re busy at the counter.</p>`, 1],
    ['red', `<h1>I can fix this <em>for you.</em></h1><div class="cta">Comment MENU for a free check.<small>No sales call.</small></div>`, 0],
  ] },
  'more-google-reviews': { label: 'Google reviews', slides: [
    ['red', `<h1>Three old reviews? <em>They’ll call someone else.</em></h1><p>New customers read your reviews before they call. Five ways to get fresh ones without chasing anyone.</p>`, 1],
    ['', `<div class="n">01</div><h2>Ask <em>right after</em> the job</h2><p>The best moment is when they’ve just said thank you. A day later, most people have moved on.</p>`, 1],
    ['', `<div class="n">02</div><h2>Send a <em>direct link</em></h2><p>Your Google listing has a “ask for reviews” link that opens the review box straight away. One tap, no searching.</p>`, 1],
    ['', `<div class="n">03</div><h2>Keep it to <em>one line</em></h2><p>“Thanks for choosing us. Could you leave a quick review?” plus the link. Short asks get answered.</p>`, 1],
    ['', `<div class="n">04</div><h2>Reply to <em>every</em> review</h2><p>Good or bad. New customers read your replies too, and a calm answer to a bad one builds trust.</p>`, 1],
    ['peach', `<div class="n">05</div><h2>Make it <em>automatic</em></h2><p>A message that goes out by itself after every job, so you never have to remember to ask.</p>`, 1],
    ['dark', `<h1>I can fix this <em>for you.</em></h1><div class="cta" style="background:#ec3013">Comment REVIEWS for a free check.<small style="color:#201e1d">No sales call.</small></div>`, 0],
  ] },
};

(async () => {
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const [name, set] of Object.entries(SETS)) {
    const dir = path.resolve(__dirname, '../carousels', name); fs.mkdirSync(dir, { recursive: true });
    const n = set.slides.length;
    for (let i = 0; i < n; i++) {
      const [cls, inner, swipe] = set.slides[i];
      await page.setContent(`<html><head><style>${css}</style></head><body>${slide(set.label, cls, inner, i + 1, n, swipe)}</body></html>`);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `${dir}/slide-${i + 1}.png` });
    }
    console.log(name, n);
  }
  await browser.close();
})();
