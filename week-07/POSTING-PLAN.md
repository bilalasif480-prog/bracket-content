# Week 07 posting plan (Tue 22 – Mon 28 Dec 2026)

Made by instamake (PM weekly run, Fri 18 Dec 2026, 19:37 Kuwait). **Status: approved and scheduled by the PM** under Bilal's standing approval (8 Dec 2026: "say yes to everything yourself"). No boosts, no spend.

**New plan (Bilal, 18 Dec 2026: "fewer, better reels" + "remake the winners"):** 4 reels a week, Tue/Thu/Sat/Mon at **21:00 Kuwait (18:00 UK)** on Instagram + the Bracket Facebook page (Meta API, daily task) + YouTube Shorts (scheduled by API, publishAt 18:00 UTC). 2 of the 4 are **winner remakes**. Plus 2 carousels at **13:00 Kuwait (10:00 UK)**, Instagram + Facebook.

## Order and why
- Mon 21 Dec (week-06) is the plumber missed-calls reel (replies topic), so **Tue 22 can't be a remake** (rule 9: no two reels in a row on the same problem). Remakes go Thu 24 and Mon 28: not back to back, not the same business type as each other or the 3 reels before each.
- **Rule 9 check** (last 7 before this week: SITE 15, FORM 16, MOBILE 17, REVIEWS 18, GIFT 19, MAP 20, REPLY 21). The two new problems, PAY and PRICE, are on neither that list nor each other's.
- **Business types in order:** (Sat 19 salon, Sun 20 bike shop, Mon 21 plumber) → window cleaner · dog groomer · garage · personal trainer. Never the same type twice in a row.
- **Changed from the Instapulse plan:** garage moved from Tue to Sat and window cleaner from Sat to Tue, so the Tue reel isn't a second "trade with busy hands" story right after Mon's plumber. The garage CTA is PRICE. No price figure appears anywhere (reel rule 1): the turn and the fix show "Price shown ✓" chips, never a number.

| # | Day | Kuwait / UK | File | Type | Service | Problem (research sheet rows) | Hook at 0.0 s (on screen + voice) | Turn at ~6.1 s (shown happening) | Fix working by itself | CTA | Music | End card |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Tue 22 Dec | 21:00 / 18:00 | 01-window-cleaner-unpaid-jobs.mp4 | new (rule 9) | AI agent (pay link + reminders) | Jobs done, not paid; no easy way to pay (rows 72, 61; admin by AI agent rows 21, 78) | Eight jobs this week. Paid for three. (7 words; his round sheet fills window by window, "UNPAID" 1→5, "Later!" from each door) | no cash on them: pockets turned out, weeks flip, the "Pay window cleaner!" note slides behind the fridge | after each job a pay link goes out by itself, "Paid ✓", the round goes 3 → 8 of 8 paid | PAY | piano 9701 | red, side |
| 2 | Thu 24 Dec | 21:00 / 18:00 | 02-dog-groomer-christmas-no-shows.mp4 | **WINNER REMAKE** (12 Dec nails no-shows) | AI agent (reminders + waiting list) | No-shows (rows 73, 60, 29) | Christmas Eve. Three dogs never came. (6; clock runs 9:00 → 11:30, each slot on her board stamped NO SHOW, "No-shows today" 1→3, she watches the door) | no reminder: the owner is wrapping presents, dog asleep, to-do list without the groomer | the day before, a reminder asks "Reply YES"; a cancelled slot goes to the waiting list and is filled; all 3 slots green | REMIND | ambient 9702 | peach, up |
| 3 | Sat 26 Dec | 21:00 / 18:00 | 03-garage-no-prices.mp4 | new (rule 9) | Website (prices + booking) | Prices hard to find / no online booking (rows 70, 71) | Six drivers wanted a price. All six went elsewhere. (9; cars slow outside his garage, "Price? ✕", drive off, "Drivers lost today" 1→6) | down the road the price is right there: "Price shown ✓" rows, one tap books Tue 9:00 | his page shows each job's price + Book; bookings land 1→6 while he's under a car | PRICE | lofi 9703 | paper, circle |
| 4 | Mon 28 Dec | 21:00 / 18:00 | 04-personal-trainer-11pm.mp4 | **WINNER REMAKE** (5 Dec "11 pm") | AI agent (instant reply + booking) | New-year enquiries at night go unanswered (rows 75, 79) | 11 p.m. Five new clients. All missed. (7; he sleeps, his bedside phone lights up, five enquiries float up the wall, "Missed tonight" 1→5) | 7 a.m. he replies; "already joined somewhere else" comes back five times | at 23:04 an instant reply answers and books a free first session; "Booked while he slept" 1→5 | REPLY | piano 9704 | dark, side |

