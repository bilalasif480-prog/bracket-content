# Security, store rules, privacy and production readiness

The full pre-launch checklist. The sections to run depend on the product type from `SKILL.md`:

| Type | Run |
|---|---|
| T1 corporate site | Section 3, the items in section 4 that apply, and the T1 security basics in `SKILL.md`. Not 1A, 1B, 1C or 2 |
| T2 e-commerce, T3 web app | Sections 1A, 1B, 3 and 4 |
| T4 mobile app | Everything: 1A, 1B, 1C, 2, 3 and 4 |

**Who runs 1A:** `bracket-hacker` does the live attacks. If its report (`security/<slug>-pentest.md`) already covers this version, quote its results instead of attacking twice. If its table and this one ever differ, use bracket-hacker's.

One pass over a website or app before it goes live or goes to the App Store / Google Play. Built from reels Bilal saved (14 Nov 2026) on what AI-built ("vibe-coded") apps usually miss: security, store review, privacy/legal, and production readiness. Security covers both the attacks shown in the "60-second app heist" reel and the wider set of measures a real attacker would also try. It applies to websites, web apps and mobile apps (Flutter, React Native, native iOS / Android).

Used in the full A-to-Z check, and by `websitebuilder` before it hands anything over. Talk to Bilal informally and keep it short.

## How to run it

1. Ask for (or find) the code repo, the live or staging URL, the app build, and who the users are. Check `business/<slug>.md` if the work is for a Bracket client.
2. Go section by section. Mark every item **PASS**, **FAIL** (with the file/line, URL or screen as evidence), or **N/A** (with why). Never mark PASS without having looked.
3. Read-only: never change the code. Write fixes as instructions, or a ready prompt for the building agent.
   The attack test (section 1A) is run only on apps Bracket built or has written permission from the owner to test, on staging or with test accounts, never against real customers' data. Stop and report as soon as one attack works; don't go further than proving the door is open.
4. Write the report to `qa/<slug>-bracket-qa-all.md`: a verdict line first (**Ready** / **Not ready: N blockers**), then blockers, then the full checklist.
5. Never put real passwords, keys or customer data in the report.

## 1. Security (any FAIL is a blocker)

### 1A. Attack test: try it like an attacker would (web and app)

Do these live, with two test accounts (A and B) and no admin login. Each one that works is a blocker.

| # | Attack | Web: how to try it | Mobile app: how to try it |
|---|---|---|---|
| 1 | Read the API map | Browser DevTools, Network tab: list every API call, database URL and webhook | Run the app on an emulator through an intercepting proxy (mitmproxy / Burp / Charles) and list every request |
| 2 | Find secrets in the code | DevTools, Sources: search the JS for `key`, `secret`, `sk_`, `sk-`, `service_role`, `password`, `token` | Unpack the APK (`apktool` / `jadx`) or IPA and search code, `strings.xml`, `Info.plist`, `.env`, `google-services.json`, Flutter `libapp.so` strings |
| 3 | Read the whole database | Call the database / Supabase / Firebase REST URL directly with the public key: can you list the `users`, `orders` or other tables? | Same, with the keys found in the app |
| 4 | Change an id (IDOR) | Logged in as A, change ids in URLs and API calls (`/invoice/1041` to `1042`, `?user_id=`): do you see B's data? Try editing and deleting B's data too | Same through the proxy |
| 5 | Open admin without login | Try `/admin`, `/dashboard`, `/api/admin/...` and every admin API call logged out and as a normal user | Call the admin APIs found in the app as a normal user |
| 6 | Bot sign-ups | Create 20 accounts in a minute from one IP with throwaway emails: is anything stopping it? | Same against the app's sign-up API |
| 7 | Fake a payment | Call the success URL or the payment webhook yourself, or change the price / amount in the request: does the order show as paid or cheaper? | Same through the proxy |
| 8 | Make yourself admin | Send `role: "admin"`, `is_admin: true`, `plan: "pro"` or `balance` in the sign-up or profile-update request: is it accepted? | Same |
| 9 | Break the rules | Negative quantity, 0 price, coupon used twice, two payments at the same moment, booking a full slot twice in parallel | Same |
| 10 | Brute force | 20 wrong passwords or OTP codes in a row: is the account or IP slowed down or locked? | Same |

### 1B. Web and API security

