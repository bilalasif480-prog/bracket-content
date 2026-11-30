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