| # | Day | Kuwait / UK | Carousel | Slides | Problem (rows) | Slide 1 hook | CTA |
|---|---|---|---|---|---|---|---|
| C1 | Tue 22 Dec | 13:00 / 10:00 | carousels/closed-for-christmas | 7 (hook, 5 tips, CTA) | Bookings while closed (rows 68, 15, 29, 60, 77) | You close on the 24th. Customers don't stop booking. | BOOK |
| C2 | Thu 24 Dec | 13:00 / 10:00 | carousels/january-messages | 7 (hook, 5 tips, CTA) | Missed new-customer messages (rows 75, 76, 77, 79, 80) | January: everyone wants to start. Who answers them first? | REPLY |
Slides are 1080x1350 PNG; JPG copies sit next to them because Instagram's API only accepts JPEG (schedule.json `slides` points to the JPGs). No stats anywhere.

## The first 2 seconds (compared side by side with the winners)
The winners' openings (4 Dec salon, 5 Dec "11 pm", 12 Dec nails) share one thing: a **simple, still scene with one owner, one thing that repeats** (buzz, message, clock), **a big headline fully visible from frame 0**, and the loss counting up before 1 s. The week-06 flops opened busier (20 small faces, many people crossing). So every week-07 opening is one owner, big and worried (asleep for the 11 pm remake, as in the winner), one repeating action and one counter of what they lose, with the headline on screen from frame 0. The first count changes at 0.15 s (window cleaner), 0.35 s (groomer), 0.3 s (garage) and 0.3 s (trainer).

## Checks done (Past mistakes 1–26, No-shortcuts 1–5, motion/sound brief)
- Every reel watched at every 0.5 s (35 frames each, `_engine/qa/grid_r7N.png`, not committed) plus extra frames around each beat; fixes made during the build: hook headlines wrapping to 3 lines (r71, r72), counter chips with label/number overlapping and sitting in the caption zone (r72, r73), door numbers on the unpaid slips not matching the round sheet (r71, item 22), message cards and the "No reminder" pill over faces (r72, r74), cars overlapping in the garage hook (r73), empty gaps inside the fix phones (r71, r72, r74, item 23).
- End card shows the reel's own "Comment WORD" (item 1), four different looks (red side, peach up, paper circle, dark side) none matching the reel before it (item 20). Voice says "I can fix this for you." at 12.75 s, then the CTA from ~14.07 s over the end card; voice ends 16.7–16.9 s; reels 17.4 s; music fades (item 5, rule 10).
- First lines 6–9 words, a counted loss today, something moving from frame 0 (items 2, 10). Counts are what the owner loses: unpaid jobs, no-shows, drivers/jobs, clients (item 25). Owner worried in the first 6 s (item 26), smiling only once the fix works.
- Every on-screen number matches the voice: 8 jobs / 3 paid / 5 unpaid → 8 of 8; 3 no-shows, 4 turned away; 6 drivers, 6 jobs; 5 clients (items 18, 22). Brand colours only, plus green for done/paid (item 21). No clinic, no brand name as the hook (item 19). No price, no "WAIT…", generic names only ("Your Garage", "Garage Down The Road", door numbers, dog names) (item 6).
- The owner can't do the fix alone in two minutes: automatic pay links and reminders, reminders with a waiting list, prices with online booking, an instant reply that books (item 14). Shown happening, not a box saying it (item 15). Research rows above (item 16); "Used in" filled in the sheet.
- Motion and sound brief: eased slide-ins and drops (no popping from nothing), wind-up before cars pull away and thumbs tap, settle on heads and the A-board, staggered cards, one light spot and one slow camera per beat with headlines and counters drawn outside the camera; director sound kit cues per visible move (`cues/r7N-sfx.json`, 1.8–2.2 sounds a second), loudest hit on the final loss, music hushed 9.75–10.3 s before the fix.

## Alt text
1. Illustration: a window cleaner up a ladder works house after house while his round sheet fills with "later"; then a pay link goes out by itself after each job and his round shows 8 of 8 paid.
2. Illustration: on Christmas Eve a dog groomer waits with a towel while three bookings are stamped "no show"; then a reminder goes out the day before and every slot is confirmed or filled.
3. Illustration: cars slow outside a garage, the drivers look for a price, find none and drive on; then his page shows prices with a Book button and bookings arrive while he works.
4. Illustration: a personal trainer sleeps while five new-client messages light up his phone at 11 p.m.; then an instant reply books each one a free first session while he sleeps.
- C1: A seven-slide guide to five ways to keep taking bookings while you're closed over Christmas.
- C2: A seven-slide guide to five ways not to miss new customers' messages in the January rush.

Engine: `_engine/` (week-06 engine + `r71.js`–`r74.js`, `covers7.js`, `carousels7.js`, `cues/r7N.json`, `cues/r7N-sfx.json`). Render steps: `_engine/README.md`.
