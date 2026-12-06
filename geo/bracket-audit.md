# Bracket — SEO + GEO audit

## Re-audit 5 Dec 2026 (live site)

Agent: bracket-geo (one-off audit Bilal asked for on 3 Dec; run 6 Dec 2026). Profile: `business/bracket.md` (Bilal, freelance web developer, UK small businesses, Manchester first, official £ prices). Plan: `pm/briefs/seo-geo-2026-google.md` (Google Search Central first, Ahrefs data second).
Read-only on https://bracketkw.com: `sitemap.xml` (25 URLs), `robots.txt`, `llms.txt`, all 25 sitemap pages plus `/demo-cafe` and `/careers`, read one at a time with WebFetch. Nothing submitted, chat not used, nothing changed on the site.
**Tools not available this run:** `claude-seo`, `geo-seo-claude`, `chrome-devtools-mcp` and the Search Console MCP are not installed in the cloud, and the cloud shell can't reach bracketkw.com (proxy 403). WebFetch returns rendered text, so **raw JSON-LD and the og-image could not be checked live**, and speed / Core Web Vitals were **not measured**. The Search Console AI report was not read. Items that depend on these are marked "unverified".

### Score A: bracket-geo 10 points — 15 / 20 (22 Nov: 15 / 20 on the pre-launch copy)

| # | Check | 22 Nov | 5 Dec | Why (live) |
|---|---|---|---|---|
| 1 | Indexing | 1 | 1 | Live; GSC + Bing verified and sitemap submitted on 1 Dec (TASKBOARD). Sitemap: 25 URLs, all 200, `lastmod` 25–29 Nov. But web search for "bracketkw" / "bracketkw.com" returns nothing of ours yet, and no Search Console tool here to check what's indexed |
| 2 | Crawler access | 2 | 2 | `robots.txt` allows all + Googlebot, Bingbot, Google-Extended, GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, Perplexity-User, ClaudeBot, Claude-SearchBot, Claude-User, Applebot(-Extended); blocks only `/send.php`, `/chat.php`; sitemap line present |
| 3 | llms.txt | 2 | 2 | Live, accurate (freelance web developer, remote from Kuwait, no UK office, official "from" prices, 30 days of fixes, hello@bracketkw.com). Small gaps: lists `/demo-cafe` (noindex) and leaves out `/sales-agent`, `/marketing-agent`, `/custom-agent` |
| 4 | Schema | 2 | 1 | **Unverified live** (WebFetch strips scripts). Source had valid JSON-LD on 22 Nov, but that build set `alternateName` "Bracket Software House" (TASKBOARD 22 Nov 23:20), which now contradicts the profile, and `sameAs` was Instagram only |
| 5 | Answer-first content | 2 | 2 | Every service page opens with a direct answer; articles open with "Quick answer". `/ai-agents` opens with identity before the answer (minor) |
| 6 | FAQ | 2 | 2 | 3–13 visible Q&As per page (home 10, websites 13, cafes 9, ai-agents 9, customer-agent 8, seo 8, geo 7, where-we-work 7); English only by design since 22 Nov |
| 7 | Quotable facts | 1 | 2 | Official "from" prices on every service page and in llms.txt, matching the profile (£655 / £3,995 / £875 + £109 / £325 / £215 or £490 / £43 care). Location, ownership, 30 days of fixes, process stated. Missing: typical timelines |
| 8 | Trust | 1 | 1 | Now: About page with Bilal's name + photo, AC case study with screenshots + video, terms (29 Nov) + privacy, own-domain email, same email/WhatsApp/Instagram everywhere. Still: no reviews, no Google Business Profile, no other profiles |
| 9 | Speed + server-rendered HTML | 1 | 1 | Full text readable without JS on every page (confirmed by fetch). Speed **not measured** live; last test (22 Nov QA) loader hands over at ~1.9 s for people, bots skip it, 3D loads after |
| 10 | Freshness | 1 | 1 | Articles carry `published/modified` 2026-11-22 in meta + "By Bilal" byline but no visible date; terms shows "Last updated 29 November 2026"; privacy and service pages show no date |

### Score B: Google-guidance brief points — 7 / 18

