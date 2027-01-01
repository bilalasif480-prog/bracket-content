# bracketkw.com: site health checks

Owned by `bracket-support` (scheduled check every two days, Bilal 13 Dec 2026). Read-only: nothing on the live site is changed here. Newest run at the top; keep the last 10 runs.

---

## Run 2027-01-01 (Fri, 15:44 Kuwait)

**Verdict: PASS, nothing broken.** No site problems. The 3 small notes are still open (none breaks anything). Good news: **Google now has 29 pages indexed (was 24)**, and GA4 shows **1 key event (enquiry) in the last 7 days**, the first one since checks began: the "Message sent" page was viewed once (visitors this week were from India and Kuwait, so it may be a real lead or a test by Bilal; check the hello@ inbox).

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Search Console + GA4, read-only, own tab, closed after); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap incl. /ai-agent/, + /thanks) | PASS | All 200 at 390 and 1366. Load 0.18–0.82 s; homepage 1.7 s at 390, 1.1 s at 1366 |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS (old cosmetic note 1) | Screenshots looked at: homepage, /services, /contact (with form error state) at 1366; homepage, open mobile menu, AI demo reply at 390. All fine apart from note 1 |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken on any page after scrolling |
| Console errors | PASS | 0 on every page, both widths. One aborted `blob:` request on /work at 390 (the old harmless video note, nothing visible) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 42 unique internal links, all 200 |
| Mobile menu | PASS | Opens (aria-expanded true) and closes (false) at 390 |
| HTTPS certificate | PASS | Newest public certificate for bracketkw.com + *.bracketkw.com (Cert Spotter logs, Let's Encrypt): 26 Nov 2026 to 24 Feb 2027, **54 days left**, not revoked. (The cloud's own proxy shows its own short certificate; ignored) |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP, HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered with the demo salon's hours (Tue–Fri 10am–6pm, Sat 9am–4pm, closed Sun/Mon) and offered a booking; chat-demo.php 200; no console errors |
| Contact form endpoint | PASS | In the page, a bad email + empty fields is stopped in the browser (name, email, "What do you need?" and message marked invalid, nothing sent). Direct call with a bad email, empty fields and a normal fill time: HTTP 422 "Please add your name." Calls with a wrong fill time got the silent fake OK (bot trap, as designed). No real enquiry or email sent |
| Content vs business/bracket.md | PASS (old notes 2, 3) | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile. Only number on the site is +965 6775 8182; old number on no page. No "studio/agency/software house", no founding offer, no placeholder text |

### Notes (not broken, still open)
1. **Cosmetic, from 17 Dec: floating 3D bracket pieces drift over text on desktop (1366)**: still over the homepage intro ("My AI agents…") and the /contact headline. Still readable. Suggest keeping the pieces out of the text column (needs Bilal's yes).
2. **From 15 Dec: header menu still has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact), while the homepage leads with AI agents. Suggest adding "AI agents" first.
3. **From 27 Dec: /services intro still says "My main service is websites for UK small businesses…"** while the homepage and profile lead with AI agents. Suggest rewording to lead with AI agents (needs Bilal's yes).
4. **New: 1 enquiry (GA4 key event) in the last 7 days.** Check the hello@bracketkw.com inbox and answer it if it's a real lead.

### Numbers
| | Last 7 days | Last 28 days | Change since 29 Dec |
|---|---|---|---|
| Google clicks | 0 | 0 | 28 d: 1 → 0 (the old click dropped out) |
| Google impressions | 11 | 72 | 7 d: 12 → 11, 28 d: same |
| Average position | 11.3 | 34.3 | |
| Pages indexed | 29 | | 24 → 29; not indexed 12 (6 redirects, 3 noindex on purpose, 2 canonical alternates, 1 "Discovered, not indexed"; was 5) |
| GA4 active users | 2 (India 1, Kuwait 1) | 8 | same |
| GA4 views | 7 | 63 | |
| GA4 sessions by source | Organic Search 3, Direct 1 | | |
| Enquiries (key events) | **1** | 1 | 0 → 1 |

Top Google queries (28 d): "online reservations for cafés" 16 impressions, "online café bookings" 5, "ai assistant for booking on instagram" 4, "which sites should i get listed on to show up in chatgpt answers?" 3. GA4 only counts people who press Accept.

---

## Run 2026-12-31 (Thu, 14:01 Kuwait)

**Verdict: PASS, nothing broken.** No site problems. The 3 small notes from last time are still open (none of them breaks anything). **Numbers skipped, Mac offline** (Claude in Chrome could not be reached, so Search Console and GA4 were not read this run; last numbers are in the 29 Dec run below).

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap incl. /ai-agent/, + /thanks) | PASS | All 200 at 390 and 1366. Load 0.21–0.89 s; homepage 1.5 s, /ai-agent/ 1.4 s at 390 |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS (old cosmetic note 1) | 14 screenshots looked at (homepage, /services, /cafes, /ai-agent/, /articles, /contact at 1366; /services, /cafes, /articles, /contact, homepage at 390; open mobile menu; AI demo reply; contact form error state), all fine apart from note 1 |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken on any page after scrolling |
| Console errors | PASS | 0 on every page, both widths. One aborted `blob:` request on /work at 390 (the old harmless video note, nothing visible) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 42 unique internal links, all 200 |
| Mobile menu | PASS | Opens (aria-expanded true) and closes (false) at 390 |
| HTTPS certificate | PASS | Newest public certificate for bracketkw.com + *.bracketkw.com (Cert Spotter logs): 26 Nov 2026 to 24 Feb 2027, **55 days left**, not revoked |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP (frame-ancestors 'none'), HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered with the demo salon's hours (Tue–Fri 10am–6pm, Sat 9am–4pm, closed Sun/Mon) and offered a booking; chat-demo.php 200; no console errors |
| Contact form endpoint | PASS | In the page, a bad email + empty fields is stopped in the browser (name, email, "What do you need?" and message marked invalid, nothing sent). Direct call with a bad email, empty fields and a normal fill time: HTTP 422 "Please add your name." No real enquiry or email sent |
| Content vs business/bracket.md | PASS (old notes 2, 3) | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile. Only number on the site is +965 6775 8182; old number on no page. No "studio/agency/software house", no KD/$, no placeholder text |

