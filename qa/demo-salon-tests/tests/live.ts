// Shared fixture. On its own it does nothing. When the Bracket test dashboard runs this pack,
// it sets QA_LIVE_URL and QA_LIVE_TOKEN, and this fixture streams the real browser
// (Chromium screencast frames) and each check's start/end to the dashboard's live view.
import { test as base } from '@playwright/test';

export const test = base.extend<{ live: void }>({
  live: [async ({ page }, use, testInfo) => {
    const url = process.env.QA_LIVE_URL, token = process.env.QA_LIVE_TOKEN;
    if (!url || !token) return use();
    const post = (body: object) => fetch(url, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-live-token': token }, body: JSON.stringify(body),
    }).catch(() => {});
    const check = { title: testInfo.title, project: testInfo.project.name };
    await post({ type: 'start', ...check });
    let busy = false;
    const cdp = await page.context().newCDPSession(page).catch(() => null);
    if (cdp) {
      cdp.on('Page.screencastFrame', async (f) => {
        cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
        if (busy) return; // drop frames while one is still being sent
        busy = true;
        await post({ type: 'frame', data: f.data, url: page.url() });
        busy = false;
      });
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 60, maxWidth: 1280, maxHeight: 900 }).catch(() => {});
    }
    await use();
    if (cdp) await cdp.send('Page.stopScreencast').catch(() => {});
    await post({ type: 'end', ...check, status: testInfo.status });
  }, { auto: true }],
});
export { expect } from '@playwright/test';
