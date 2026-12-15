// Local test with fake Meta, Claude and KV. Run: node bot/instagram-ai/test.mjs
import worker, { handle } from './worker.js';
import crypto from 'node:crypto';

const kv = new Map();
const env = {
  VERIFY_TOKEN: 'v', APP_SECRET: 's', PAGE_TOKEN: 'p', ANTHROPIC_API_KEY: 'k',
  STATE: { get: async k => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } },
};
const sent = []; let claudeReply = 'Lovely! What is your business called? 😊';
globalThis.fetch = async (url, opt) => {
  if (url.startsWith('https://api.anthropic.com')) {
    const b = JSON.parse(opt.body);
    if (!b.system.includes('Bracket') || b.model !== 'claude-haiku-5-5') throw new Error('bad claude call');
    return new Response(JSON.stringify({ content: [{ type: 'text', text: claudeReply }] }), { status: 200 });
  }
  if (url.startsWith('https://graph.facebook.com')) { sent.push(JSON.parse(opt.body)); return new Response('{}', { status: 200 }); }
  throw new Error('unexpected ' + url);
};
const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1); } console.log('ok', m); };
const ev = (from, text, mid, extra = {}) => ({ object: 'instagram', entry: [{ id: 'PAGE', messaging: [{ sender: { id: from }, recipient: { id: 'PAGE' }, message: { mid, text, ...extra } }] }] });

// webhook handshake
let r = await worker.fetch(new Request('https://x/?hub.mode=subscribe&hub.verify_token=v&hub.challenge=42'), env, { waitUntil() {} });
ok((await r.text()) === '42', 'verify handshake');
r = await worker.fetch(new Request('https://x/?hub.mode=subscribe&hub.verify_token=wrong&hub.challenge=42'), env, { waitUntil() {} });
ok((await r.text()) === 'ok', 'wrong verify token gets no challenge');
// signature
const raw = JSON.stringify(ev('U1', 'hi', 'm0'));
r = await worker.fetch(new Request('https://x/', { method: 'POST', body: raw, headers: { 'x-hub-signature-256': 'sha256=bad' } }), env, { waitUntil() {} });
ok(r.status === 401, 'bad signature rejected');
const sig = 'sha256=' + crypto.createHmac('sha256', 's').update(raw).digest('hex');
let p; r = await worker.fetch(new Request('https://x/', { method: 'POST', body: raw, headers: { 'x-hub-signature-256': sig } }), env, { waitUntil(x) { p = x; } });
await p; ok(r.status === 200 && sent.length === 1 && sent[0].recipient.id === 'U1', 'signed message answered');
// duplicate mid ignored
await handle(ev('U1', 'hi', 'm0'), env); ok(sent.length === 1, 'duplicate event ignored');
// handoff
claudeReply = 'Our team will reply personally soon. [HANDOFF]';
await handle(ev('U2', 'how much for a website, can I pay now', 'm1'), env);
ok(sent.length === 2 && !sent[1].message.text.includes('HANDOFF'), 'handoff line sent without the tag');
await handle(ev('U2', 'hello?', 'm2'), env); ok(sent.length === 2, 'bot quiet after handoff');
// human echo makes the bot quiet
await handle({ object: 'instagram', entry: [{ id: 'PAGE', messaging: [{ sender: { id: 'PAGE' }, recipient: { id: 'U3' }, message: { mid: 'e1', text: 'Hi from Bilal', is_echo: true } }] }] }, env);
claudeReply = 'Hi!';
await handle(ev('U3', 'thanks', 'm3'), env); ok(sent.length === 2, 'bot quiet when Bilal is talking');
// bot's own echo does not silence it (same text the bot just sent)
claudeReply = 'Hi!'; await handle(ev('U4', 'hello', 'm4a'), env); sent.pop();
await handle({ object: 'instagram', entry: [{ id: 'PAGE', messaging: [{ sender: { id: 'PAGE' }, recipient: { id: 'U4' }, message: { mid: 'e2', text: 'Hi!', is_echo: true } }] }] }, env);
await handle(ev('U4', 'MAP', 'm4'), env); ok(sent.length === 3, "bot's own echo doesn't silence it");
// dashes cleaned
claudeReply = 'Sure — send me your link';
await handle(ev('U5', 'hi', 'm5'), env); ok(sent[3].message.text === 'Sure, send me your link', 'dash between words removed');
console.log('all tests passed');
