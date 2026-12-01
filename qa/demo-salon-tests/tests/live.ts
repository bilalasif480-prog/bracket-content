// Shared fixture. On its own (a client running the pack) it does nothing.
// When the Bracket test dashboard runs the pack it sets QA_LIVE_URL and QA_LIVE_TOKEN, and this fixture:
//  - streams the real browser (Chromium screencast frames) and each check's start/end to the live view;
//  - blocks requests to private, local and cloud-internal addresses, except the site under test
//    (a second guard; the dashboard's egress proxy also checks every request after DNS).
import { test as base } from '@playwright/test';
import net from 'net';

const blocked = new net.BlockList();
for (const [a, p] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16], ['224.0.0.0', 3]] as const) blocked.addSubnet(a, p, 'ipv4');
for (const [a, p] of [['::', 128], ['::1', 128], ['fc00::', 7], ['fe80::', 10]] as const) blocked.addSubnet(a, p, 'ipv6');
function isInternal(host: string) {
  host = host.replace(/^\[|\]$/g, '').toLowerCase().replace(/^::ffff:/, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host === 'metadata.google.internal') return true;
  const type = net.isIPv4(host) ? 'ipv4' : net.isIPv6(host) ? 'ipv6' : null;
  return !!type && blocked.check(host, type);
}

export const test = base.extend<{ live: void }>({
  live: [async ({ page }, use, testInfo) => {
    const url = process.env.QA_LIVE_URL, token = process.env.QA_LIVE_TOKEN;
    if (!url || !token) return use();

    const target = new URL(process.env.BASE_URL || 'http://invalid');
    await page.context().route('**/*', (route) => {
      const u = new URL(route.request().url());
      if (u.host !== target.host && isInternal(u.hostname)) return route.abort('blockedbyclient');
      return route.fallback();
    });

    const post = (body: object) => fetch(url, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-live-token': token }, body: JSON.stringify(body),
    }).catch(() => {});
    const check = { title: testInfo.title, project: testInfo.project.name };
    await post({ type: 'start', ...check });
    // Don't stream the empty white page a new tab shows before its first page has loaded.
    // Belt and braces: in the first second after that, skip tiny (blank, unpainted) frames until a real one is sent.
    let ready = false, loadedAt = 0, painted = false;
    page.on('load', () => { if (page.url() !== 'about:blank' && !ready) { ready = true; loadedAt = Date.now(); } });
    let busy = false;
    const cdp = await page.context().newCDPSession(page).catch(() => null);
    if (cdp) {
      cdp.on('Page.screencastFrame', async (f) => {
        cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
        const at = page.url();
        if (busy || !ready || at === 'about:blank') return; // drop frames while one is still being sent
        if (!painted && f.data.length < 12000 && Date.now() - loadedAt < 1000) return;
        painted = true;
        busy = true;
        await post({ type: 'frame', data: f.data, url: at });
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
