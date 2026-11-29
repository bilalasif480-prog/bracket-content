# bracket-qa skill (website + app QA)

The full Bracket QA process. `SKILL.md` is the skill text (also pasted into bracket-qa on claude.ai). `website-basics.md` is the mandatory website basics checklist, and it's the single source: the builder and QA both use it.

| File | What it is |
|---|---|
| `SKILL.md` | The QA process: apps (sections 1–6), real-phone checks (4b), website basics (4c) and the full website QA (7) |
| `website-basics.md` | The checklist every website build must pass (QA fails the build on any missing Must item) |
| `check_basics.py` | Automatic website basics checks: structure, SEO, forms, accessibility (axe), PageSpeed (`--lighthouse`), live server (`--live`) |
| `qa_site.py` | Automatic website QA: functional clicks, UI-consistency inventory, content (UK spelling, wording, prices), screenshots at 320/390/768/1024/1440 with overlap and overflow checks |

**Setup:**
- Python 3 with `playwright` (`pip install playwright && playwright install chromium webkit`).
- `axe.min.js` from the `axe-core` npm package, placed next to `check_basics.py`.
- `npx lighthouse@12` for `--lighthouse`.
- The UK spell check uses macOS NSSpellChecker (`swift`); on other systems it's skipped and reported as "review".

On Bilal's Mac the skill lives in `~/.claude/skills/bracket-qa/`, which is why the paths in `SKILL.md` point there. In the cloud, run the scripts from this folder instead.

No passwords, tokens or client data are in these files. Keep it that way: this repo is public.