### Notes (not broken, still open)
1. **Cosmetic, from 17 Dec: floating 3D bracket pieces drift over text on desktop (1366)**: still on /cafes, /articles, /services and the homepage intro (pieces over a few words). Still readable. Suggest keeping the pieces out of the text column (needs Bilal's yes).
2. **From 15 Dec: header menu still has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact), while the homepage leads with AI agents. Suggest adding "AI agents" first.
3. **From 27 Dec: /services intro still says "My main service is websites for UK small businesses…"** while the homepage and profile lead with AI agents. Suggest rewording to lead with AI agents (needs Bilal's yes).

### Numbers
Skipped this run: Mac offline (Chrome extension not reachable). Last numbers (29 Dec run): Google 7 days 0 clicks, 12 impressions; 24 pages indexed; GA4 22–28 Dec 2 users; 0 enquiries.

---

## Run 2026-12-29 (Tue, 10:23 Kuwait)

**Verdict: PASS, nothing broken.** No site problems. The 3 small notes from last time are still open (none of them breaks anything). Good news from Google: **24 pages are now indexed (was 13)**, including all the articles and /ai-agent/. Visits are still very low (GA4 22–28 Dec: 2 users, 1 of them in Kuwait) and still 0 enquiries.

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Search Console + GA4, read-only, own tab, closed after); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap incl. /ai-agent/, + /thanks) | PASS | All 200 at 390 and 1366. Load 0.18–0.87 s; homepage 1.8 s |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS (old cosmetic note 1) | 15 screenshots looked at (homepage, /services, /cafes, /ai-agent/, /articles, /contact at 390 and 1366; open mobile menu; AI demo reply; contact form error state), 15 of 15 fine apart from note 1 |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken on any page after scrolling |
| Console errors | PASS | 0 on every page, both widths. One aborted `blob:` request on /work at 390 (the old harmless video note, nothing visible) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 41 unique internal links, all 200 |
| Mobile menu | PASS | Opens (aria-expanded true) and closes (false) at 390 |
| HTTPS certificate | PASS | Newest public certificate for bracketkw.com + *.bracketkw.com (Cert Spotter logs): 26 Nov 2026 to 24 Feb 2027, **57 days left** |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP (frame-ancestors 'none'), HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered with the demo salon's hours (Tue–Fri 10am–6pm, Sat 9am–4pm, closed Sun/Mon) and offered a booking; chat-demo.php 200; no console errors |
| Contact form endpoint | PASS | In the page, a bad email + empty fields is stopped in the browser (name, email, "What do you need?" and message marked invalid, nothing sent). Direct call with a bad email, empty fields and a normal fill time: HTTP 422 "Please add your name." A call with no fill time got the silent fake OK (bot trap, as designed). No real enquiry or email sent |
| Content vs business/bracket.md | PASS (old notes 2, 3) | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile (£28 on /ai-agent/ is the made-up demo salon's manicure). Only number on the site is +965 6775 8182; old number on no page. No "studio/agency/software house", no KD/$, no placeholder text |

### Notes (not broken, still open)
1. **Cosmetic, from 17 Dec: floating 3D bracket pieces drift over text on desktop (1366)**: still on /cafes, /articles and /services (pieces over headline and intro words). Still readable. Suggest keeping the pieces out of the text column (needs Bilal's yes).
2. **From 15 Dec: header menu still has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact), while the homepage leads with AI agents. Suggest adding "AI agents" first.
3. **From 27 Dec: /services intro still says "My main service is websites for UK small businesses…"** while the homepage and profile lead with AI agents. Suggest rewording to lead with AI agents (needs Bilal's yes).
4. **Watch: very few visits.** GA4 22–28 Dec: 2 active users (1 Kuwait, likely Bilal; 1 US), 4 sessions (Organic Search 3, Organic Social 1), 6 views (/ 3, /websites 2, /services 1), 0 enquiries. 28 days: 41 sessions (Organic Search 30, Direct 7, Organic Social 4), 0 enquiries. GA4 only counts people who press Accept.
5. **Google indexing improved: 24 indexed (was 13)**; 17 not indexed: 6 redirects, 3 noindex on purpose, 2 alternate pages with a canonical (fine), 5 "Discovered, currently not indexed" (/about, /contact, /services, /terms, /where-we-work; was 16), 1 "Crawled, currently not indexed". Articles and /ai-agent/ are no longer in the not-indexed lists. Optional: ask Google to index /services and /about with URL Inspection.

### Numbers
| | Last 7 days | Last 28 days | Change since 27 Dec |
|---|---|---|---|
| Google clicks | 0 | 1 ("bracket") | same |
| Google impressions | 12 | 72 | 7 d: 14 → 12, 28 d: 68 → 72 |
| Average position | 6.1 | 34.4 | 7 d: 24.8 → 6.1 (few impressions, so it jumps), 28 d: 35.9 → 34.4 |
| Top queries | "identify cafe online" 1, "determine cafe online" 1 | "online reservations for cafés" 16, "online café bookings" 5, "bracket" 4 (1 click), "ai assistant for booking on instagram" 4, "which sites should i get listed on to show up in chatgpt answers?" 3, "appear in chatgpt search uk" 2 | |
| Pages indexed | 24 | | 13 → 24 |
| GA4 active users (22–28 Dec) | 2 (Kuwait 1, US 1) | | 2 → 2 |
| GA4 sessions by source | Organic Search 3, Organic Social 1 | 41 (Organic Search 30, Direct 7, Organic Social 4) | |
| GA4 views | 6 | | 5 → 6 |
| Enquiries (key events) | 0 | 0 | same |

Search Console data runs to about 27 Dec (Google's normal 2-day delay).

---

## Run 2026-12-27 (Sun, 10:23 Kuwait)

**Verdict: PASS, nothing broken.** No site problems. The new WhatsApp number (+965 6775 8182) is live on /contact and /about and the old number is gone from every page. The 2 old small notes are still open, plus 1 new small wording note. Visits are still very low (GA4 20–26 Dec: 2 users, 1 of them in Kuwait) and still 0 enquiries.

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Search Console + GA4, read-only, own tab, closed after); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap incl. /ai-agent/, + /thanks) | PASS | All 200 at 390 and 1366. Load 0.19–0.94 s; homepage 1.5–1.8 s; /contact 1.1 s at 390 |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS (old cosmetic note 1) | 21 screenshots looked at (homepage, /services, /cafes, /ai-agent/, /articles, /contact at 390 and 1366; open mobile menu; AI demo reply; contact form error state; loader timing shots), 21 of 21 fine apart from note 1. 4 shots caught the intro loader (dark "[ BRACKET ]" screen) or the headline still animating in; timed separately: the loader clears 2.7–3.4 s after the page opens, as designed, then the page shows normally |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken on any page after scrolling |
| Console errors | PASS | 0 on every page, both widths. One aborted `blob:` request on /work at 390 (the old harmless video/canvas note, nothing visible) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 42 unique internal links, all 200 |
| Mobile menu | PASS | Opens (aria-expanded true) and closes (false) at 390 |
| HTTPS certificate | PASS | Newest public certificate for bracketkw.com + *.bracketkw.com (Cert Spotter logs): 26 Nov 2026 to 24 Feb 2027, **59 days left** |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP (frame-ancestors 'none'), HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered with the demo salon's hours (Tue–Fri 10am–6pm, Sat 9am–4pm, closed Sun/Mon) and offered a booking; chat-demo.php 200; no console errors |
| Contact form endpoint | PASS | In the page, a bad email + empty fields is stopped in the browser (name, email, "What do you need?" and message marked invalid, nothing sent). Direct call with a bad email, empty message and normal fill time: HTTP 422 "Please check your email address." No real enquiry or email sent |
| Content vs business/bracket.md | PASS (new minor note 3) | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile. New number +965 6775 8182 on /contact and /about (wa.me/96567758182); old 9949 4186 on no page. No "studio/agency/software house", no KD/$, no placeholder text |

### Notes (not broken, still open)
1. **Cosmetic, from 17 Dec: floating 3D bracket pieces drift over text on desktop (1366)**: still on /cafes (pieces over "booking" and "ordering" in the headline). Still readable. Suggest keeping the pieces out of the text column (needs Bilal's yes).
2. **From 15 Dec: header menu still has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact), while the homepage leads with AI agents. Suggest adding "AI agents" first.
3. **New, minor wording: /services intro still says "My main service is websites for UK small businesses"** (seen at 390, same text at 1366), while the homepage and business/bracket.md lead with AI agents since 13 Dec. Suggest: "My main service is AI agents that answer your customers on Instagram, WhatsApp and your website. I also build websites…" (needs Bilal's yes).
4. **Watch: very few visits.** GA4 20–26 Dec: 2 active users (1 Kuwait, likely Bilal; 1 US), 3 sessions (Organic Search 2, Organic Social 1), 5 views (/ 3, /services 1, /websites 1), 0 enquiries. GA4 only counts people who press Accept, so real visits are higher.
5. Google indexing: 13 indexed (same), 16 "Discovered, currently not indexed" (same), 6 redirects (same), 3 noindex on purpose.

### Numbers
| | Last 7 days | Last 28 days | Change since 25 Dec |
|---|---|---|---|
| Google clicks | 0 | 1 ("bracket") | 28 d: 2 → 1 (an old click dropped out of the window) |
| Google impressions | 14 | 68 | 7 d: 21 → 14, 28 d: 68 → 68 |
| Average position | 24.8 | 35.9 | 7 d: 26.9 → 24.8, 28 d: 36.0 → 35.9 |
| Top queries (7 d) | "online reservations for cafés" 4, "identify cafe online" 1, "determine cafe online" 1 | 28 d: "online reservations for cafés" 16, "online café bookings" 5, "ai assistant for booking on instagram" 4, "bracket" 4 (1 click) | |
| GA4 active users (20–26 Dec) | 2 (Kuwait 1, US 1) | | 1 → 2 |
| GA4 sessions by source | Organic Search 2, Organic Social 1 | | first Organic Search sessions in GA4 |
| GA4 views | 5 | | |
| Enquiries (key events) | 0 | | same |

Search Console data runs to 25 Dec (Google's normal 2-day delay).

---

## Run 2026-12-25 (Fri, 12:10 Kuwait)

**Verdict: PASS, nothing broken.** No new site problems. The 2 small notes are still open. Visits are still very low (GA4: 1 visitor, US, in 18–24 Dec) and still 0 enquiries. Google impressions dipped this week (34 → 21) but the average position improved (37.8 → 26.9).

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Search Console + GA4, read-only, own tab, closed after); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap incl. /ai-agent/, + /thanks) | PASS | All 200 at 390 and 1366. Load 0.23–0.93 s; homepage 1.4–2.2 s; /contact 1.9 s at 1366 |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS (old cosmetic note 1) | 35 screenshots looked at (homepage, /cafes, /ai-agent/, /contact at 390 and 1366, 4 screens each; open mobile menu; AI demo reply; contact form error state), 35 of 35 fine apart from note 1 |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken on any page after scrolling |
| Console errors | PASS | 0 on every page, both widths. One aborted `blob:` request on /work at 390 (the old harmless video/canvas note, nothing visible) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 42 unique internal links, all 200 |
| Mobile menu | PASS | Opens (aria-expanded true) and closes (false) at 390 |
| HTTPS certificate | PASS | Newest public certificate for bracketkw.com + *.bracketkw.com (Cert Spotter logs): 26 Nov 2026 to 24 Feb 2027, **61 days left** |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP (frame-ancestors 'none'), HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered with the demo salon's hours (Tue–Fri 10am–6pm, Sat 9am–4pm, closed Sun/Mon) and offered a booking; chat-demo.php 200; no console errors |
| Contact form endpoint | PASS | In the page, a bad email + empty fields is stopped in the browser (email and "What do you need?" outlined red, nothing sent). Direct JSON call with a bad email, empty message and normal fill time: HTTP 422 "Please check your email address." No real enquiry or email sent |
| Content vs business/bracket.md | PASS | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile. No "studio/agency/software house", no KD/$, no placeholder text |

### Notes (not broken, still open)
1. **Cosmetic, from 17 Dec: floating 3D bracket pieces drift over text on desktop (1366)**: still on /cafes (pieces over "booking" and "ordering" in the headline). Still readable. Suggest keeping the pieces out of the text column (needs Bilal's yes).
2. **From 15 Dec: header menu still has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact), while the homepage leads with AI agents. Suggest adding "AI agents" first.
3. **Watch: very few visits.** GA4 18–24 Dec: 1 user (US), 1 session from Organic Social, 3 events, 0 engaged sessions. GA4 only counts people who press Accept, so real visits are higher.
4. Google indexing: 13 indexed (same), 16 "Discovered, currently not indexed" (same), redirects 5 → 6, 3 noindex on purpose.

### Numbers
| | Last 7 days | Last 28 days | Change since 23 Dec |
|---|---|---|---|
| Google clicks | 0 | 2 (both "bracket") | same |
| Google impressions | 21 | 68 | 7 d: 34 → 21, 28 d: 65 → 68 |
| Average position | 26.9 | 36.0 | 7 d: 37.8 → 26.9, 28 d: 37.5 → 36.0 |
| Top queries (7 d) | "online reservations for cafés" 6, "identify cafe online" 1, "which sites should i get listed on to show up in chatgpt answers?" 1 | | |
| GA4 active users (18–24 Dec) | 1 (US) | | 1 → 1 |
| GA4 sessions by source | Organic Social 1 | | same |
| Enquiries (key events) | 0 | | same |

Search Console data runs to 23 Dec (Google's normal 2-day delay).

---

## Run 2026-12-23 (Wed, 10:23 Kuwait)

**Verdict: PASS, nothing broken.** No new site problems. The 2 small notes are still open. Visits are still very low (GA4: 1 visitor this week) and still 0 enquiries.

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Search Console + GA4, read-only, own tab, closed after); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap incl. /ai-agent/, + /thanks) | PASS | All 200 at 390 and 1366. Load 0.13–0.45 s; homepage 1.4–1.8 s |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS (old cosmetic note 1) | 37 screenshots looked at (homepage 390 + 1366 scrolled screen by screen, /cafes 1366, /articles 390, plus full-page homepage and /ai-agent/ at 1366), 37 of 37 fine apart from note 1. Full-page shots show empty boxes where sections fade in on scroll; scrolled screen-by-screen shots show them filled, so it's the shot method, not the site |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken on any page after scrolling |
| Console errors | PASS | 0 on every page, both widths. One aborted `blob:` request on /work at 390 (the old harmless video/canvas note, not an error, nothing visible) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 42 unique internal links, all 200 |
| Mobile menu | PASS | Opens (aria-expanded true) and closes (false) at 390 |
| HTTPS certificate | PASS | Newest public certificate for bracketkw.com + *.bracketkw.com (certificate logs, Cert Spotter): 26 Nov 2026 to 24 Feb 2027, **63 days left**. preview.bracketkw.com has its own (to 13 Feb / 15 Mar 2027) |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP with frame-ancestors 'none', HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered with the demo salon's hours (Tue–Fri 10am–6pm, Sat 9am–4pm, closed Sun/Mon) and offered a booking; chat-demo.php 200; no console errors |
| Contact form endpoint | PASS | Invalid entry (bad email, empty message, normal fill time): JSON call rejected with HTTP 422 "Please check your email address." No real enquiry or email sent |
| Content vs business/bracket.md | PASS | Headline "Your business, answering itself.", AI agents first. Bracket prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile. £28 on /ai-agent/ is the made-up demo salon's gel manicure in the looping sample chat (labelled "made-up business"), not a Bracket price. No "studio/agency/software house", no founding offer, no KD/$, no placeholder text |