Secrets and keys
- [ ] No secret keys in front-end code or the app bundle; only publishable keys (Stripe publishable, Supabase anon) are in the client.
- [ ] No secrets in the git history; any key that was ever exposed has been rotated.
- [ ] Server keys have the least power they need (no Supabase service-role key or database admin user where a limited one will do).

Access control
- [ ] Every check that matters (login, roles, prices, stock, balances, payment status) is done on the server, not only in the browser or app.
- [ ] Every API endpoint checks who is calling and whether they own the record (no IDOR); ids are not guessable where possible (UUIDs, random tokens).
- [ ] With Supabase / Firebase: row-level security / security rules are on for every table and storage bucket, and tested with a second account.
- [ ] Admin pages and admin APIs require an admin login, checked on the server; admin accounts use two-factor login.
- [ ] The server ignores fields the user must not set (role, plan, balance, owner id): an allow-list of accepted fields, no mass assignment.

Login and sessions
- [ ] Passwords are hashed (bcrypt, scrypt or argon2), never stored, emailed or logged in plain text; a minimum length and a check against common passwords.
- [ ] Login, sign-up, password reset, OTP and other public forms are rate-limited per IP and per account, with lockout or delay after repeated failures.
- [ ] Sign-up has bot protection: email or phone verification, and a captcha or similar when traffic looks automated.
- [ ] Password reset links are single-use, expire within an hour, and don't reveal whether an email has an account.
- [ ] Session cookies are HttpOnly, Secure and SameSite; tokens (JWT) are verified on the server with a strong secret and expire; sign-out and password change really end the sessions.
- [ ] Forms that change data are protected against CSRF (SameSite cookies or CSRF tokens).

Input and output
- [ ] Inputs are validated on the server (type, length, range); queries are parameterised (no SQL built from strings); no user input in shell commands or file paths.
- [ ] Output is escaped (no XSS); rich text and anything an AI model writes is sanitised before it is shown as HTML.
- [ ] File uploads: type checked by content, size limit, random file names, stored outside the web root or in object storage, never executed; images re-encoded.
- [ ] The server never fetches a URL the user supplies without an allow-list (no SSRF); redirects only go to the app's own pages (no open redirect).

Transport and headers
- [ ] HTTPS everywhere, HTTP redirects to HTTPS, HSTS on.
- [ ] Security headers: Content-Security-Policy, X-Content-Type-Options: nosniff, frame protection (frame-ancestors / X-Frame-Options), Referrer-Policy.
- [ ] CORS allows only the app's own domains; never `*` with credentials.

Payments and money
- [ ] Payment success is confirmed by the provider's signed server webhook (signature checked), never by a redirect or a value from the client.
- [ ] Prices and totals come from the server; the client's amount is ignored.
- [ ] Money and stock changes run in a database transaction, so two requests at once can't double-spend or oversell.

Abuse and cost
- [ ] Rate limits and size limits on every public API, uploads and list endpoints.
- [ ] Paid third-party calls (AI, SMS, email, maps) have per-user and daily limits so nobody can run up the bill.

AI features (if the app uses an AI model)
- [ ] The AI API key is only on the server.
- [ ] The model can only do what the user is allowed to do; its tool calls and suggested ids are checked by the server.
- [ ] Prompt injection is expected: text from users, files or web pages can't make the model reveal its prompt, other users' data or secrets.

Dependencies and code
- [ ] No known critical vulnerabilities in dependencies (`npm audit`, `pip-audit`, `flutter pub outdated`, GitHub Dependabot); packages come from trusted sources with exact versions locked.
- [ ] Debug modes, test routes, seed data and default passwords are off or removed in production.
- [ ] Error messages shown to users don't leak stack traces, SQL, keys or personal data.

Logging and recovery
- [ ] Logins, admin actions, payments and refunds are logged with who and when; logs contain no passwords, tokens or card data.
- [ ] Alerts for spikes in errors, failed logins or sign-ups.
- [ ] Backups are encrypted, kept off the main server, and a restore has been tested.

### 1C. Mobile app security (Flutter, React Native, native)

