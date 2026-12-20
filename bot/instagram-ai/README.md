# Bracket AI message bot (Instagram + Facebook)

Answers DMs to @bracketkw and the Bracket Facebook page with Claude, in Bracket's voice (rules: `worker.js` SYSTEM, from `business/bracket.md`).

- Replies to new messages and to people who comment a reel word and then message.
- Gives only official "from" prices; never quotes, discounts or invented results.
- Hands to Bilal (and then stays quiet in that thread for 30 days) on pay / quote / contract / complaint / unsure.
- Stays quiet for 2 minutes (Bilal, 20 Dec 2026; was 24 h) in any thread where Bilal (or the salesman) writes himself, so it never talks over a lead conversation.
- Checks Meta's webhook signature; ignores duplicates; keeps the last 10 messages per person for 7 days (Cloudflare KV).
- Tests: `node bot/instagram-ai/test.mjs` (fake Meta + Claude, no keys needed).

Running cost (estimate, 11 Dec 2026): Meta API free, Cloudflare Workers free tier, Claude Haiku a fraction of a penny per reply.

## Setup (once)
1. **Instagram app → Settings → Messages and content → Connected tools → Allow access to messages: ON** (Bilal, on his phone).
2. **Meta app "Bracket poster"** (developers.facebook.com): add the Messenger product with Instagram, permissions `instagram_manage_messages`, `pages_messaging`, `pages_manage_metadata`; generate a long-lived page token with them.
3. **Claude API key** at console.anthropic.com (Bilal adds billing himself).
4. Put PAGE_TOKEN, APP_SECRET, ANTHROPIC_API_KEY and a random VERIFY_TOKEN in Bilal's private Doc "bracket-meta-token (PRIVATE)" (never in this repo).
5. Deploy: `npx wrangler kv namespace create STATE` (paste the id into wrangler.toml), `npx wrangler secret put …` for each secret, `npx wrangler deploy`.
6. Meta app → Webhooks: callback `https://bracket-ig-bot.<account>.workers.dev/`, verify token = VERIFY_TOKEN, subscribe Instagram `messages` and Page `messages`; subscribe the page to the app.
7. While the app is in development mode it only answers people with a role on the app (test with Bilal's own account). **App Review** for `instagram_manage_messages` + `pages_messaging` (needs business verification, privacy policy URL bracketkw.com/privacy, a short screen recording) makes it answer everyone.

## Meta status (checked 11 Dec 2026)
- App "Bracket poster" (2041103389887164) already has the use case "Manage messaging and content on Instagram"; app is Unpublished; privacy policy page bracketkw.com/privacy exists.
- Meta's Instagram docs: an app only for your own business needs Standard Access, no App Review. Meta's messaging docs: Standard Access only reaches people with a role on the app, and some features need Advanced Access. So: publish the app, test with a real outside account; only submit App Review (needs a screen recording of the bot working) if outsiders get no reply.
- Either way the bot must be running first (needs the Claude key). Bilal (11 Dec 17:41): waiting on this for now.

## Deploy status (13 Dec 2026, PM)
- Worker `bracket-ig-bot` is live at https://bracket-ig-bot.bilalasif480.workers.dev/ (Bilal's Cloudflare account, current worker.js uploaded), KV namespace `bracket-ig-bot-STATE` bound as `STATE` (id in wrangler.toml).
- Waiting for Bilal to add the 4 secrets himself in Cloudflare (Worker > Settings > Variables and secrets > Add > type Secret): ANTHROPIC_API_KEY, APP_SECRET, PAGE_TOKEN, VERIFY_TOKEN. Then the Meta webhook (step 6) and the Instagram "Allow access to messages" switch (step 1).
- Claude API credit ($100) expires 25 Dec 2026, so the bot should go live this week.

## LIVE (13 Dec 2026 09:17 Kuwait)
- All 4 secrets set by Bilal; Instagram webhook verified and subscribed (field `messages`) for @bracketkw via the app's Unified login (config 1120878564284495, never-expiring system-user token). Bilal's test DM got a reply.
- Still to do: check a DM from an account with no role on the app gets a reply; if not, publish the app / App Review. Facebook page DMs not connected yet (needs the Messenger use case).
- Claude API credit expires 25 Dec 2026; after that the bot needs paid credit or it hands every message to Bilal.

## App published (15 Dec 2026, PM, Bilal's yes)
- Bilal: a new outside client's DM got no reply, because the app was Unpublished (dev mode only reaches people with a role on the app). The app "Bracket poster" is now PUBLISHED (Live).
- Meta kept rejecting https://bracketkw.com/privacy as "invalid privacy policy URL" (it loads fine), so the app's privacy URL and data-deletion link now point to a copy at https://preview.bracketkw.com/privacy/ (previews/privacy/index.html; keep it in step with the real page). App domain bracketkw.com, category Business and pages.
- Messages sent before publishing are not replayed: reply to those by hand. If outsiders still get no reply, the next step is Advanced Access / App Review for instagram_manage_messages.
- 15 Dec 07:52 UTC: deployed the "our team" version (no personal name). Deploy route that works: Cloudflare dashboard > bracket-ig-bot > Edit code > find-and-replace > Deploy (the dashboard API refuses scripted writes with 403).
