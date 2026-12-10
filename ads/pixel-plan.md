# Meta Pixel + website tracking plan (ads agent, 30 Nov 2026)

For bracketkw.com (the final site; bug fixes only, so this is a small, approved add-on, not a redesign).
**Nothing here is done yet.** The ads agent never edits or deploys the website. Flow: Bilal says yes → PM gives the change to `websitebuilder` → `bracket-qa-all` (+ `bracket-hacker`) check it → `bracket-devops` deploys after Bilal's yes.

## Why
- Retargeting site visitors (warm/hot stages), and measuring which ads bring people who open service pages, tap WhatsApp/email/Instagram or send the contact form.
- Without it we can only retarget Instagram engagers and video viewers (which still works, see the funnel in `ads/bracket-ads-plan.md`).

## Bilal does these (I can't: they need his login and his acceptance of Meta's terms)
1. Events Manager (business.facebook.com/events_manager) → **Connect data sources → Web** → name it "Bracket website" → choose the **Bracket KW** business portfolio and ad account → **Meta Pixel** → "Install code manually" → copy the pixel ID and paste it in this run's chat (it's an ID, not a password; it is still kept out of this public repo).
2. Accept the Meta Business Tools terms there if Meta asks. That's his decision.
3. Later (optional): Conversions API needs a server and an access token. Not planned for a static site; skip for now.
4. Domain verification for bracketkw.com in Business settings → Brand safety → Domains (a DNS TXT record via `bracket-devops` after his yes). Useful for iOS event ranking.

## What websitebuilder adds (after his yes)
**1. Cookie consent banner (UK GDPR + PECR).** Required before any non-essential cookie or pixel fires for UK visitors.
- Plain banner, British English: "I use cookies to see which ads bring visitors to this site. Accept / Reject. [Privacy]". Reject is as easy as Accept. No pre-ticked boxes.
- The choice is stored (e.g. localStorage `consent=granted|denied`, 6 months), with a "Cookie settings" link in the footer to change it.
- Privacy page updated: Meta Pixel named, what it collects, how to opt out.
- Until "Accept": **no pixel script loads at all** (not just "not firing").

**2. Pixel base code, loaded only after Accept,** then these events:
| Event | When | Parameters |
|---|---|---|
| `PageView` | every page (on accept, and on each later page load) | – |
| `ViewContent` | service pages: websites, apps, AI agents (each), SEO, GEO, cafés, work/case study | `content_name` = page name, `content_category` = service |
| `Contact` | tap on WhatsApp link, `mailto:` link, Instagram link | `content_name` = whatsapp / email / instagram |
| `Lead` | contact form successfully sent (on the success state, not the button click) | `content_category` = the service chosen in the form |
- **No personal data in events**: no names, emails, phone numbers or form text, and no automatic advanced matching.
- `noscript` fallback image only after consent (or leave it out).

**3. QA checks (bracket-qa-all):** no Meta request before Accept (network tab); after Accept, the events show in Meta Pixel Helper / Events Manager "Test events"; Reject → nothing loads; the banner works on phones; no layout shift; Lighthouse is still fine.

## Audiences this unlocks (built by the ads agent in Ads Manager; they don't spend)
- Website: all visitors 30 days · service page viewers 30 days · `Contact`/`Lead` 30 days (exclude from cold) · contact-form leads 180 days (exclude: already talking).
- Lookalike (UK, 1%) from `Lead` + Instagram DM leads once there are 100+ people.
