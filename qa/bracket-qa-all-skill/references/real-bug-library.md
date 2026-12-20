# Real bug library (from Bilal's own QA work, Dec 2026)

Bilal asked (20 Dec 2026): learn from the bugs he found and reported by hand on real apps and their admin
panels (a property rental marketplace, a telemedicine app, a fitness/coach booking app, and events,
tickets and CMS websites), and test every build this way from now on. All 668 messages of that QA chat
were read line by line. Each line below is a test to run, then (in brackets) the real bug that taught it.

How Bilal tests, in one paragraph: he never stops at the happy path. He goes forward and back, stops
halfway and comes back later, refreshes mid-flow, does things twice and in a different order, changes
his mind, switches language, kills or minimises the app, uses two phones at once (both sides of a flow),
tries brand-new empty accounts, checks every number against every other screen, and compares the app with
the website, the admin panel, the design file and the written spec. Do the same.

## 1. Forms and validation
- Leave a required field empty, press Next: error shows. Fill it, press Next again: it moves on. Try Save & Exit after the error too. (Error state stuck, Next blocked.)
- Submit with required fields empty (name, email, postcode): blocked with a clear message. (Orders placed with no name or email.)
- The error message names the field that's missing, and matches the form it's on. (Popup gave no field name; "passwords don't match" shown on a form with no confirm field.)
- Errors only appear after the user acts, never on page load. (Profile opened empty with "field is required" everywhere.)
- Clear a saved value, press Next, go Back: the field is really empty, and tapping a field never wipes its value. (Deleted value came back; value vanished on tap.)
- A toggle that opens sub-fields makes those sub-fields required. (Pool toggle on, fields blank, Next still allowed.)
- Rules that depend on another choice work for every choice: country-specific fields (UK postcode), then re-test a valid value after the fix. (Postcode check was added, then valid postcodes were blocked.)
- Number limits: type 0, the max (100), max+1, decimals. (100 couldn't be entered in a percentage field.)
- Cross-field date rules: publish date <= start <= end, ticket sales window inside the event dates. (Publish and sales dates allowed after the event ended; rule too strict the other way, sales couldn't open before the event started.)
- Password rules shown and enforced: 8+ characters, upper, lower, number, special, not the same as the email; say which rule failed.
- Each auth error has its own message: unknown account, wrong password, weak password, email already registered, inactive account. (One generic "An error occurred" for everything.)
- Validation and uniqueness checks ignore disabled, deleted and draft records. (A disabled event still blocked the venue time slot.)
- Treat spaces-only as empty.
- Edit a saved value, save, leave, come back: still there; and after saving you land on the item's own page. (Days field reset to 0; admin category not saved; host sent to the list, not the unit.)
- Pickers keep their value when focus moves. (Country code reset to Kuwait after tapping another field.)
- Locked fields say why and how to change them. (Phone number locked after sign-up with no explanation.)
- Read every button and label for typos in English and Arabic. ("Activat".)

## 2. Multi-step flows, drafts and uploads
- Save as draft at every step, reopen: every field on every step is still filled, and Save & Exit always works for a draft. (Room & Features empty after reopening a draft, then Save & Exit blocked.)
- Walk every step of Add AND Edit, for every type and sub-type, forward and Back. (Edit skipped the Pool step for one chalet type; the step order didn't follow the design.)
- After submitting, the item's status updates everywhere. (Submitted unit still said "Completion of adding the unit".)
- Edit something from a summary page: you come back to the summary.
- Upload for the 2nd and 3rd item in one session, not just the first. (2nd car photo failed.)
- Return to an upload step after it was saved: the already-uploaded file counts as filled. Switch option type, go Previous/Next, reopen the draft, delete and re-upload. (Green tick plus "This field is required".)
- Uploaded files go to the right record and show readable names. (A payment-error screenshot became a car photo; raw UUID file names.)
- Anything created inside another flow also appears in its own section. (Car added during booking missing from My Garage.)
- An "add more" button stays until the required count is reached. (Choose-from-garage vanished at 2 of 3 cars.)
- When a parent choice changes, the choices that depend on it reset or re-check. (Old dates stayed selected after changing the unit; ticket count kept 2 after switching to a type with a limit of 1.)

## 3. Sign-up, login, OTP, password and accounts
- Sign up, reach OTP, refresh or leave without the code, sign up again with the same email: it works. (Account saved before OTP verification.)
- Delete the account, sign up again with the same email: it works. (Soft-deleted account blocked the email; admin showed no user.)
- "Email already used" never appears for an email nobody has.
- A valid OTP passes on every OTP screen, and the code arrives by SMS and WhatsApp.
- After OTP succeeds: logged in, on the agreed page (My Profile), the form keeps its data. (Sent to Sign in; fields empty after OTP.)
- OTP resend timer: same value on web and app, label matches its format, restarts after Send again, after editing the number, and after leaving and returning. (90 s on web, ~10 min on the app, "09:36 seconds".)
- Forgot password and change password: afterwards log in with the new password (and the old one fails). The reset link works once only, then expires, also by time. (Reset left the user "inactive"; the link worked twice.)
- Logged-in pages never show logged-out actions. (Change Password opened Forgot Password and "Back to sign in".)
- Login keeps the language the user chose, both ways. (Arabic to English, and English to Arabic, after login.)
- Logged out or visitor mode, then an action that needs login, or a deep link: after login, continue that exact action or page, not Home.
- Social sign-in (Apple, Google): new and existing user, Hide My Email and Share My Email, dev and production builds. (Apple sign-in failed.)
- Run the main flows with a brand-new, empty account, not only a full test account. (New user tapping "Join as a host" froze, then crashed.)
- Identity verification (Kuwait Mobile ID / PACI): from every entry point; returning from the other app actually completes; verified data (Civil ID) fills in; with the ID app missing, show a QR code to scan on another phone; deleting a verified record never gives a 500. Reproduce with a 2nd new account to show it isn't one account.

## 4. Arabic (RTL), language and content
- Walk every main flow in Arabic, not just the home page.
- Layout mirrors correctly (buttons on the right side, dropdowns open the right way), and the content is Arabic too. (Patient info stayed English.)
- Mixed Arabic + dates/numbers read in the right order; prefer Arabic month names. ("Dec - 3 Dec 1 من".)
- Stay LTR inside Arabic: OTP boxes, phone, card and ID numbers, times.
- Notifications, emails and pushes arrive in the user's chosen language. (Approval push in Arabic for an English user.)
- Bilingual CMS: fill one language and leave the other empty, in both directions. Content blocks hide on the empty language's site; short labels and filters may fall back for display only; saving never copies one language into the other field. (Arabic text was copied into the empty English field on publish.)

## 5. Money, payments, vouchers and stock
- Cancel a payment (KNET or card), wait the hold time: seats, slots and stock are released. (Seats held 20+ min.)
- A 100% voucher gives 0. (Still charged 1 KD.)
- Every price on every screen agrees: per night, before/after discount, fees, total, pay now, due later, the invoice, the admin summary. (Fees 10 with total 0 and no discount line; 4.75 vs 5 before discount; edit screen 137.2 vs payment screen 140.)
- KWD has 3 decimals: never round to the whole dinar. Test totals where a percentage gives a fraction. (50% deposit of 35 showed 18, not 17.500.)
- Pay Now is never more than the Total; deposits and splits recalculate after a code, offer or wallet changes the total. (Pay Now 18 vs Total 17.5.)
- Offer and discount rules at their boundaries: the day before, the last day, the day after; min-1, min, max, max+1 nights. Know if the rule uses the stay date or the booking date. (2-5 night discount on 1 night; "before 6 Nov" applied on 7 Nov.)
- Stacking: check against the spec whether a campaign offer and a coupon may combine; shown % vs real % off.
- Coupons: same coupon again on the same item, on another item, by another user; after a cancelled or unpaid booking; on the 2nd payment of a split/partial booking. (One-use-per-unit was hard-coded; "already used" on the 2nd payment of the same booking.)
- Modify or extend a paid booking: the already-paid amount is clearly deducted, and discounts, commission and payout recalculate, or the rule is confirmed. (Promos frozen at the old price.)
- Each role sees its own amounts: guest invoice, host invoice and payout, platform commission, admin summary. The seller's payout is never cut by platform-funded promos; 0% commission shows 0. Sales lists, invoices and totals match, or are clearly labelled gross vs net, as the spec says. (Host invoice showed the guest total; a sale was missing from Total Sales.)
- Stock and capacity: on every side (staff and customer), at every step, and checked again at payment. Item goes out of stock after it's in the cart. Two users buy the last one at the same time on two devices: one wins, the other gets a clear "full" message before paying. (Capacity 1: both paid, one got nothing.)
- Limits: the plus button stops at the limit with "only N left"; switching to a type with a lower limit re-checks the count; selection order doesn't matter; the count is right after deselect and reselect.
- Payment methods: every method and combination (wallet + card or KNET) on every booking type (instant and needs-approval). A refund on decline. A wallet with a low balance: the toggle resets if the payment is cancelled.
- Checkout back-and-forth: apply a code or wallet, press back, return, change your mind. The code can still be removed, payment methods still show, and the toggle state matches the amounts. (Three separate bugs from this one flow.)
- Cart: removing one item never removes another; the checkout rules match what's in the cart (products only, packages only, mixed). (Skip medicine removed the referral too; shopping order hit a therapist-session check.)
- Free credits and entitlements (free follow-up, vouchers) come back when the request is cancelled by either side or never picked up; paid ones get refund plus compensation. Write down the rule (per user, per provider, per order).
- Hard-coded fallbacks never show. ("Max per customer: 256" when the admin field was blank.)

## 6. Time, status and automatic jobs
- Things that should change by themselves do: auto-accept, auto-cancel on payment timeout, expired offers inactive, scheduled publish going live, past events not bookable and off the home page. Countdowns stop once the date passes.
- Settings really take effect. (Review period set to 1 min, the booking showed 30 min.)
- Status tabs list every item of that status; items leave Pending and Upcoming when they change. (A pending reservation was missing from the Pending tab.)
- Calendars: browse back to past dates and forward; the end date of a range is included; multi-day events show every day; weekday-only rules apply on the live calendar; selections highlight as you tap and keep the highlight after a validation error; ranges across two months; time zone Kuwait UTC+3.
- Bookings show everywhere the user's schedule appears (daily classes, my bookings, the provider's side).
- Two sessions or bookings at once: only the real active one is "in progress". Buttons that no longer make sense disappear: no Cancel or Reschedule after start, no Cancel after check-in or inside the no-cancel window. The policy text and the buttons agree.
- Overlapping dates: a range that covers booked dates is blocked. (25-31 over a booked 27-29.)
- Capacity checks with empty, half-full and full. ("Package is full" when it wasn't.)
- Drafts and incomplete items never appear in operational lists (occupancy, availability, calendar).
- Repeat reminders: how many times, and when they stop. Ask the PM if it isn't written down.

## 7. Both sides of every flow, live
- Use two devices: act on one side and watch the other with the screen open. It updates live without leaving or refreshing. (Guest page didn't update when the host rejected.)
- After every action, go Back and check every list and widget that shows that item, on both sides. (Cancelled visit still in Upcoming; favourite red on details, white on the list.)
- The same list filters the same way everywhere; deleted items stay hidden in history too.
- One action makes one record. (Referral twice in the cart.)
- Session end events reach both sides. (Doctor got the end popup, patient stuck.)
- Timers stay right when the user opens other screens (camera, gallery) mid-session.
- Dual-role users: a push for the role you're NOT in opens the right page and switches role. (Blank screen.)
- Web and app: the same search, filters, timers and rules give the same results; chat between web and mobile updates read ticks and unread marks. ("Bilal" found on the app, not the website.)
- Admin vs app: every field in the admin exists in the app form; every option the admin turned off is hidden or disabled in the app; every new admin item appears on the site. (Roof fields missing in the app; a Packages tab active with no packages, then an error; a new CMS category not shown.)

## 8. Notifications, chat and emails
- Every automatic event sends both the in-app message and the push, to everyone it concerns, with real text (never just "Notification"): auto-cancel, new review, new message, approval, new post to approve.
- Every notification opens its exact page, and that page has the actions (Approve/Decline). ("Not Found"; no buttons; "See details" did nothing.)
- Push timing: arrives in seconds, not minutes.
- Chat push matrix: app minimised from inside the chat, from another page, locked, closed; in both directions. App open on another screen: an in-app banner and unread badge. Messages list live: new chat to the top, bold, unread dot; read ticks update.
- Unread/read icons change on open and stay after restart.
- Sounds: ringtones stop on open, dismiss, answer, cancel or timeout, and never ring during an active call.
- First launch, and the first launch after an update: the notification prompt asks once, Continue goes to the system prompt and then the right screen.
- Emails: open every email each role receives. The right fields (location, not an admin URL), no admin links to customers, a working QR code or ticket that actually scans as valid (and an expired one fails), and the Arabic version.

## 9. App lifecycle, gestures and navigation
- Kill the app mid-flow (checked in, mid-call, mid-payment) and reopen: safe and clear. Decide the rule if it's a product decision (stay checked in, prompt on reopen, timeout or heartbeat).
- No endless spinners or black screens at the end of long flows; check the next launch for a crash report. Note how often an intermittent bug happens.
- Minimise during a video call: the video keeps going (picture-in-picture, like WhatsApp).
- Return from another app (payment gateway, ID app, store) and the flow continues.
- iOS swipe-back on every page; the back arrow stays reachable on long pages (sticky header).
- Every sheet and popup closes by swipe down, tap outside, X and Back; the drag handle sits at the top and works.
- Pinch zoom in and out, double-tap, pan in image viewers, galleries and maps.
- The bottom nav highlights the right tab; only the current menu item looks active; hover affects one item only, and clicking a hover menu doesn't lock it.
- After long flows (call + purchase), the home screen and nav bar look normal.
- Collapsing headers on scroll behave the same on every main tab, with no back arrow on a main tab.

## 10. Layout, content and design
- Compare with the design file screen by screen, scrolled to the bottom, in every view mode (list, grid, map).
- Nothing clipped or overlapping: cards, chips, tags, prices, names, column headings, badges and numbers, the last card in a list, a button against its text. Test long names, 1-3 tags, small phones, and Arabic.
- Images in a list share one size; each item shows its own image.
- Sticky bottom bars look the same on every step of a flow, with and without a home bar or notch; no empty gap after the last button.
- Lists and carousels with 1, 2, 3 and many items. (A ticker with 3 items was uneven; a card with many dates broke.)
- Sort orders: nearest first, newest first by publish date, "featured only", recurring events once; curated sections ("best") need a written rule.
- Empty states everywhere: no results, no conditions, no history. Never a blank area.
- No placeholder text; icons have the right colour (and in dark mode) and the right meaning. (Arrival and departure arrows were swapped.)
- Small actions (favourite, switching options) feel instant, with no full-page loader.
- Tap every button, card, row and tab edge to edge, and every item on account and settings pages. (Card opened a black page while its Details button worked; only part of a tab was tappable.)
- Every dropdown opens and has options; every search box searches; every filter value works alone and in combinations that return nothing.
- Rich-text editor: bullets, tables and images look right on the live page.
- Raw technical errors never reach users. (An error key, UUID and field names in a popup; also a security leak.)

## 11. After every fix or deploy
- Re-run the flows that already passed, payment methods first. (Wallet worked in the morning, broke after an update.)
- When a validation fix lands, re-test the valid case too.
- Check every entry point of a shared feature, not only the one in the ticket.

## When something isn't clearly a bug
- Open the spec or SRS section first and quote it. (The spec said sales and profit are different numbers, so "5 vs 4.75" was a labelling bug, not a maths bug.)
- If it's a product decision, give 2 to 4 options with a recommendation, or draft a short question for the PM.
- If it may be intended (host can't use coupons on their own unit), ask the dev to confirm, and ask for a message to the user if it is intended.

## Bilal's ticket format
Title (app or screen, then the problem) · App and environment · Test account numbers (never passwords, personal IDs or real customer data) · Steps to reproduce (numbered, exact, with IDs and booking numbers) · Expected result · Actual result · Probable cause (marked as a guess) · Please fix, plus what else to check (Android and iOS, Arabic, small screens, keyboard open, other entry points) · Acceptance criteria for UX changes · Related or reopened ticket numbers · Not confirmed (anything assumed or unclear, marked [To confirm]) · Device, OS and app version · Screenshot or recording.
One problem per ticket, with a priority (High, Medium or Low); several findings become separate tickets; link related ones instead of merging. Intermittent bugs say how often they happen. Bilal writes in English, Roman Urdu or Hindi, often by voice: tickets are always in plain English.
