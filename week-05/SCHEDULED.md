# Week 05: scheduled posts

Bilal said yes in chat (Sat 5 Dec 2026 22:31 Kuwait: "please schedule the seven reels"). Scheduled by the PM in Meta Business Suite on Sat 5 Dec ~23:40–00:55 Kuwait, after his Mac came back online. Every reel: Instagram @bracketkw + Bracket Kuwait Facebook page, 21:00 Kuwait (18:00 UK), caption from CAPTIONS.md (incl. "More: bracketkw.com"), own cover uploaded, location tag. Endings re-voiced on 5 Dec with "I can fix this for you." before the CTA (rule 10).

Business Suite applies the location to Facebook only; Instagram posts have no location tag unless edited after publishing (ask Bilal first).

| # | Date | Kuwait time | Reel | Platforms | Location (FB) | Status |
|---|---|---|---|---|---|---|
| 1 | Tue 8 Dec 2026 | 18:30 | 01-groomer-only-instagram | IG + FB | Manchester, United Kingdom | Scheduled |
| 2 | Wed 9 Dec 2026 | 18:30 | 02-bakery-wrong-hours | IG + FB | Manchester, United Kingdom | Scheduled |
| 3 | Thu 10 Dec 2026 | 18:30 | 03-dentist-not-in-ai | IG + FB | Manchester, United Kingdom | Scheduled |
| 4 | Fri 11 Dec 2026 | 18:30 | 04-takeaway-no-online-orders | IG + FB | Manchester, United Kingdom | Scheduled |
| 5 | Sat 12 Dec 2026 | 18:30 | 05-nails-no-show | IG + FB | Manchester United Kingdom (Manchester) | Scheduled |
| 6 | Sun 13 Dec 2026 | 18:30 | 06-cafe-stamp-card | IG + FB | Manchester, United Kingdom | Scheduled |
| 7 | Mon 14 Dec 2026 | 18:30 | 07-electrician-page-3 | IG + FB | Manchester United Kingdom (Manchester) | Scheduled |

Checked in the Business Suite Scheduled list: 14 rows (7 IG + 7 FB), all 18:30 on the right days, covers showing.

## YouTube Shorts (added 6 Dec 2026, PM, Bilal's standing approval)

Channel "Bracket" @bracketkw (bracketkw@gmail.com). All 7 reels uploaded as Shorts and scheduled public at 21:00 Kuwait (GMT+3) on the same days as Instagram/Facebook. Description = the Instagram caption ("or DM me" removed, "More: bracketkw.com" kept as plain text), Not made for kids. Checked in YouTube Studio → Shorts: 7 rows, all "Scheduled", Dec 8–14.

| # | Date | Kuwait time | Reel | Status |
|---|---|---|---|---|
| 1 | Tue 8 Dec | 18:30 | 01-groomer-only-instagram | Scheduled (youtube.com/shorts/2KNbR1nZcT4) |
| 2 | Wed 9 Dec | 18:30 | 02-bakery-wrong-hours | Scheduled |
| 3 | Thu 10 Dec | 18:30 | 03-dentist-not-in-ai | Scheduled |
| 4 | Fri 11 Dec | 18:30 | 04-takeaway-no-online-orders | Scheduled |
| 5 | Sat 12 Dec | 18:30 | 05-nails-no-show | Scheduled |
| 6 | Sun 13 Dec | 18:30 | 06-cafe-stamp-card | Scheduled |
| 7 | Mon 14 Dec | 18:30 | 07-electrician-page-3 | Scheduled |