### Notes (not broken, still open)
1. **Cosmetic, from 17 Dec: floating 3D bracket pieces drift over text on desktop (1366)**: still on /cafes (pieces over "booking" and "ordering" in the headline and over the first paragraph). Still readable. Suggest keeping the pieces out of the text column (needs Bilal's yes).
2. **From 15 Dec: header menu still has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact), while the homepage leads with AI agents. Suggest adding "AI agents" first.
3. **Watch: very few visits.** GA4 16–22 Dec: 1 user (US, Boardman, Oregon, which is a data-centre location, so likely not a real customer), 1 view, from a Facebook link. GA4 only counts people who press Accept, so real visits are higher; Microsoft Clarity may show more.
4. Google indexing unchanged: 13 indexed, 16 "Discovered, currently not indexed", 5 redirects, 3 noindex on purpose.

### Numbers
| | Last 7 days | Last 28 days | Change since 21 Dec |
|---|---|---|---|
| Google clicks | 0 | 2 (both "bracket") | same |
| Google impressions | 34 | 65 | 7 d: 36 → 34, 28 d: 58 → 65 |
| Average position | 37.8 | 37.5 | 7 d: 37.0 → 37.8, 28 d: 38.3 → 37.5 |
| Top queries (7 d) | "online reservations for cafés" 7, "online café bookings" 5, "which sites should i get listed on to show up in chatgpt answers?" 3, "appear in chatgpt search uk" 1, "ai assistant for booking on instagram" 1 | | |
| GA4 active users (16–22 Dec) | 1 (US) | | 2 → 1 |
| GA4 views | 1 (AI agents homepage) | | 2 → 1 |
| Sessions by source | Organic Social (facebook.com) 1 | | 2 → 1 |
| Enquiries (key events) | 0 | | same |

