// Drives the dashboard like a client would and records it: sign in, Run tests, live view, report.
// Usage: QA_USER=… QA_PASS=… [DASH_URL=http://127.0.0.1:3000] [OUT=./walkthrough] node scripts/demo-walkthrough.js
const { chromium } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const URL_ = process.env.DASH_URL || 'http://127.0.0.1:3000', OUT = process.env.OUT || path.join(__dirname, '..', 'data', 'walkthrough');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: OUT, size: { width: 1440, height: 900 } } });
  const page = await ctx.newPage();
  const shot = (n) => page.screenshot({ path: path.join(OUT, n) });
  await page.goto(URL_ + '/login');
  await shot('01-sign-in.png');
  await page.getByLabel('Email').fill(process.env.QA_USER);
  await page.getByLabel('Password').fill(process.env.QA_PASS);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'Run tests' }).waitFor();
  await shot('02-site-page.png');
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Run tests' }).click();
  await page.waitForURL(/\/live$/);
  await page.locator('#shot').waitFor({ state: 'visible', timeout: 60000 });
  await shot('03-live-view-start.png');
  await page.locator('.check-list li.passed').nth(5).waitFor({ timeout: 120000 });
  await shot('04-live-view-middle.png');
  await page.locator('.check-list li.passed').nth(13).waitFor({ timeout: 120000 });
  await shot('05-live-view-phone.png');
  await page.locator('#done-card').waitFor({ state: 'visible', timeout: 300000 });
  await page.waitForTimeout(1200);
  await shot('06-run-finished.png');
  await page.getByRole('link', { name: 'See the report' }).click();
  await page.waitForTimeout(800);
  await shot('07-report.png');
  await page.locator('#passed-group > summary').click();
  await page.locator('#video').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  await shot('08-report-video.png');
  await page.screenshot({ path: path.join(OUT, '09-report-full.png'), fullPage: true });
  // Phone-sized viewer: the live view of a second run, at 390x844.
  if (process.env.PHONE !== '0') {
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, storageState: await ctx.storageState() });
    const pp = await phone.newPage();
    await pp.goto(URL_ + '/sites');
    // One new run per user every 30 s: if the server says "just started", wait and press again.
    for (let i = 0; i < 10 && !/\/live$/.test(pp.url()); i++) {
      await pp.getByRole('button', { name: 'Run tests' }).click();
      await pp.waitForLoadState();
      if (/busy=rate/.test(pp.url())) await pp.waitForTimeout(5000);
    }
    await pp.waitForURL(/\/live$/);
    await pp.locator('.check-list li.passed').nth(11).waitFor({ timeout: 120000 });
    await pp.waitForTimeout(700);
    await pp.screenshot({ path: path.join(OUT, '10-phone-live-view.png') });
    await pp.locator('#done-card').waitFor({ state: 'visible', timeout: 300000 });
    await phone.close();
  }
  const video = page.video();
  await ctx.close();
  fs.renameSync(await video.path(), path.join(OUT, 'walkthrough.webm'));
  await browser.close();
  console.log('Saved to', OUT);
})().catch((e) => { console.error(e); process.exit(1); });