- 7 Dec 2026 19:40 Kuwait (PM, Bilal: 'do it like the reels that did well'): all 7 moved from 18:30 to **21:00 Kuwait (18:00 UK)** on Instagram + Facebook (Business Suite, Reschedule) and YouTube Shorts (Studio). Verified: Business Suite Scheduled list shows 8–14 Dec 21:00 for all 14 posts; YouTube API shows publishAt 18:00Z for all 7.
- 8 Dec 2026 17:45 Kuwait (PM daily review): **Meta Graph API blocked** ("API access blocked", code 200 / subcode 5258005, every endpoint), so the 20:58 API task can't post. Reel 1 (01-groomer-only-instagram) **Instagram re-scheduled in Business Suite from its draft for today 21:00 Kuwait** (verified in Scheduled). schedule.json entry 1 set to post_via business_suite so the API task skips it (no double post). **Facebook page draft not scheduled**: the composer's Schedule button did nothing after 2 tries; left open in Bilal's Chrome with 8 Dec 21:00 + Manchester set. YouTube Short unchanged (scheduled). Reels 2–7 are still drafts waiting on the API.
- 8 Dec 2026 21:20 Kuwait (PM): the Business Suite schedule for reel 1 did not publish at 21:00 (Bilal saw it). Meta API working again (Bilal confirmed the developer account), so reel 1 (01-groomer-only-instagram) was **posted via the API at ~21:20**: Instagram https://www.instagram.com/reel/DgsoQxeSn5M/ and Facebook page (video_reels, post 122117513859540614). schedule.json entry 1 = posted. If the old Business Suite item shows "Failed", leave it; never re-publish it.
- 8 Dec 2026 22:10 Kuwait (PM, Bilal: "take it down and post a new one, this one is confusing"): groomer reel v2 (plain wording, no Instagram log-in step; week-05/01-groomer-v2.mp4) posted via API: Instagram https://www.instagram.com/reel/DgsuF7FT1ul/ , Facebook post 122117524197540614. Bilal archives the old IG reel (DgsoQxeSn5M) himself. Old FB reel (video 1683633096568957) still up until Bilal decides.
- 8 Dec 2026 22:20 Kuwait (PM, Bilal: "fix the reels now, no confusing reels"): reels 2, 3, 5, 6, 7 re-voiced and re-rendered with plain wording (pm/reports/2026-12-08-week05-clarity-fixes.md, applied now instead of daily); mp4s replaced (same file names), dentist cover updated. Instagram + Facebook post them via the API at 21:00 as planned. **YouTube Shorts 2–7 in Studio are still the OLD versions, and the live groomer Short is the old one**: replace in YouTube Studio when Chrome on the Mac is reachable (no YouTube API token in the private doc).
- 8 Dec 2026 22:30 Kuwait (PM, Bilal): reel 2 (Wed) rebuilt with a new story, a custom birthday cake ordered by message with no deposit, never collected; fix = order page that takes a deposit; CTA DEPOSIT; new caption + cover (file name kept 02-bakery-wrong-hours.mp4). Reel 5 (Sat) payoff now says the reminder text goes out by itself. YouTube Studio still has the old versions of reels 2–7.
- 9 Dec 2026 21:00 Kuwait (PM, daily API task): reel 2 (02-bakery-wrong-hours, DEPOSIT) **posted via the API**: Instagram https://www.instagram.com/reel/DgvK2TIAWtG/ , Facebook https://www.facebook.com/reel/2201415870454518/ (post 122117778021540614). Both confirmed live by the API. schedule.json entry 2 = posted.
- 10 Dec 2026 ~12:00 Kuwait (PM daily review): reel 3 (03-dentist-not-in-ai) mp4 + cover replaced (new hook "He lost three customers today. He never knew."); same file names, caption and CTA. The API task posts it at 21:00. YouTube Studio's Short for today was not touched; per the 8 Dec note it is an older version.
- 10 Dec 2026 21:00 Kuwait (PM, daily API task): reel 3 (03-dentist-not-in-ai, AI) **posted via the API**: Instagram https://www.instagram.com/reel/DgxvpKxvSuy/ , Facebook https://www.facebook.com/reel/1149762261310978/ (post 122118045225540614). Both confirmed live by the API. schedule.json entry 3 = posted.

