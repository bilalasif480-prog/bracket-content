# QA report: AI agent demo page (/ai-agent/), dev, 13 Dec 2026

**Product type:** T1 corporate page with one chat feature (no login, cart or payments). **Depth:** full check of the new page, quick check of the homepage change.
**Environment:** local copy (php -S, Chrome headless, phone and desktop emulation) with a MOCK of the Cloudflare AI. No real model, no live site, no real phone.

## Verdict: PASS WITH OPEN ITEMS (not ready for go-live until the NOT TESTED rows are done)
Bugs found on first run and fixed and re-tested: 5. Open Blocker/Critical/Major: 0.

## Bugs found and fixed
| # | Sev | Where | Problem | Fix | Re-test |
|---|---|---|---|---|---|
| 1 | Major | Phone mock-up input text | Contrast too low (axe serious) | Text colour set to --muted | axe: 0 on page |
| 2 | Major | "Start again" button | aria-label did not match the visible text (axe serious) | aria-label removed | axe: 0 |
| 3 | Minor | "See websites / AI agents / Ask about both" | Links 17 px tall (tap target) | Min height 44 px | no small targets left on page |
| 4 | Minor | Phone mock-up time, tag and subtitle text | 10.6 px, under the 12 px minimum | 12 px | none under 12 px on page |
| 5 | Minor | Meta description | 168 characters (max 160) | 150 characters | checked |

## Checks that passed
- Widths 1440, 1024, 768, 390, 360, 320: no sideways scrolling, one H1, no console errors from the page (only the Cloudflare analytics beacon, blocked on localhost).
- Chat: chip tap, typing dots, reply slides in, Enter sends, Shift+Enter makes a new line, empty send does nothing, double click sends once, 500-character cap, Start again resets, HTML typed in is shown as text (no injection), offline shows "Sorry, the demo is busy...", slow network (600 ms, 50 KB/s) shows dots then the reply, send disabled while waiting.
- Limit screen: after the limit the end-of-demo message shows, the input is disabled and an Instagram button appears.
- Keyboard: Skip link first, logical tab order, visible 3 px focus ring on every control on the page.
- Reduced motion: phone mock-up shows the finished conversation, no animation. No JavaScript: a plain message with the Instagram link.
- axe (390 and 1440): 0 serious/critical on the page. Lighthouse mobile (local): Accessibility 100, SEO 100, Best practices 96, Performance 99 (same as /ai-agents), CLS 0, TBT 0 ms, 274 KB.
- SEO: title 57 chars, description 150, canonical, OG and Twitter with 1200x630 image and alt, JSON-LD parses (Service, FAQPage, BreadcrumbList), en-GB, in sitemap and llms.txt, robots does not block it. No long dashes anywhere.
- Website basics (page-level): A1-A6, B1-B3, C1-C6, D1, D3, D4, F1-F5, F8-F12, I1-I5, I7 pass. J1/J2: same consent as every page.
- Homepage: new "Try a live demo" link present and works at 1440 and 390, no sideways scroll, no new console errors.

## Pre-existing, on every page of the site (not caused by this change)
- Header/footer links shorter than 44 px on desktop and some footer links on phone; loader counter text contrast; WhatsApp float button outside a landmark; one 10.9 px text element. Reported for Bilal, not changed ("change nothing else").

## NOT TESTED (needs Bilal or the live site)
- The real AI model (everything above used a mock): tone, British English, handing tricky questions to the owner, the Bracket mention after three messages, prompt injection. To be tried on the live endpoint after "yes".
- Real iPhone (Safari, Chrome) and Android: only Chrome phone emulation was used. D5 NOT TESTED; iOS Simulator and Android emulator still to run.
- Keyboard covering the input on a real phone.
- Live-only checks: HTTPS/HSTS, security headers, compression and caching (E6), `/ai-agent` without slash, www redirect, extensionless pages. The local server has no .htaccess.
- Search Console, Bing, Clarity recording the page (after go-live).
- Arabic: N/A (site is English only).

## Re-test after fixes (same day)
- Headline and chat spacing tightened so the chat and sample questions show above the fold on desktop (1440x900: chips at 732 px, input bottom 906 px, about at the fold; 1280x720 the same). On a 390x844 phone the chat header, greeting and the first chips are in view; the input is just below the fold (needs one scroll). Open question for Bilal: accept, or shorten the phone headline further.
- Security fixes (price and promise filter, prompt-leak filter, tag stripping in chat-demo.php) re-tested with hostile sample replies: pass. See security/ai-agent-demo-pentest.md.
- No sideways scroll at 1440, 1280, 390 after the change.
- NOT re-run after the last CSS change: axe and Lighthouse (change was layout spacing only). Run once more in the final QA on dev.

## Simulator and emulator checks (13 Dec 2026)
Local rig only, mock AI. Files kept outside the repo (videos are big): `scratchpad/sim/`.
| Device | What was done | Result |
|---|---|---|
| iOS Safari, iPhone 17e simulator (iOS 27.2) | Page loaded, scripted click on a sample question and a typed question, 2 screenshots + video `ios-17e.mp4` | Page renders correctly, fonts, header, cookie banner, chat bubbles and reply all fine. **Scripted clicks, not real finger taps** (no Simulator app or tap tool on this Mac), so iOS first-tap, keyboard and 16 px no-zoom behaviour are NOT TESTED on iOS. |
| Android Chrome, Pixel 8 emulator (API 35) | Page loaded over 10.0.2.2, **real taps** (adb): cookie Reject, scroll, sample-question chip, input, typed text, Send; recording `android-chat.mp4` | Chip tap and typed message both sent and got a reply. Keyboard opened with the input and Send both visible above it. |
| iPhone Chrome, real devices | not available | NOT TESTED |

### Bugs found on the Android emulator (both fixed, re-tested)
| # | Sev | Problem | Fix |
|---|---|---|---|
| 6 | Major | The site's floating WhatsApp button sat on top of the Send button when the input was near the bottom of the screen (taps would hit WhatsApp). | While the visitor is in the chat form, the floating buttons step aside (same idea as the site's own `html.cw-open`). Re-tested: with the keyboard open, input and Send are clear. |
| 7 | Minor | A stray orange scrollbar mark inside the one-line input. | `overflow-y:hidden`, scrolls only when the text is longer than the box. Gone on re-test. |

### Final re-run on the last code (desktop Chrome emulation)
axe: only the site-wide WhatsApp-button landmark note; no tap targets under 44 px on the page; typing, limits UI, offline, slow network, reduced motion, no-JS: unchanged and passing.

## Homepage hero + Instagram section + /dev/ copy (13 Dec 2026, quick check)
Homepage and /ai-agent/ at 390 and 1366 px (local, then on the /dev/ link): no sideways scroll, nothing clipped, 0 broken internal links, mobile menu opens and Esc closes it, console clean, JSON-LD valid, axe 0 (only the site-wide WhatsApp-button landmark note). Wording fixed: the section says "messages" only, no comments. /dev/ copy: every link stays in /dev/ except the real /contact form and the live chat script; the demo opens and answers (uses the live demo endpoint); noindex meta on all 31 pages plus X-Robots-Tag header. NOT TESTED: real iPhone/Android on the dev link.