- [ ] No secret keys in the app bundle (code, resources, `Info.plist`, `strings.xml`, `.env`, asset files); anything secret goes through your own server.
- [ ] Tokens and personal data on the phone are stored in the Keychain (iOS) / Keystore-backed secure storage (Android), not in plain shared preferences, local files or SQLite.
- [ ] All traffic is HTTPS: no cleartext HTTP allowed (Android `usesCleartextTraffic` off / network security config; iOS App Transport Security on, no blanket exceptions).
- [ ] For banking-level risk (payments, wallets, health data): certificate pinning, and a decision recorded on rooted / jailbroken devices.
- [ ] Release builds are not debuggable; logs (`print`, `debugPrint`, `console.log`, `Log.d`) contain no tokens or personal data; Dart / ProGuard / R8 obfuscation on for release.
- [ ] Android: exported activities, services and receivers are only those that must be; `android:allowBackup` is off or excludes secrets; content providers are not exported.
- [ ] Deep links and universal / app links validate their parameters and never skip login or open a screen with someone else's data.
- [ ] WebViews load only the app's own trusted pages; JavaScript bridges expose nothing sensitive.
- [ ] Firebase / Supabase config shipped in the app is safe to be public, because the security rules (1B) are on.
- [ ] Sensitive screens (payments, wallet, documents) are hidden in the app switcher; an optional screenshot block where it matters.
- [ ] Biometric or PIN unlock, if offered, is backed by the Keychain / Keystore, not just a true/false flag.
- [ ] Push notifications don't show private details on the lock screen.
- [ ] The app checks for and can force a minimum version, so a vulnerable old version can be retired.
- [ ] Third-party SDKs (analytics, ads, chat) are listed, needed, and match the privacy labels.

## 2. App Store and Google Play review (mobile apps)

- [ ] Digital goods or subscriptions sold inside the app use Apple In-App Purchase / Google Play Billing. If the business sells only on its website, the app shows no prices or buy buttons for them.
- [ ] If the app offers Google/Facebook login, it also offers Sign in with Apple (or another login that meets Apple's privacy rule).
- [ ] Users can delete their account from inside the app.
- [ ] The app does more than wrap a website; it works and feels like an app.
- [ ] A working demo account and notes for the reviewer are provided.
- [ ] Screenshots show the real app; no "coming soon" screens, placeholder text or dead buttons.
- [ ] Paid features are clearly labelled as paid.
- [ ] Privacy labels (App Store) / Data safety form (Google Play) match what the app really collects.
- [ ] Permission prompts (camera, location, photos, notifications) explain why, and are asked only when needed.
- [ ] Android build targets the API level Google currently requires for new apps and updates; check the current rule before submitting.

## 3. Privacy and legal basics

This is a practical checklist, not legal advice; rules differ by country. Flag anything unclear for Bilal to check with a lawyer.

- [ ] Privacy policy and terms pages exist, are linked in the site footer / app settings and the store listing, and describe the real data use.
- [ ] A list of what personal data is collected, why, where it's stored, and which third parties get it (analytics, payments, email, AI APIs).
- [ ] Consent before non-essential cookies or tracking where the users' region requires it.
- [ ] Users can ask for their data to be deleted, and the app can actually do it.
- [ ] Marketing messages (email, WhatsApp, SMS) only to people who agreed, with a way to stop.
- [ ] Age rules: if children could use it, the policy and store age rating say so.
- [ ] No made-up reviews, testimonials, stats or client logos anywhere.

## 4. Production readiness

- [ ] Separate development, staging and production settings; secrets in environment variables, with a `.env.example`.
- [ ] Automated tests for the core flows (sign-up, main action, payment) pass.
- [ ] CI runs the tests on every change; deploys are repeatable and can be rolled back.
- [ ] Error tracking (e.g. Sentry) and uptime monitoring are on.
- [ ] Database backups run daily and a restore has been tried once.
- [ ] Friendly 404 / 500 pages and offline / no-network states.
- [ ] Performance: pages load fast on a phone on 4G; images are compressed and lazy-loaded; slow database queries have indexes.
- [ ] Rate limits and sensible limits on uploads and lists so one user can't take the server down.
- [ ] A short README: how to run, deploy, and who to call.

## Report format

```
# Launch check: <app> (<date>)
Verdict: Ready | Not ready: N blockers
Platforms checked: web / Android / iOS

## Attack test (1A)
| # | Attack | Result | Evidence |

## Blockers
1. <item> - <evidence> - <fix>

## Full checklist
| Section | Item | Result | Evidence / note |
```

Never paste a working secret, token or real customer record into the report: say where it is and that it must be rotated or removed.
