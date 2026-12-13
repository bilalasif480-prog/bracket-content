# Prompt for Claude Code (Bilal's Mac): AI agent demo page on bracketkw.com, A to Z

Copy everything below the line into Claude Code on the Mac, opened in the folder `~/Desktop/bilal copy/` (the one that has `bracket-website/` and `instagram-reels/` or the `bracket-content` repo).

---

You are building a live **AI agent demo page** for my business Bracket at **https://bracketkw.com/ai-agent/**. Do the whole job A to Z, properly, with no shortcuts. Ask me only when a step truly needs me (a login, a password, a yes before going live).

## 0. Read first (do not skip)
1. Clone or pull the repo `bilalasif480-prog/bracket-content` (public). Read `CLAUDE.md`, `business/bracket.md` (services, prices, voice, brand), `bot/instagram-ai/README.md` and `bot/instagram-ai/worker.js`.
2. My live website source is in `bracket-website/site/` on this Mac. Read its homepage, styles, header/footer, `sitemap.xml`, `robots.txt`, `llms.txt`, and how Microsoft Clarity (project zooqjeh9d2) and the cookie consent are loaded. The new page must match the site exactly (same header, footer, fonts, colours, consent, Clarity).
3. Rules that always apply: British English, UK audience (Manchester first), no invented clients, results, reviews or stats, prices only exactly as on the live site, write like a human (no long dashes, at most one emoji). Never print, log, commit or paste any key, token or password. The repo is public.

## 1. What the page is
- Title idea: "An AI assistant that answers your Instagram messages, day and night". For UK small businesses that take bookings by DM (salons, nail techs, barbers, cafés, groomers, trades).
- Above the fold: a real, working chat box where the visitor types like a customer ("Can I book a gel manicure on Saturday?") and the AI answers live. Next to it (or under it on phones), an animated phone mockup showing the same kind of chat inside Instagram DMs.
- Three or four suggestion chips the visitor can tap to send a sample question.
- Then short sections, in plain words: the problem (DMs missed while you work, customers book elsewhere); what the agent does (answers in seconds, knows your prices and hours, hands anything tricky to you, goes quiet when you reply yourself); how it works in 3 steps; "Try it on Instagram too: send @bracketkw a message"; the choice: website, AI agent, or both together; a clear call to action (message on Instagram / contact form on the site). Price only if it is on the live site (AI agents from £875 setup + £109/month); copy it exactly.
- Honest note under the chat: "This is a demo. Don't share personal details." 
- Look: premium, Apple-style motion (springs, smooth typing dots, messages sliding in), works perfectly at 390 px and on desktop, respects reduced motion. Use the frontend-design and apple-design skills if available.

## 2. The live chat backend (reuse the existing bot)
The Instagram bot already runs as the Cloudflare Worker `bracket-ig-bot` (https://bracket-ig-bot.bilalasif480.workers.dev/) with secrets ANTHROPIC_API_KEY, APP_SECRET, PAGE_TOKEN, VERIFY_TOKEN and KV binding STATE. Do NOT touch the Instagram part or the secrets.
1. In `bot/instagram-ai/worker.js`, add a `POST /chat` route for the website demo:
   - Accepts `{ messages: [{role, content}] }`, max 8 turns kept, each message max 500 characters.
   - CORS: allow only `https://bracketkw.com` and `https://www.bracketkw.com` (answer OPTIONS too). Reject everything else.
   - Rate limits in KV: per visitor IP max 15 messages per hour and 40 per day; whole demo max 400 messages per day. When a limit is hit, reply kindly: "That's the end of the demo for now. Message @bracketkw on Instagram to keep chatting."
   - Uses the same Claude model and Bracket SYSTEM prompt, plus a short demo add-on: the visitor is trying the assistant as if they were a customer of a small UK business; play the assistant of "a small UK salon" (generic, no real business name), answer bookings/prices/hours questions with clearly example details, and at the end of a few turns mention that Bracket can set this up for their own business. Never collect personal data.
   - Never return API errors or keys to the browser; on any error reply "Sorry, the demo is busy. Try again in a minute."
2. Add tests for the new route to `bot/instagram-ai/test.mjs` (CORS, limits, long message, error path) and run them all.
3. Deploy with `npx wrangler deploy` from `bot/instagram-ai/` (ask me to run `npx wrangler login` if needed; the KV id is already in wrangler.toml). Then test `/chat` from the command line and check the Instagram bot still answers (GET returns "ok").

## 3. Build the page
- Create `bracket-website/site/ai-agent/index.html` (plus any CSS/JS it needs, same structure as the other pages). The chat calls `https://bracket-ig-bot.bilalasif480.workers.dev/chat`.
- SEO: unique `<title>` and meta description (UK, Manchester, AI assistant for Instagram messages), canonical `https://bracketkw.com/ai-agent/`, Open Graph + Twitter tags with a proper share image (make one, 1200x630), JSON-LD (`Service` with provider Bracket, areaServed UK/Manchester, plus `FAQPage` for 4 real questions answered on the page, plus `BreadcrumbList`). One H1, clean headings, fast (no heavy libraries; lazy-load anything below the fold), alt text everywhere.
- Add the page to `sitemap.xml` (today's lastmod) and to `llms.txt`. Check `robots.txt` does not block it.
- Add one tasteful link to it from the homepage (e.g. in the AI agents service card: "Try a live demo") and from the main menu if there is room. Change nothing else on the existing pages.
- Same Clarity + cookie consent as every other page.

## 4. Check it like a client would (required before going live)
1. Run the `bracket-qa-all` skill: full check of the new page and a quick check of the homepage change (desktop + 390 px phone, every button and chip, the chat end to end, limits message, slow network, no console errors, accessibility, Lighthouse).
2. Run the `bracket-hacker` skill on the new page and the `/chat` route: prompt injection, trying to get the system prompt or keys, spam/abuse of the limits, CORS from another site, very long input, XSS in replies.
3. Fix everything they find, then rerun both until both PASS. Save reports in the repo under `qa/` and `security/` (no secrets).

## 5. Show me, then go live
1. Show me screenshots (phone + desktop) and a short screen recording of a chat, plus the QA and security results. Wait for my "yes".
2. After my yes: upload ONLY the new `ai-agent/` folder, the new share image, the updated `sitemap.xml`, `llms.txt` and the homepage file to `public_html/` in my HosterPK cPanel (back up each existing file you replace first, inside cPanel). Do not touch `public_html/preview/` or any other file.
3. Check the live page loads (200), the chat works on the live site, the homepage link works, and the rest of the site is unchanged.
4. Indexing: in Google Search Console (property bracketkw.com, already verified), use URL Inspection on `https://bracketkw.com/ai-agent/` and click "Request indexing"; resubmit `sitemap.xml`. Do the same in Bing Webmaster Tools (Submit URL). Ask me to open them if they need my login.
5. Analytics: confirm Clarity records the new page (it appears in the Clarity dashboard after the first visit).

## 6. Wrap up
- Update `business/bracket.md` (new demo page link), add a "What changed" line to `pm/TASKBOARD.md` for instamake, instapulse, salesman and bracket-geo, and update `bot/instagram-ai/README.md` (the `/chat` route and its limits).
- Commit and push with message `pm: AI agent demo page live` (pull --rebase first).
- Tell me in 5 short lines: the live link, what the limits are, the QA and security result, that indexing was requested, and anything left for me.
