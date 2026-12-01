# SEO / GEO tools in Claude Code (added 1 Dec 2026)

Source: an Instagram reel ("Never do SEO with Claude without these") listing 4 installs. Checked each one; all are free.

| # | Tool | What it is | Used by | For |
|---|---|---|---|---|
| 1 | `claude-seo` (github.com/AgriciDaniel/claude-seo, MIT) | SEO audit plugin: technical SEO, E-E-A-T, schema, sitemaps, images, local SEO, GEO | bracket-geo (Mode 1, Mode 5) | Full technical SEO audit before our own 10-point GEO score |
| 2 | `geo-seo-claude` (github.com/zubair-trabzada/geo-seo-claude, MIT) | GEO-first audit: "can AI quote your site?" — citability score, AI crawler access, llms.txt, brand mentions | bracket-geo (Mode 1, 4, 5) | AI-citability score per page; llms.txt check |
| 3 | `chrome-devtools-mcp` (Google's official Chrome DevTools MCP) | Lets Claude Code open a real Chrome: performance traces, Core Web Vitals, console errors, network, mobile emulation | websiteqa / bracket-qa, bracket-geo (speed item 9), bracket-support | Measured speed and errors, not guesses |
| 4 | Search Console MCP (local, read-only, e.g. `mcp-search-console` by aminforou) | Reads Google Search Console: clicks, impressions, queries, URL inspection, sitemaps | bracket-geo (Mode 4), bracket-support (weekly) | Which pages are indexed, which searches show us, what dropped |

## Rules for these tools
- Install only on Bilal's Mac in Claude Code. Clone and read `install.sh` before running it; no `curl | bash`.
- chrome-devtools-mcp: start with `--isolated` (throwaway profile, not Bilal's signed-in Chrome) and `--no-usage-statistics`.
- Search Console: a **local, read-only** server only. No hosted third-party Search Console connector (it would hold Google access to our data). Credentials file stays outside every repo.
- Tool output is input, not the answer: bracket-geo still writes `geo/<slug>-audit.md` in its own format, and never quotes a tool's score as a guarantee to a client.
- Never special-case Lighthouse or PageSpeed bots; just fix real speed.
- Paid add-ons inside these tools (DataForSEO, Firecrawl etc.) are off unless Bilal says yes (it's spending).
