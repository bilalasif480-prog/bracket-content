# QA: Articles page and 8 articles, with new images (13 Dec 2026)

Type: T1 corporate site, quick check. Verdict: **Pass with minor issues** (live).

Change: 3 new articles (instagram-dm-ai-agent, what-can-an-ai-agent-do-small-business, ai-agent-wrong-answer), one original image per article (8), used in the Articles page cards, at the top of each article, and as og:image, twitter:image and JSON-LD image.

## Checked at 390 px and 1366 px, local, dev and live
- All 9 pages: one H1, no sideways overflow, valid JSON-LD, clean console.
- 8 card images and 8 article images load (0 broken), all with alt text, width and height.
- Layout shift: 0 to 0.0009 on every page, except the one issue below.
- All internal links work (27 to 28 checked, including /ai-agent/ and /ai-agents).
- No placeholder text, no long dashes.
- Cards: 16:7 crop with object-fit cover, lazy loading. Tag chip moved to the top-left, white on dark, readable.
- Build: new articles and media/articles added to build-dist.sh; the chat text index includes the new articles (450 sections from 29 pages).

## Issues
| # | Severity | Item | Status |
|---|---|---|---|
| 1 | Minor | whatsapp-auto-reply-vs-ai-agent at 390 px: layout shift 0.011 in the header (button and byline) when the font loads. Not the image. Under Google's 0.1 limit. | Open, left as is |
| 2 | Fixed | Dev copy: srcset was not rewritten to /dev/, so images would have been missing there | Fixed in the dev copy script |

## Not tested
- Real iPhone and Android devices for these pages (headless Chrome only).
- Search Console / Bing indexing of the new URLs: for Bilal to request by hand.

Screenshots (390 and 1366) were reviewed for the Articles page and two articles; the rest were captured but not opened.