Search Console data runs to 21 Dec (Google's normal 2-day delay).

---

## Run 2026-12-21 (Mon, 15:20 Kuwait)

**Verdict: PASS, nothing broken.** No new site problems. The 2 small notes are still open. One thing to watch: Google Analytics counted far fewer visits this week (2 views, was 30); the tracking itself was checked and works.

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Search Console + GA4, read-only, own tab, closed after); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap + /thanks) | PASS | All 200 at 390 and 1366. Load 0.23–1.03 s; homepage 1.4–1.9 s |
| Horizontal overflow | PASS | 0 px on every page, both widths (also /careers) |
| Clipped / overlapping text | PASS (old cosmetic note 1) | 15 screenshots looked at (6 pages x 2 widths + careers, open mobile menu, AI demo reply), 15 of 15 fine apart from note 1 |
| One H1 per page | PASS | Exactly 1 on all 30 (and /careers) |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken on any page after scrolling |
| Console errors | PASS | 0 on every page, both widths; 0 failed requests |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 42 unique internal links, all 200 (incl. /careers, which is noindex and not in the sitemap, on purpose) |
| Mobile menu | PASS | Opens (aria-expanded true) and closes (false) at 390 |
| HTTPS certificate | PASS | Newest public certificate for bracketkw.com + *.bracketkw.com (certificate logs): 26 Nov 2026 to 24 Feb 2027, **65 days left**. The cloud proxy re-signs HTTPS, so the served certificate itself can't be read from here |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP with frame-ancestors 'none' (now also allows Microsoft Clarity), HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered with the demo salon's hours (Tue–Fri 10–6, Sat 9–4, closed Sun/Mon) and offered a booking; chat-demo.php 200; no console errors |
| Contact form endpoint | PASS | Invalid entry (bad email, empty message, normal fill time): JSON call rejected with HTTP 422 "Please check your email address."; plain form post redirects to /contact?form=error. A post with no fill time gets the silent fake OK (bot trap), as designed. No real enquiry or email sent |
| Analytics after cookie consent | PASS | Nothing loads before Accept; after Accept, GA4 (collect call sent) and Microsoft Clarity both load. Clarity is named in the cookie banner and the privacy page |
| Content vs business/bracket.md | PASS | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile. No "studio/agency/software house", no founding offer, no KD/$, no placeholder text |