## YouTube Shorts replaced with the current (fixed) files · 11 Dec 2026 18:10 Kuwait (PM, via YouTube API)
The Shorts scheduled on 6 Dec were the pre-fix versions. New uploads scheduled 21:00 Kuwait (18:00 UTC); the old uploads were set to Private (unscheduled, not deleted).
| Date | New Short (scheduled) | Old Short (now Private) |
|---|---|---|
| Fri 11 Dec (takeaway, rebuilt today) | https://youtube.com/shorts/RTEcC3j9_-Q | xMRVMca6klE |
| Sat 12 Dec (nails no-show) | https://youtube.com/shorts/j5MT5D-30Ls | ob9fejJYngw |
| Sun 13 Dec (café stamp card) | https://youtube.com/shorts/woOVZgMWGX0 | ICWq1CVfs_U |
| Mon 14 Dec (electrician page 3) | https://youtube.com/shorts/AuFNl9fr0Ok (rebuilt r59, brand black/red, scheduled 21:00; earlier uploads ZbKvyGCx8hw, lSYFmnsjv4Q, uCUreOfsGTA set to Private) | zv5P20WpRqA |
- 11 Dec 2026 21:00 Kuwait (PM, daily API task): reel 4 (04-takeaway-no-online-orders, ORDER) **posted via the API**: Instagram https://www.instagram.com/reel/Dg0UobIBgqt/ , Facebook https://www.facebook.com/reel/3366889283698559/ (post 122118345705540614). Both confirmed live by the API at 21:05. schedule.json entry 4 = posted.
- 12 Dec 2026 21:00 Kuwait (PM, daily API task): reel 5 (05-nails-no-show, REMIND) **posted via the API**: Instagram https://www.instagram.com/reel/Dg25bdYh-r5/ , Facebook https://www.facebook.com/reel/1425966322669676/ (post 122118617979540614). Both confirmed live by the API at 21:05. schedule.json entry 5 = posted.

- 13 Dec 2026 21:00 Kuwait (PM, daily API task): reel 6 (06-cafe-stamp-card, LOYAL) **posted via the API**: Instagram https://www.instagram.com/reel/Dg5eN_atYyh/ , Facebook https://www.facebook.com/reel/2071699916830953/ (post 122118859335540614). Both confirmed live by the API at 21:04. schedule.json entry 6 = posted.

- 14 Dec 2026 21:00 Kuwait (PM, daily API task): reel 7 (07-electrician-page-3, PAGE) **posted via the API**: Instagram https://www.instagram.com/reel/Dg8DBfaoyQy/ , Facebook https://www.facebook.com/reel/1475420474702942/ (post 122119085019540614). Both confirmed live by the API at 21:05. schedule.json entry 7 = posted.

## Extra (Bilal, Sun 13 Dec 2026 10:45: "make a reel for AI agents today, extra")
| # | Date | Kuwait / UK | File | Problem (research row) | CTA | Status |
|---|---|---|---|---|---|---|
| E1 | Sun 13 Dec | 23:30 / 20:30 | 08-extra-salon-ai-dm.mp4 (cover 08-extra-salon-ai-dm-cover.jpg) | Booking DMs left unanswered while working (row 58, research/uk-problems.md) | DEMO | built + frame-by-frame checked against Past mistakes 1–19; **posted 13 Dec 23:28 Kuwait via API**: IG https://www.instagram.com/reel/Dg5vHeIptg2/ · FB https://www.facebook.com/reel/4592656247684589/ (post 122118885147540614) · YouTube https://youtube.com/shorts/ZQMipeGsIPs |

Caption (E1):
Manchester salons, barbers and small businesses: how many booking messages did you miss today while you were working?

Hands full, phone buzzing, and by the time you reply they've booked somewhere else. An AI assistant can answer your Instagram DMs in seconds and book them in for you, day and night.

Comment DEMO and I'll show you it answering a message like yours. Free, no sales call. Or send us a DM and try it yourself.

More: bracketkw.com

#ManchesterSmallBusiness #ManchesterBusiness #UKSmallBusiness #SalonOwner
