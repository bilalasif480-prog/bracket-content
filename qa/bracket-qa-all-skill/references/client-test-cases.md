# Client test cases: simple words, one document

Every full A-to-Z check also produces a list of test cases **for the client**. The client is a business owner, not a tester. They should be able to read each line, try it on their own phone, and see for themselves that it works. The bug tickets and technical report stay with Bilal and the builder.

## When

- **Full check:** always. Write the cases before testing (they come from the page or screen list and the flows), then fill in the result after testing.
- **Quick check:** only update the cases the change touched, and add new ones for anything new.

## How to write them

- One action and one result per test. If a test has two results, make it two tests.
- Short everyday sentences. Say "tap", "type", "you should see". Say what is on the screen, using the exact button or page name.
- No technical words: not "validation", "CTA", "viewport", "404", "API", "regression", "RTL". Write what the person sees instead:

| Don't write | Write |
|---|---|
| Verify form validation on empty submit | Press "Send" without typing anything. You should see a message asking for your name |
| Check responsive layout at 390px | Open the page on your phone. Everything should fit the screen, with no sideways scrolling |
| Verify 404 handling | Type a page address that doesn't exist. You should see a friendly "page not found" page with a link back home |
| Coupon logic applies correctly | Type the code and press "Apply". The total should go down by the right amount |

- Group them by page or by what the customer does (Home page, Booking, Paying, My account, Admin), in the order a customer would meet them.
- Cover every page and every main flow, including things going wrong (empty form, wrong email, sold out) and the phone version. Skip what the product doesn't have.
- For the admin panel, make a separate section so the client can learn it as they test.
- Use the client's language. If they work in Arabic, or the site is for Arabic readers, offer an Arabic version too. Bracket's own UK clients get British English.
- Plain words must still be exact: real button names, real prices, the real message on screen.

## The document

Put everything in **one document** that Bilal can share or download as Word or PDF: a Claude Doc (load the `docs` skill) titled `Test cases — <Client> <website or app>`. If no doc tool is available, make a Word file. Use this order:

1. **What this is** — two or three lines: what was built, the link or app version, the date it was tested, the devices it was really tested on.
2. **Result in one line** — for example "32 tests: 30 passed, 1 being fixed, 1 waiting for you".
3. **The test cases** — one table per group:

| No. | What to do | What you should see | Result |
|---|---|---|---|
| 1 | Open the website on your phone | The home page opens and the logo is at the top | Passed |
| 2 | Tap "Book now" | The booking page opens | Passed |
| 3 | Press "Send" without typing anything | A message asks for your name and phone number | Being fixed |

4. **Waiting for you** — anything only the client can check (their own inbox, their real payment account), with the steps.
5. **Sign-off** — name, date, "I've checked these and I'm happy with them", and a space for comments. This can serve as the UAT sign-off.

**Results to use:** Passed · Being fixed · Waiting for you · Not tested yet. Only write Passed for something that was really tested and worked. Never change a failed test to Passed to make the document look better, and never leave one out: the client will find it, and the trust goes with it.

## Before it goes to Bilal

- Read it as the client: would a shop owner understand every line without asking? Rewrite any that need explaining.
- Numbers add up: the one-line result matches the tables.
- No passwords, private links, customer data, internal notes or bug IDs.
- Bilal sends it to the client himself. Never send it for him.

## The technical copy

For websites, the same cases also go in the test pack from `pm/briefs/qa-playwright-dashboard.md`: `qa/<slug>-tests/TEST-CASES.md` plus the Playwright script, with the same numbers so both match. The `bracket-content` repo is public, so nothing private from the client document goes there.