### Notes (not broken, still open)
1. **Cosmetic, from 17 Dec: floating 3D bracket pieces drift over text on desktop (1366)**: still seen on /cafes (piece over "booking" in the headline and over the first paragraph) and /websites (paragraph). Still readable. Suggest keeping the pieces out of the text column (needs Bilal's yes).
2. **From 15 Dec: header menu still has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact), while the homepage leads with AI agents. Suggest adding "AI agents" first.
3. **Watch: GA4 visits fell sharply** (14–20 Dec: 2 users, 2 views, vs 30 views the week before). Tracking was tested and works after Accept, so it's fewer visits and/or fewer people pressing Accept since the banner now also names Microsoft Clarity. Search Console impressions went up, so Google traffic itself didn't drop. Microsoft Clarity's own dashboard may show more.
4. Google indexing unchanged: 13 indexed, 16 "Discovered, currently not indexed", 5 redirects (was 4), 3 noindex on purpose.

### Numbers
| | Last 7 days | Last 28 days | Change since 19 Dec |
|---|---|---|---|
| Google clicks | 0 | 2 (both "bracket") | same |
| Google impressions | 36 | 58 | 7 d: 31 → 36, 28 d: 52 → 58 |
| Average position | 37.0 | 38.3 | 7 d: 36.1 → 37.0 |
| Top queries (7 d) | "online reservations for cafés" 5, "online café bookings" 5, "ai assistant for booking on instagram" 4, "which sites should i get listed on to show up in chatgpt answers?" 3, "appear in chatgpt search uk" 1 | | |
| GA4 active users (14–20 Dec) | 2 (Kuwait 1, US 1) | | 3 → 2 |
| GA4 views | 2 (AI agents homepage 1, Articles 1) | | 30 → 2 |
| Sessions by source | Organic Search 1, Organic Social (Facebook) 1 | | 10 → 2 |
| Enquiries (key events) | 0 | | same |

