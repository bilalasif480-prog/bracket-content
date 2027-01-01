// Salesman preview capture (brief §14): phone-size screenshot + short demo video.
// Usage: node previews/_capture.js <slug>
// The page marks its demo path with data-step="1", "2", ... (clicked in order).
// Inputs to fill carry data-step too plus data-fill="text to type".
// Output: previews/<slug>/preview.png (390x844 @2x) and preview.mp4 (~10-15 s, H.264).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

(async () => {
  const slug = process.argv[2];
  if (!slug) throw new Error('slug required');
  const dir = path.join(__dirname, slug);
  const file = 'file://' + path.join(dir, 'index.html');
  const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM, args: ['--use-gl=swiftshader','--enable-unsafe-swiftshader'] } : {});

  // 1. Screenshot (first screen, phone size)
  const shotCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const shot = await shotCtx.newPage();
  await shot.goto(file);
  await shot.waitForTimeout(600);
  await shot.screenshot({ path: path.join(dir, 'preview.png') });
  await shotCtx.close();

  // 2. Video: click through the demo steps
  const vidDir = path.join(dir, '.vid');
  fs.rmSync(vidDir, { recursive: true, force: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, recordVideo: { dir: vidDir, size: { width: 390, height: 844 } } });
  const page = await ctx.newPage();
  await page.goto(file);
  await page.waitForTimeout(1500);
  // steps are re-read before each one, so steps inside sheets opened by earlier steps work too
  const allSteps = () => page.$$eval('[data-step]', els => [...new Set(els.map(e => +e.dataset.step))].sort((a, b) => a - b));
  let done = 0, uniq = [];
  for (let guard = 0; guard < 40; guard++) {
    let next = (await allSteps()).find(n => n > done);
    if (next === undefined) { await page.waitForTimeout(1500); next = (await allSteps()).find(n => n > done); }
    if (next === undefined) break;
    uniq.push(next);
    for (const el of await page.$$(`[data-step="${next}"]`)) {
      await el.scrollIntoViewIfNeeded().catch(() => {});
      if (!(await el.isVisible())) continue;
      const fill = await el.getAttribute('data-fill');
      await el.click();
      if (fill !== null) await el.type(fill, { delay: 45 });
      await page.waitForTimeout(900);
    }
    done = next;
  }
  await page.waitForTimeout(1800);
  const video = page.video();
  await ctx.close();
  const webm = await video.path();
  await browser.close();
  execFileSync('/usr/local/bin/ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-t', '15', '-vf', 'fps=30,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-movflags', '+faststart', '-an', path.join(dir, 'preview.mp4')]);
  fs.rmSync(vidDir, { recursive: true, force: true });
  const sz = fs.statSync(path.join(dir, 'preview.mp4')).size;
  console.log(`ok ${slug}: ${uniq.length} steps, mp4 ${(sz / 1e6).toFixed(2)} MB`);
})().catch(e => { console.error(e); process.exit(1); });