| # | Point (brief) | Score | Live finding |
|---|---|---|---|
| 1 | Unique first-hand content (AC case study) | 1 | `/work` tells it first-hand: problem ("customers could only book by phone or WhatsApp, every booking handled by hand"), what was built (4-step booking, owner dashboard, technician page, WhatsApp/email messages, parts shop), "Time taken: Under a month", 5 blurred test-data screenshots + a booking video. No outcome and no line saying it is shared with the client's permission. Rest of the site is mostly service copy; no other first-hand stories |
| 2 | Follow-up answers on each service page | 1 | **Cost:** yes on every page (official prices). **Next steps:** yes (4 steps; 3 on `/ai-agents`; none on `/cafes`). **What the client gives:** yes on most (partial on `/cafes`, `/ai-agents`). **How long:** no page gives a range; "I agree a timeline in the scope" on `/websites` and `/ai-agents`, "months, not days" on `/seo`, nothing on `/apps`, `/cafes`, `/geo` |
| 3 | Video on key pages | 0 | Only `/work` has a video (AC booking scroll). No video on home or any service page |
| 4 | Structured data still valid | 1 | Unverified live (see A4); possible "Bracket Software House" leftover |
| 5 | Internal links | 2 | Strong: every page links to the services, About, How I work, Work, Articles, Contact; service pages cross-link; articles link to the matching service page; `/careers` and `/demo-cafe` noindex, follow (fine) |
| 6 | Page experience | 1 | No broken pages in the 27 read; no h-scroll at 390 px in the 22 Nov QA; live Core Web Vitals not measured (no tool) |
| 7 | Off-site mentions (Instagram, Facebook, YouTube Shorts, directories) | 0 | Instagram @bracketkw linked from every page. **Update 6 Dec (Bilal asked):** since 5 Dec every reel also goes to the "Bracket Kuwait" Facebook page, and all 7 week-05 captions (8–14 Dec) carry "More: bracketkw.com" (`week-05/CAPTIONS.md`, `SCHEDULED.md`). Good start, but the first of these posts only goes out Tue 8 Dec; Instagram captions don't make the address a link (Facebook does); the Facebook page isn't linked from the site and wasn't found in web search; the page name "Bracket Kuwait" differs from the site's "Bracket" (keep one name everywhere). Still 0 until other sites mention us. No YouTube channel, no Google Business Profile, no LinkedIn, no Clutch/GoodFirms/DesignRush/Yell listing found. Web search finds no third-party page mentioning Bracket or bracketkw.com |
| 8 | Reviews | 0 | None. Site says honestly "Bracket is new, so there are no client reviews to show yet". Expected: the AC client's review waits for Bilal's go |
| 9 | Kuwait / Arabic / "software house" vs the profile | 1 | Text is clean: Kuwait only as an honest location (home FAQ, about, where-we-work, cafes, ai-agents, work, terms incl. Kuwait law, privacy) and "no UK office"; no Arabic, no KD, no "software house/studio/agency", no founding offer, guarantees only as "I don't". **But** schema `alternateName` "Bracket Software House" and the og-image ("SOFTWARE HOUSE · BASED IN KUWAIT" on 22 Nov) could not be checked live. **Manchester isn't named anywhere I read**, and `/manchester` (built 22 Nov) returns an error and isn't in the sitemap |

No "GEO hacks" seen (no keyword stuffing, no mass pages, no hidden text). Good.

### Top 5 fixes by impact

