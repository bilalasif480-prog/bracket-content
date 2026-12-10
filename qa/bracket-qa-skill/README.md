# bracket-qa skill (website + app QA)

> **Replaced on 10 Dec 2026 (Bilal):** QA now runs with `bracket-qa-all` (`qa/bracket-qa-all-skill/`). Don't run this skill. Everything in it, including the scripts and the website basics checklist, now lives in `qa/bracket-qa-all-skill/`; make changes there only. This copy is history.

The full Bracket QA process. `SKILL.md` is the skill text (also pasted into bracket-qa on claude.ai). `website-basics.md` is the mandatory website basics checklist, and it's the single source: the builder and QA both use it.

| File | What it is |
|---|---|
| `SKILL.md` | The QA process: apps (sections 1–6), real-phone checks (4b), website basics (4c) and the full website QA (7) |
| `website-basics.md` | The checklist every website build must pass (QA fails the build on any missing Must item) |
| `check_basics.py` | Automatic website basics checks: structure, SEO, forms, accessibility (axe), PageSpeed (`--lighthouse`), live server (`--live`) |
| `qa_site.py` | Automatic website QA: functional clicks, UI-consistency inventory, content (UK spelling, wording, prices), screenshots at 320/390/768/1024/1440 with overlap and overflow checks |
| `real_visit.py` | NO SHORTCUTS helpers used by every script: open pages like a real visitor (wait for the intro, tap the cookie banner), real taps and scrolls, the sticky-header-after-scroll check. Nothing is pre-set in storage or cookies |
| `journeys.py` | Real visitor journeys: new / rejected / accepted / returning / old-cache visitors × typed, Google, Instagram, WhatsApp, inner page, back/forward, refresh, new tab, in-app × phone and desktop Chromium and WebKit. Reports PASS / FAIL / NOT TESTED / N/A |
| `android_real.py` | The same journeys in real Chrome on the Android emulator: links opened from outside Chrome, `adb` swipes and taps. `--font-scale 2` and `--night` screenshot every page with the phone's own text size at 200% or in dark mode (settings restored afterwards) |
| `conditions.py` | Every page with large text (200%), in dark mode (Chromium and WebKit), in Firefox, in Edge (if installed) and on slow 3G as a brand-new visitor |
| `safari_real.py` | Real desktop Safari through safaridriver (needs "Allow remote automation" in Safari's Developer settings) |
| `sheets.py` | Contact sheets: every screenshot cut into strips on sheets, plus `REVIEW.md` listing every one, so a person reviews all of them ("N of N reviewed") |

**Running against dev or live:** `BRACKET_QA_PACE=8` waits 8 s between page loads (HosterPK blocks fast traffic). `BRACKET_QA_AUTH_ENV=DEV_AUTH` adds the staging login, read at run time from the environment or `~/.bracket-devops.env` and never stored here. The QA flow (full QA once, fix, re-check the fixes, final full QA on dev, go live, quick live checks) is top rule 3 in `SKILL.md`.

**Setup:**
- Python 3 with `playwright` (`pip install playwright && playwright install chromium webkit firefox`).
- `axe.min.js` from the `axe-core` npm package, placed next to `check_basics.py`.
- `npx lighthouse@12` for `--lighthouse`.
- The UK spell check uses macOS NSSpellChecker (`swift`); on other systems it's skipped and reported as "review".

On Bilal's Mac the skill lives in `~/.claude/skills/bracket-qa/`, which is why the paths in `SKILL.md` point there. In the cloud, run the scripts from this folder instead.

Staging passwords are read at run time (`--auth-env`, from an environment variable or `~/.bracket-devops.env`) and never stored here. No passwords, tokens or client data are in these files. Keep it that way: this repo is public.
