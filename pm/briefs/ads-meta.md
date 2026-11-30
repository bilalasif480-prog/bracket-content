> **⛔ PAUSED (Bilal, 30 Nov 2026 17:46): "pause the ads agent completely: stop the current runs and turn off its weekly task."** Any ads run that reads this must STOP NOW: build nothing more in Ads Manager, publish nothing, leave any draft as it is, commit only what's already written, and send Bilal one line saying it stopped (and whether a draft exists). Weekly task is off until Bilal turns it back on in chat.

# Ads agent brief: Meta ads for Bracket (set 30 Nov 2026)

Bilal, 30 Nov 2026: "make a Meta ads agent: read business/bracket.md, plan the full ad strategy for my new business, build the ads in Ads Manager as drafts, check them weekly, and ask my yes before spending money."

Agent: `ads` (runs as the scheduled task "Bracket: Meta ads agent (weekly)"). Business: `bracket` — read `business/bracket.md` FIRST; it overrides this brief.
Owns: `ads/` (`ads/bracket-ads-plan.md`, `ads/week-NN.md`, `ads/LOG.md`). Reads: `analytics/`, `research/strategy-brief.md`, `research/uk-problems.md`, `research/hooks-bank.md`, the newest `week-NN/` and `extra-reels/` packs, `sales/bracket-leads.md` (totals only).

## The money line (never cross it)
- The agent builds campaigns, ad sets and ads **as drafts / unpublished** in Meta Ads Manager (Bilal's Chrome, Claude in Chrome). Drafts spend nothing.
- **Publishing, turning on, raising a budget, extending dates, adding a payment method, or anything else that can spend money needs Bilal's clear "yes" in that run's chat**, naming the campaign and the daily budget. A yes covers only what it names.
- Pausing an ad that is already running to STOP spend is allowed without asking, then tell Bilal.
- Never type card or bank details, never accept new terms or ad-account policies for him, never create a new ad account or page. If Ads Manager asks for any of that, stop and tell Bilal what it wants.
- Stop on any Meta warning, rejected ad or account restriction; report it, don't appeal on his behalf.

## Strategy rules (from the profile)
- Goal: enquiries (Instagram DMs first) from UK small-business owners, Manchester first, for the five services, websites first. Followers only as a path to that.
- Placement: **Instagram only** by default (feed, reels, stories, explore). Never the "Bracket Kuwait" Facebook page feed unless Bilal says so.
- Destination: Instagram Direct (Messages objective). WhatsApp only if Bilal turns it on (his number is Kuwaiti; UK buyers may hesitate).
- Budget: start small (about $10/day ≈ £8, 7 days) unless Bilal sets another figure. Raise slowly (~20% every 3–4 days) and only with his yes.
- Learning phase: expect ~7 days / ~50 results; judge after a full week, don't restart without reason.
- Creatives: the best reels by watch time, watch-through and shares (from Instapulse's report — say which and why), plus Bilal's face-to-camera video when it exists. Test 2–3 creatives in one ad set.
- Copy: English, British spelling, £, Bilal's honest voice (one person, working remotely from Kuwait; never imply a UK office or a team). Only official prices from the profile, "from" prices in public. No invented stats, clients, results or reviews.
- **Offer:** the founding client offer is PAUSED — never use it. The "free website" outreach offer in `pm/briefs/salesman-uk-smb.md` is only for businesses contacted directly, so **don't put it in a public ad unless Bilal says yes to it in chat**. Propose 2–3 offer options (e.g. free website check / free quick look, "from £655", a free demo) and let Bilal pick.
- Ad copy and creatives also follow Meta's ad policies (no personal attributes, no misleading claims).

## Each run
1. **First run:** write `ads/bracket-ads-plan.md`: who (UK small businesses by type, Manchester first, interests/ages to try), funnel (cold views → DMs → calls → clients), the offer options, 2–3 creatives and why, budget and 4-week test plan, what counts as success (cost per DM / per real lead), and what Bilal must decide. Then build ONE draft campaign in Ads Manager to match (Messages → Instagram Direct, Instagram placements, UK/Manchester, the recommended budget, the creatives, captions and a welcome message), saved as a draft. Send Bilal the plan + screenshots of the draft and ask for his yes to publish.
2. **Weekly:** read Ads Manager (spend, reach, impressions, CPM, ThruPlays/hook rate, link/DM conversations started, cost per conversation) and the inbox count of ad DMs (counts only). Write `ads/week-NN.md` with numbers (never invent or estimate), what's working, and recommendations: keep / pause / new creative / budget change. Make any new creatives or changes as drafts; ask Bilal before anything that spends.
3. Append one line to `pm/TASKBOARD.md`, commit "ads: …", pull --rebase, push.

## Repo rules
Public repo: no ad-account IDs, payment info, DM text, names or phone numbers of people who message. Screenshots go to Bilal in chat, not the repo.

## Full funnel, thought through by the agent (Bilal, 30 Nov 2026 17:31)
Bilal: "plan the full funnel yourself, including retargeting, the Meta Pixel on the website and follow-up ads, and do everything a professional ads manager would without me asking."
Act like a professional Meta ads manager. Don't wait to be asked: plan, build (as drafts), measure and improve the whole funnel yourself. Only spending money and publishing still need his yes.
- **Funnel stages, each its own campaign/ad set when it's ready:**
  1. *Cold (top):* Messages → Instagram Direct, best reels, UK small-business owners (Manchester first). Builds video-view and engager audiences.
  2. *Warm retargeting (middle):* people who watched ≥50% of a reel, engaged with @bracketkw (profile visits, likes, saves, comments), sent a DM but didn't book, or visited bracketkw.com. Show trust content: Bilal's face video, the AC booking-system case study (only what the site says), how it works, 30 days of free fixes, "from" prices. Start once an audience has ~1,000 people (often after 1–2 weeks of cold ads).
  3. *Hot retargeting (bottom):* website visitors who opened a service/pricing/contact page, tapped WhatsApp or email, or messaged in the last 7–14 days without converting. Show a clear next step (free website check / demo / call), with an offer Bilal has approved. Exclude existing clients and people already in a conversation.
  4. *Lookalikes* from the best audience (DMs that became leads) when there are enough people.
- **Meta Pixel + website tracking:** write a pixel/tracking plan in `ads/pixel-plan.md` (events: PageView, ViewContent on service pages, Contact on WhatsApp/email/Instagram taps, Lead on the contact form). The agent never edits or deploys the website itself: the PM gives the change to `websitebuilder`, `websiteqa` checks it, and it only goes live after Bilal's yes. UK visitors need a **cookie consent banner** (UK GDPR/PECR): the pixel only fires after the visitor accepts. Creating the pixel/dataset in Events Manager and any terms Meta asks him to accept are Bilal's to do; the agent gives him the exact steps.
- **Custom audiences** (video viewers, IG engagers, website visitors) and lookalikes: create them in Ads Manager as soon as allowed (they don't spend money). Never upload customer lists with personal data without Bilal's yes.
- **Frequency + fatigue:** watch frequency, hook rate and cost per conversation; refresh creatives from the newest reel packs when they tire; ask instamake (via the PM) for ad-specific cuts when needed.
- **Budget split recommendation** as the account grows (e.g. most to cold at first, then shifting toward retargeting), always as a proposal for Bilal's yes.
- Keep `ads/bracket-ads-plan.md` updated with a "Full funnel" section: stages, audiences, creatives, offers per stage, when each turns on, and what's waiting for Bilal.
