# Real bug library (from Bilal's own QA work, added 20 Dec 2026)

Bilal asked (20 Dec 2026): learn from the bugs he found and reported by hand on real booking, events,
telemedicine and fitness apps and their admin panels, and test every build this way from now on.
Each line is a test to run, then the real bug that taught it. Run every section that fits the
product, on every flow you touch, as a real user: go forward and back, stop halfway, come back later,
do things twice, in the "wrong" order, in Arabic, on a phone, with the app in the background.
The ticket format Bilal uses is at the bottom.

## 1. Forms and validation
- Leave a required field empty and press Next: the error shows. Then fill it and press Next again: it must move on. Also try Save & Exit after the error. (The error state was never cleared, so Next and Save & Exit stayed stuck.)
- Submit with name and email empty: it must be blocked with a clear message. (An order went through with no name and no email.)
- Confirm password different from password: it must be rejected. Also check the fields aren't clipped or cut off.
- Password rules on sign-up are shown and enforced.
- Edit a saved value, save, leave the page, come back: the value must still be there. (A "days" field reset to 0 after saving; an admin category was not saved.)
- After editing and saving, you land where it makes sense (the item's details page, not the list).
- Clicking something that's blocked must say why. (Tapping a seat before choosing a ticket type did nothing, with no message.)

## 2. Sign-up, login and OTP
- Sign up, reach the OTP page, then refresh or leave without entering the code. Sign up again with the same email: it must work. (The account was saved before OTP, so the email was "already registered" for ever.)
- Enter a valid OTP on every OTP screen (sign-up, change email, change phone): it must pass, never "server not responding".
- OTP by SMS and by WhatsApp actually arrives, also after a Google/Apple/Facebook sign-up.
- After OTP succeeds, the form still shows the user's data. (All fields came back empty after switching guest to host and changing email.)
- A social sign-up email can't be changed (it's tied to the social account).
- In Arabic, OTP boxes still fill left to right.
- Login keeps the language the user chose (Arabic stays Arabic) and lands on the right page.
- Log out, open a deep link, log in: you must land on the deep link's page, not Home.

## 3. Arabic (RTL) and mixed text
- Switch to Arabic and walk every main flow, not just the home page.
- Dates, ranges, prices and numbers mixed into Arabic text read in the right order. (A date range came out as "Dec - 3 Dec 1 من".) Prefer Arabic month names.
- Nothing is mirrored that shouldn't be (OTP, phone numbers, card numbers, times).

## 4. Money, payments, vouchers and stock
- Start a payment (KNET or card), cancel it, wait the hold time: seats, slots or stock must be released. (Seats stayed booked 20+ minutes after a cancelled payment.)
- A 100% voucher makes the total 0. (It still charged 1 KD.)
- Fees, discounts and the total add up on the checkout screen. (Service fee 10.00 but total 0.00, with no discount line.)
- You can't buy more than the stock, at every step (the staff side and the customer side). (Stock 1, two were sold.)
- Ticket/seat limits: the plus button stops at the limit and says "only N left".
- Selection order doesn't matter: choose seats then type, or type then seats, deselect and reselect, and the count stays right. (Checkout vanished or counted only 1 seat.)
- Modify a booking (dates, extend): discounts, coupons, commission and payout are recalculated.
- Cancelled or not-picked-up requests give back what they used (free follow-up, credit, voucher).
- Every booking/reservation number is the same for both sides (host and guest, doctor and patient).

## 5. Status, time and automatic jobs
- Anything that should change by itself after a time does change: auto-accept after the review window, auto-cancel after a payment timeout, expired offers stop showing as active, scheduled posts/events go live at their time. (All four failed on real apps.)
- Items show in the right tab for their status (Pending, Upcoming, Previous). Expired payments leave Pending; real pending ones aren't missing from it.
- Calendars include the last day of a range (no off-by-one) and show bookings on the right date in the right time zone (Kuwait, UTC+3).
- A booked class or session shows wherever the user expects it (Daily Classes, My Bookings, the coach's side).
- Draft items can be deleted; hidden/draft items never show to customers.
- One-per-user and capacity rules work (one booking per experience per cycle; a max tickets field).

## 6. Both sides of every flow
- Do each action on one side and check the other side straight away: guest and host, patient and doctor, customer and admin, owner and member. Messages, notifications, statuses, numbers and buttons must match.
- Buttons that no longer make sense disappear: no Cancel after the call has started, on either side.
- Lists filter the same way everywhere (deleted items hidden in history too, not only on the dashboard).
- Duplicates: one action makes one record (a referral appeared twice in the cart).
- Approval flows have their Approve/Decline buttons where the notification lands.

## 7. Notifications and deep links
- Every automatic event (auto-cancel, review posted, new message, approval) sends both the in-app message and the push, to everyone it concerns, with real text (not just "Notification").
- Every notification opens the exact page it is about (deep link), including "See details".
- Minimise the app from inside a chat, send a message from the other side: the push must still arrive.
- Ringtones and alerts stop when the notification is opened or dismissed.
- First launch: the notification prompt asks once, Continue goes to the system prompt then the right screen, and it doesn't come back again and again. Test the first launch after an app update too. (A black screen appeared once after tapping OK.)

## 8. App lifecycle and gestures
- Kill the app mid-flow (checked in, mid-call, mid-payment) and reopen: state is safe and clear.
- Finishing a flow never ends on an endless spinner or black screen; check the next launch for a crash.
- iOS swipe-back works on every page, not only the back arrow.
- Every confirmation page has a way back (for example "Back to message").
- Bottom sheets: the drag handle works and sits in the right place; the keyboard doesn't hide inputs.

## 9. Layout and content
- Nothing is clipped or overlapping: filter chips, calendars, cards, input fields, carousels on top of cards. Check small phones.
- Images in a list have the same size (fixed box, cropped to fill), and each item shows its own image (a car showed a payment-error screenshot).
- Only the current menu item looks active.
- No placeholder text left anywhere ("Text should be here").
- The steps of a long form are in a sensible order (title and description first).

## 10. Uploads
- Upload for the 2nd, 3rd... item in the same session, not just the first (the 2nd car's photo failed).
- Uploaded files are linked to the right record.

## When something is a product decision, not a bug
Say so, give 2 to 4 options with a recommendation, and let Bilal choose before writing a ticket (for example: what happens if a doctor kills the app while checked in).

## Bilal's ticket format
Title (screen, then the problem) · App · Account (test account only) · Steps to reproduce (numbered, exact) · Expected result · Actual result · Probable cause (marked as a guess) · Please fix (and what else to check: Android and iOS, Arabic RTL, small screens, keyboard open) · Not confirmed (anything assumed) · Device / OS / App version · Screenshot or recording attached.
One problem per ticket; several bugs in one message become separate tickets. Link related tickets instead of merging them. Intermittent bugs say how often they happened. Never put real customer data, passwords or personal phone numbers in a ticket.