| Rank | Fix | Why | Owner | Due | Needs Bilal's yes |
|---|---|---|---|---|---|
| 1 | **Get Bracket mentioned off the site:** link the Facebook page from the site footer + schema `sameAs` (websitebuilder); a YouTube channel "Bracket" (handle bracketkw) posting the approved reels as Shorts with "bracketkw.com" in the description; free listings on Clutch, GoodFirms, DesignRush as "Bracket (bracketkw)", same email/WhatsApp/site/description; LinkedIn page. Google Business Profile only if Bilal can verify it honestly (Kuwait address/service area, never a UK address) | Ahrefs: brand mentions line up most with AI Overviews, YouTube highest. Today zero third-party mentions, so AI can't recommend us | Bilal (accounts) + instamake (Shorts uploads) + PM (listing text) | Fri 11 Dec | Yes (new accounts, posting) |
| 2 | **Check and clean schema + share image:** view-source / Rich Results Test on home + 3 service pages; change `alternateName` "Bracket Software House" → "bracketkw"; add YouTube/LinkedIn/directory URLs to `sameAs` once they exist; confirm og-image has no "SOFTWARE HOUSE · BASED IN KUWAIT" | Contradicts the profile; entity name must be consistent for AI | websitebuilder (check: websiteqa) | Wed 9 Dec | Yes (site change) |
| 3 | **Answer the follow-ups on every service page:** an honest "How long?" (typical range per service from Bilal's real jobs, e.g. AC booking "under a month"), a short "What you give me" list and the next steps on `/cafes`, `/apps`, `/geo`, `/seo` | Google: query fan-out; cited pages answer the follow-up questions | websitebuilder (Bilal gives the real time ranges) | Fri 11 Dec | Yes (site change + real numbers) |
| 4 | **Make "Manchester first" visible:** put the honest Manchester page live (remote from Kuwait, no UK office), add it to sitemap + llms.txt, and name Manchester in home/websites meta and one FAQ | Target market is Manchester, but no live page says it; `/manchester` errors | websitebuilder | Fri 11 Dec | Yes (site change) |
| 5 | **Video + first-hand proof on key pages:** add the AC booking video (or a short real screen recording) to `/websites`, `/cafes`, `/customer-agent`; add "shared with the client's permission" to the case study once Bilal confirms; publish the AC review when Bilal says | Google: back text with real images/video and first-hand experience; reviews = trust | websitebuilder + instamake (screen recordings) + Bilal (permission, review) | Mon 14 Dec | Yes |

Smaller fixes (websitebuilder, with the next batch, after Bilal's yes): visible "Updated" dates on service pages and articles + a date on privacy; llms.txt add sales/marketing/custom agent pages and drop `/demo-cafe`; `/cafes` repeats the £43 care-plan sentence twice; `/ai-agents` mixes "we" with "I"; `/where-we-work` H1 is about websites, not remote working; same FAQ answers copied word-for-word on home and `/websites`.

For the PM (profile, not the site): `business/bracket.md` still lists bracketkw@gmail.com and "not deployed yet"; the live site uses hello@bracketkw.com (also flagged by research on 4 Dec).

### Due
Fixes 1–2 this week; 3–5 by Mon 14 Dec. Next: AI visibility check (Mode 4) ~22 Dec with UK prompts; install the SEO tools on Bilal's Mac so the next audit can read Search Console (incl. the AI report), raw schema and live Core Web Vitals.

Sources: https://bracketkw.com/sitemap.xml · https://bracketkw.com/robots.txt · https://bracketkw.com/llms.txt · the 27 pages above · developers.google.com/search/docs/appearance/ai-features (via the brief) · Ahrefs brand-mention study (via the brief).

---

## Re-audit 22 Nov 2026 (pre-launch copy)

> **PM note (22 Nov):** the favicon 404s (`export/` missing) and the missing font files were caused by the PM's partial copy of the site (it skipped `export/` and `fonts/`). Both exist in Bilal's `Website` folder (checked), so they are NOT real issues. Ignore them.

Task: T-20261122-01 · Agent: bracket-geo · Profile: `business/bracket.md` (software house, 5 services, no prices, no invented proof, EN + Gulf Arabic).
Audited: the FINAL site (read-only copy, not deployed): 15 EN pages at root + 15 AR twins in `ar/` (incl. 404s, `booking.html` redirects), `site.css`, `bracket-3d.css/js`, `loader.css/js`, `robots.txt`, `sitemap.xml`, `llms.txt`, `_headers`, `_redirects`, `vercel.json`.
Method: static parse of every page (titles, metas, H1, canonical, hreflang, OG/Twitter, JSON-LD parse + types, FAQ schema vs visible text, internal links, images) + Playwright (Chromium headless, 390 px) with JS **off** and JS **on** (loader timing, LCP, CLS).
The 18 Nov audit (old site) is in git history.

### Score: 15 / 20 (was 5 / 20 on 18 Nov)

| # | Check | 18 Nov | 22 Nov | Why |
|---|---|---|---|---|
| 1 | Indexing | 0 | 1 | `sitemap.xml` ready, 26 URLs, all exist, EN/AR/x-default alternates correct both ways. Not deployed, so no GSC/Bing yet; every URL still says `DOMAIN` |
| 2 | Crawler access | 0 | 2 | `robots.txt` allows all + GPTBot, OAI-SearchBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended, Bingbot, Applebot |
| 3 | llms.txt | 0 | 2 | Matches the real pages (EN + AR list, facts block, no prices, no fake proof) |
| 4 | Schema | 0 | 2 | Valid JSON-LD on all 26 indexable pages: Organization+ProfessionalService (`#org`), Service, FAQPage, BreadcrumbList, WebSite, ContactPage, ItemList, OfferCatalog. `sameAs` only Instagram |
| 5 | Answer-first content | 1 | 2 | Every key page opens with a direct answer; home H1 + lede say "software house in Kuwait" |
| 6 | FAQ EN + AR | 1 | 2 | 52 Q&As per language (104 total) across 22 pages; every schema Q and A is in the visible HTML (checked by script); `<details>` answers are in the HTML without JS |
| 7 | Quotable facts | 0 | 1 | Kuwait, 5 services, languages, contact all stated. Nothing else quotable yet (no founding date, team, city/area) |
| 8 | Trust | 0 | 1 | Same email/WhatsApp/Instagram everywhere. Still no About page, no named person, no reviews; email is Gmail; Work page "no public projects yet" (honest, `noindex`) |
| 9 | Speed + server-rendered HTML | 2 | 1 | HTML is fully server-rendered (JS-off: all text there, body visible). But the new loader hides the page on every first visit (LCP ~3–8 s in test) and `bracket-3d.js` is 612 KB on every page |
| 10 | Freshness | 0 | 1 | `dateModified` on key pages; visible "Updated" only on websites/apps/seo/geo |

### Per-page check (all 30 files)
- Titles + meta descriptions: unique on every page (EN 38–62 chars, AR 41–58; metas 130–155). Only the two `booking.html` redirects have no meta (fine, `noindex`).
- H1: exactly 1 on every real page. Keyword in H1 on home, services, websites, apps, ai-agents, seo, geo (EN + AR). No keyword in H1 on agent pages / contact (title carries it; OK).
- Canonical: absolute, self-referencing on all pages. hreflang en/ar/x-default on all 13 indexable pairs. `work`, `careers` = `noindex` (correctly left out of sitemap and hreflang).
- OG (11 tags) + Twitter (4) on every real page; `og:locale` en_US / ar_KW; `og-image.png` exists.
- Arabic: `lang="ar" dir="rtl"`, real Gulf Arabic copy, own titles/metas/FAQ schema. Indexable.
- Images: no `<img>` in pages, so no alt issues.
- Internal links: all resolve **except favicons** (see #3).
- JS off: body visible, H1 visible, all text present (873 words on home EN, 724 AR). Loader + 3D classes are added only by JS, so non-JS crawlers (GPTBot, ClaudeBot, PerplexityBot, most AI fetchers) see everything. The `<noscript>` reveal fix is in.
- CLS: 0 on every page tested.

### Ranked issues + fixes (owner: websitebuilder, only after Bilal OKs — site is "final, bug fixes only")

| Rank | Issue | File | Fix |
|---|---|---|---|
| 1 | **Loader hides the whole page on every first visit → slow LCP.** `loader.js` adds `bk-loading` (body `visibility:hidden`) and waits for `load` + MIN 1400 ms + 750 ms exit. In test, reveal took 4.2–8.4 s with the 3D layer, 3.1 s with it blocked. LCP = the hero after reveal (5.7–8.3 s headless; real phones will be better but ≥ ~2.3 s floor by design). Google measures LCP on first visits, which is exactly when the loader runs. Googlebot's renderer also gets it every time (fresh sessionStorage) | `loader.js` (+ every `<script src="loader.js">`) | Best: remove the loader (delete the 2 tags in every page head). If Bilal wants to keep it: start the exit at `DOMContentLoaded`, not `load`; MIN ≤ 400 ms; MAX ≤ 1200 ms; skip it for bots: `if (/bot|crawl|spider|Google|Bing|GPT|Claude|Perplexity|facebookexternalhit/i.test(navigator.userAgent)) return;` at the top |
| 2 | **`bracket-3d.js` = 612 KB (156 KB gzip) on all 30 pages incl. 404s.** It is `defer` (not render-blocking) but its WebGL start-up blocks the main thread: it doubled the loader time in test → hurts LCP and INP on mid/low phones | all pages, `bracket-3d.js` | Load it only where it shows (home), only on `(hover:hover) and (pointer:fine)` desktops, after `load` + `requestIdleCallback`; skip when `prefers-reduced-motion` or `navigator.hardwareConcurrency <= 4`. Remove from 404s, contact, privacy |
| 3 | **Favicons 404 on every page** — `export/` folder still not in the site | all 30 `<link rel="icon">` / `apple-touch-icon` | Add `export/bracket-icon.svg`, `export/png/bracket-icon-32.png`, `export/png/bracket-icon-180.png`, or point to files that exist. Google shows the favicon next to results |
| 4 | **Name collision: "Bracket" ≠ unique.** Search for Bracket already returns Bracketworks (UAE, on DesignRush/GoodFirms/LinkedIn), "Brackets" (GoodFirms) and BracketzLab (Clutch). AI may merge or confuse entities | `index.html` + all JSON-LD `#org` | Add `"alternateName": ["Bracket Kuwait", "bracketkw", "براكت"]` (Bilal confirms Arabic spelling); use "Bracket Kuwait" as the listing name everywhere off-site; add GBP/LinkedIn/Clutch URLs to `sameAs` as soon as they exist |
| 5 | **Trust is thin** — no About page, no person, no reviews; Gmail address | new `about.html` + `ar/about.html` | About page: who Bracket is, Kuwait, founder name only if Bilal agrees, how work is checked before launch; AboutPage schema. Email on the launch domain once chosen (then update site, GBP, Instagram, listings together) |
| 6 | Fonts referenced but missing in this copy: only `archivo-latin-800/900` are in `fonts/`; Archivo 400–700, all IBM Plex Sans Arabic and JetBrains Mono woff2 files 404 → Arabic falls back to system font | `site.css` lines 2–16, `fonts/` | Check the Mac folder; if missing there too, add the woff2 files (or remove those `@font-face` lines). Preload the 1–2 hero fonts |
| 7 | `DOMAIN` placeholder in canonicals, hreflang, OG, schema, sitemap, robots, llms.txt | all | One find-and-replace at launch; then submit sitemap to GSC + Bing |
| 8 | Visible "Updated" date only on 4 pages | home, services, ai-agents + agent pages (EN + AR) | Add a small "Updated <date>" line to match `dateModified` |
| 9 | Agent pages have only 3 FAQs; contact H1 has no keyword | `*-agent.html`, `contact.html` (EN + AR) | Optional: 2 more real Qs per agent page; fine to leave |

Top 5 by impact: #1 loader, #2 3D weight, #3 favicons, #4 entity name, #5 About page.

### Already good (keep)
- robots.txt, sitemap.xml (alternates correct, every URL exists, noindex pages left out), llms.txt — all launch-ready apart from `DOMAIN`.
- Full Arabic twin of every page with proper RTL, hreflang both ways and its own schema.
- Valid schema on every page, FAQ schema matches visible text 1:1.
- Server-rendered HTML; AI crawlers that don't run JS get the full text.
- No prices, no invented stats/clients, no "#1 on Google", honest "no public projects yet".
- Security headers in `_headers` + `vercel.json` don't block JSON-LD (non-executing scripts).

### Due
Fixes #1–#3 before deploy (owner websitebuilder, after Bilal's OK). #4–#5 at launch week (PM → Bilal). Re-audit on the live URL right after deploy (GSC/Bing, PageSpeed Insights field + lab).
