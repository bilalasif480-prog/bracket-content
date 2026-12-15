# bracketkw.com: site health checks

Owned by `bracket-support` (scheduled check every two days, Bilal 13 Dec 2026). Read-only: nothing on the live site is changed here. Newest run at the top; keep the last 10 runs.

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