Search Console data runs to 19 Dec (Google's normal 2-day delay). GA4 only counts visitors who press Accept on the cookie banner, so real visits are higher.

---

## Run 2026-12-19 (Sat, 10:23 Kuwait)

**Verdict: PASS, nothing broken.** No new problems. The 2 small notes from last run are still open. Search impressions up a little; still 0 enquiries.

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Search Console + GA4, read-only, own tab, closed after); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap + /thanks) | PASS | All 200 at 390 and 1366. Load 0.24–0.95 s; homepage 1.4–1.9 s |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS (old cosmetic note 1) | 18 screenshots looked at (7 pages x 2 widths + 4 retakes after the page loader finished), 18 of 18 fine apart from note 1. First shots of /contact and /cafes caught the black "BRACKET" loader mid-fade; retaken after 6 s, both fine |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken on any page after scrolling (lazy images loaded) |
| Console errors | PASS | 0 on every page, both widths; 0 failed requests (the old /work `blob:` note didn't show this time) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 41 unique internal links, all 200 |
| Mobile menu | PASS | Opens (aria-expanded true, visible) and closes (false) at 390 |
| HTTPS certificate | PASS (expiry NOT TESTED) | Valid. The cloud proxy re-signs HTTPS and crt.sh didn't answer, so the real expiry date couldn't be read. cPanel AutoSSL normally renews by itself |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP with frame-ancestors 'none', HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered with the demo salon's hours (Tue–Fri 10–6, Sat 9–4) and offered a booking; no console errors |
| Contact form endpoint | PASS | Invalid entry (bad email, empty message): JSON call rejected with HTTP 422 "Please check your email address."; plain form post redirects to /contact?form=error. No real enquiry or email sent |
| Content vs business/bracket.md | PASS | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile. No "studio/agency", no founding offer, no KD/$, no placeholder text (one automated "nan" hit was inside the word "unanswered") |

### Notes (not broken, still open)
1. **Cosmetic, from 17 Dec: floating 3D bracket pieces drift over text on desktop (1366)**: homepage under the headline ("My AI agents reply…"), and the same kind of thing on /websites and /cafes (pieces cross the headline and first paragraph). Still readable. Suggest keeping the floating pieces out of the text column or behind it (needs Bilal's yes).
2. **From 15 Dec: header menu still has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact), while the homepage leads with AI agents. Suggest adding "AI agents" first.
3. Google indexing unchanged since 17 Dec: 13 indexed (incl. /ai-agent/ and the AI-agent articles), 16 "Discovered, currently not indexed", 4 redirects, 3 noindex on purpose.

### Numbers
| | Last 7 days | Last 28 days | Change since 17 Dec |
|---|---|---|---|
| Google clicks | 0 | 2 (both "bracket") | same |
| Google impressions | 31 | 52 | 7 d: 27 → 31, 28 d: 41 → 52 |
| Average position | 36.1 | 38.5 | 7 d: 41.1 → 36.1 (better) |
| Top queries (7 d) | "online café bookings" 5, "ai assistant for booking on instagram" 4, "which sites should i get listed on to show up in chatgpt answers?" 2, "online reservations for cafés" 2, "appear in chatgpt search uk" 1 | | |
| GA4 active users (12–18 Dec) | 3 (UK 1, Kuwait 1, US 1) | | 3 → 3 |
| GA4 views | 30 (top: AI agents page 7, /ai-agent/ demo 5, Articles 4) | | 32 → 30 |
| Sessions by source | Organic Search 8, Organic Social 1, Direct 1 | | 14 → 10 |
| Enquiries (key events) | 0 | | same |

GA4 only counts visitors who press Accept on the cookie banner, so real visits are higher.

---

## Run 2026-12-17 (Thu, 10:23 Kuwait)

**Verdict: PASS, nothing broken.** 1 new small note (cosmetic), 1 old note still open, Google indexing much better.

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between requests, each page loaded once per viewport (390 px phone, 1366 px desktop), each unique internal link fetched once. No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Search Console + GA4, read-only, own tab, closed after); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap + /thanks) | PASS | All 200 at 390 and 1366. Load 0.15–0.8 s; homepage 1.1–1.8 s, /contact ~1 s |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS (1 cosmetic note) | Automated flags were all on purpose: screen-reader-only "about …" link text, the scrolling ticker, the chat input's hidden label and the form's hidden spam-trap field. 14 screenshots looked at (7 pages x 2 widths), 14 of 14 fine apart from note 1 below |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30; /thanks is noindex (on purpose) |
| Images (incl. /media/articles/*.webp) | PASS | 0 broken. bilal.jpg on the homepage is lazy and loads when scrolled to |
| Console errors | PASS | 0 on every page, both widths (same harmless aborted video `blob:` on /work at 390 as last run) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine) |
| Internal links / buttons | PASS | 42 unique internal links, all 200 |
| Mobile menu | PASS | Opens (aria-expanded true, visible) and closes (false, hidden) at 390 |
| HTTPS certificate | PASS (expiry NOT TESTED) | Valid. The cloud proxy re-signs HTTPS and crt.sh didn't answer, so the real expiry date couldn't be read. cPanel AutoSSL normally renews by itself |
| http → https | PASS | 301 to https |
| Security headers | PASS | CSP (frame-ancestors 'none'; now also allows Microsoft Clarity, which the cookie banner and /privacy both explain), HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy |
| robots.txt + sitemap.xml | PASS | Both 200; sitemap has 29 URLs |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered in 2.4 s with the demo salon's hours, no console errors |
| Contact form endpoint | PASS | Invalid entry (bad email, empty message) rejected: HTTP 422 "Please check your email address." No real enquiry or email sent |
| Content vs business/bracket.md | PASS | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875, £109, £3,995, £325, £215, £490 all match the profile. No "studio/agency", no founding offer, no KD/$, no placeholder text. The Instagram DM article answers "Can it reply to comments?" honestly (it's about DMs only) |

### Notes (not broken)
1. **NEW, cosmetic: homepage desktop (1366), a floating grey 3D bracket piece drifts over the line "My AI agents reply on Instagram…"** under the headline. Still readable, it moves away, but for a second it sits on the text. Same kind of thing on /websites ("phones first"). Suggest: keep the floating pieces out of the text column or behind it (needs Bilal's yes).
2. **Still open from 15 Dec: header menu has no "AI agents" item** (Websites, Services, How I work, Work, Articles, Contact). Suggest adding "AI agents" first.
3. Better news: Google now indexes 13 pages (was 9), including /ai-agent/ and the 3 AI-agent articles (crawled 13–14 Dec). 16 still "Discovered, currently not indexed", 4 redirects, 3 noindex on purpose.

### Numbers
| | Last 7 days | Last 28 days | Change since 15 Dec |
|---|---|---|---|
| Google clicks | 0 | 2 (both "bracket") | same |
| Google impressions | 27 | 41 | 7 d: 13 → 27, 28 d: 22 → 41 |
| Average position | 41.1 | 36.9 | 7 d: 60.4 → 41.1 (better) |
| Top queries (7 d) | "online reservations for cafés" 5, "ai assistant for booking on instagram" 4, "appear in chatgpt search uk" 2, "online café bookings" 2 | | new: Instagram AI query |
| GA4 active users (10–16 Dec) | 3 (UK 1, India 1, Kuwait 1) | | 5 → 3 |
| GA4 views | 32 (top: Manchester websites page 6, AI agents 6, /ai-agent/ demo 5, Articles 4) | | 41 → 32 |
| Sessions by source | Organic Search 12, Direct 1, Organic Social 1 | | |
| Enquiries (generate_lead / key events) | 0 | | same |

GA4 only counts visitors who press Accept on the cookie banner, so real visits are higher.

---

## Run 2026-12-15 (Tue, 10:23 Kuwait), first run

**Verdict: PASS, nothing broken.** 2 small notes, no fixes needed today.

How it was checked: cloud only (Playwright Chromium + curl), 4+ s between page loads, each page loaded once per viewport (390 px phone, 1366 px desktop). No firewall block, no 403/406/429. Numbers read in Chrome on Bilal's Mac (Google Search Console + GA4, read-only); bracketkw.com was never opened in Chrome.

| Area | Result | Notes |
|---|---|---|
| Pages up (30: 29 in sitemap + /thanks) | PASS | All 200 at 390 and 1366. Load (to `load` event) 0.2–1.5 s; homepage 1.3–2.5 s on first visit (3D/loader) |
| Horizontal overflow | PASS | 0 px on every page, both widths |
| Clipped / overlapping text | PASS | Automated scan flagged only the cookie banner (fixed, sits over content until Accept/Reject, as designed) and inline links wrapping inside paragraphs. Spot screenshots of home, /customer-agent, /cafes, /seo (390) and /websites (1366) looked clean |
| One H1 per page | PASS | Exactly 1 on all 30 |
| Title + meta description | PASS | Present on all 30 |
| Images (incl. /media/articles/*.webp) | PASS | All load. Photo of Bilal on the homepage and the `fx/*-m.webp` images are lazy, they load when scrolled to (checked) |
| Console errors | PASS | 0 on every page, both widths. One aborted `blob:` request on /work at 390 (video blob being swapped; harmless) |
| JSON-LD | PASS | Parses on all 29 sitemap pages; /thanks has none (fine, it's a thank-you page) |
| Internal links / buttons | PASS | 42 unique internal links, all 200 (incl. all 9 `contact?service=` buttons, /careers, /demo-cafe, /demo/cafe/) |
| Mobile menu | PASS | Opens (aria-expanded true, menu visible) and closes (false, hidden) at 390 |
| Cookie banner | PASS | Reject closes it on a phone |
| HTTPS certificate | PASS (expiry NOT TESTED) | Valid (the cloud's proxy accepts it). The cloud proxy re-signs HTTPS, so the real expiry date can't be read from here. cPanel AutoSSL normally renews by itself |
| http → https | PASS | 301 to https://bracketkw.com/ |
| Security headers | PASS | CSP (incl. frame-ancestors 'none'), HSTS 1 year + subdomains, nosniff, X-Frame-Options DENY, Referrer-Policy, Permissions-Policy, COOP/CORP all present |
| robots.txt + sitemap.xml | PASS | Both 200; robots allows search + AI crawlers, blocks send.php/chat.php/chat-demo.php |
| AI agent demo (/ai-agent/) | PASS | "What are your opening hours?" answered in 2.3 s with the demo salon's hours |
| Contact form endpoint | PASS | Invalid entry (bad email, empty message) rejected: HTTP 422 "Please check your email address." Too-fast bot entries get a silent fake OK (time trap). No real enquiry or email sent |
| Content vs business/bracket.md | PASS | Headline "Your business, answering itself.", AI agents first. Prices on site £655, £43, £875 + £109, £3,995, £325, £215, £490 all match the profile. No founding offer, no "studio/agency", no comments claim for the Instagram agent, no placeholder text, no US spelling found, no KD/$ |

### Notes (not broken)
1. **Header menu has no "AI agents" item** (both widths): it shows Websites, Services, How I work, Work, Articles, Contact. AI agents lead the homepage since 13 Dec, but from the menu they're one click deeper (Services). Suggest: add "AI agents" as the first menu item (needs Bilal's yes).
2. **Google hasn't indexed the new pages yet**: Search Console (last update 11 Dec) shows 9 indexed pages: /, /cafes, /privacy, /work, /geo, /how-we-work, /customer-agent and 2 articles (show-up-in-chatgpt-uk, do-i-need-a-website-instagram-business). /ai-agent/ and the 3 new AI-agent articles (added 13 Dec) aren't indexed yet; 16 pages "Discovered, currently not indexed". Normal for a new site; optional: "Request indexing" for /ai-agent/ and the 3 new articles in URL inspection. The 3 noindex pages are /careers, /demo/cafe/ and /demo/cafe/admin (on purpose).
3. GA4 still shows views on old `/dev/...` paths in the last 7 days; /dev/ is now 404 with noindex, so nothing to do.

### Numbers
| | Last 7 days | Last 28 days | Change since last run |
|---|---|---|---|
| Google clicks | 0 | 2 (both "bracket") | first run |
| Google impressions | 13 | 22 | first run |
| Average position | 60.4 | 40.5 | first run |
| Top queries (7 d) | "online reservations for cafés" 9 impr, "bracket cafe" 1, "appear in chatgpt search uk" 1 | | |
| GA4 users (8–14 Dec) | 5 (Kuwait 2, UK 1, India 1, US 1) | | first run |
| GA4 views | 41 (top: / 15, /services 4, /websites 3, /ai-agent/ 2) | | |
| Sessions by source | Organic Search 14, Direct 2, Organic Social 2 | | |
| Enquiries (generate_lead) | 0 | | |

GA4 only counts visitors who press Accept on the cookie banner, so real visits are higher.
