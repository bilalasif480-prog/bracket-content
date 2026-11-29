#!/usr/bin/env python3
"""Bracket QA: full website QA pass (functional, UI consistency, content, visual/responsive).

  qa_site.py --dist <built site folder> --base <local server URL> --out <report folder> [--pages /,/contact] [--no-shots]

Writes <out>/qa-site.json (all findings) and <out>/shots/<width>/<page>.jpg, and prints a summary.
Run together with check_basics.py (website basics, accessibility, speed, SEO) and the real-phone checks (SKILL.md 4b).
Findings have a severity: critical / high / medium / low, plus "review" for things a person should judge.
"""
import argparse, json, os, re, subprocess, sys, time, collections
from urllib.parse import urlparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from real_visit import visit, first_visit, close_greeting   # NO SHORTCUTS: real visitors only

HERE = os.path.dirname(os.path.abspath(__file__))
WIDTHS = [320, 390, 768, 1024, 1440]
F = []   # findings
SEEN = set()   # controls already tested (shared header/footer controls once per viewport)

def find(sev, area, page, title, detail="", shot="", steps="", expected="", actual=""):
    F.append(dict(severity=sev, area=area, page=page, title=title, detail=str(detail)[:600], shot=shot, steps=steps, expected=expected, actual=actual))

def pages_from(dist):
    out = []
    for root, _, fs in os.walk(dist):
        for f in fs:
            if f.endswith(".html") and not re.match(r"q[abc]-", f):
                rel = os.path.relpath(os.path.join(root, f), dist).replace(os.sep, "/")
                u = "/" if rel == "index.html" else "/" + (rel[:-10] if rel.endswith("/index.html") else rel[:-5])
                src = open(os.path.join(root, f), encoding="utf-8").read()
                demo = bool(re.search(r'<meta name="robots" content="noindex', src)) and rel not in ("404.html", "thanks.html")
                out.append((u, demo))
    return sorted(out)

# ---------------- functional ----------------
CLICK_JS = r"""async (sel) => {
  const el = document.querySelector(sel); if (!el) return 'gone';
  const snap = () => JSON.stringify([location.href, document.querySelectorAll('[aria-expanded="true"]').length, document.querySelectorAll('details[open]').length,
    [...document.querySelectorAll('dialog,[role=dialog],.is-open,[hidden]')].map(e => e.hidden + ':' + e.className).join('|').length,
    document.body.innerHTML.length, getComputedStyle(document.documentElement).overflow]);
  const before = snap(); el.click(); await new Promise(r => setTimeout(r, 700)); return before === snap() ? 'no-change' : 'changed';
}"""

def functional(p, base, pages, out):
    b = p.chromium.launch()
    for vpname, ctxargs in [("phone", {k: v for k, v in p.devices["Pixel 7"].items() if k != "default_browser_type"}), ("desktop", {"viewport": {"width": 1440, "height": 900}})]:
        ctx = b.new_context(**ctxargs)
        pg = ctx.new_page(); errs = []          # NO SHORTCUTS: one real visitor, nothing pre-set; they sit through the intro and tap Reject
        pg.on("console", lambda m: errs.append(m.text + " @ " + str(m.location.get("url"))) if m.type == "error" else None)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        first_visit(pg, base + "/", "reject")
        for u, demo in pages:
            errs.clear()
            visit(pg, base + u)
            # in-page anchors must have a target
            bad = [] if demo else pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a => a.getAttribute('href')).filter(h => h.length > 1 && !document.getElementById(decodeURIComponent(h.slice(1))))")
            for h in sorted(set(bad)): find("medium", "functional", u, f"In-page link {h} has no target", steps=f"Open {u}, tap the link to {h}", expected="Scrolls to that section", actual="Nothing with that id on the page")
            # every visible button / toggle does something
            sels = pg.evaluate("""[...document.querySelectorAll('button, summary, [role=button], [aria-controls], [aria-expanded]')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
                return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !e.closest('form') && !e.disabled && e.type !== 'submit'; })
                .map((e, i) => { e.setAttribute('data-qa-i', i); return [i, (e.textContent.trim() || e.getAttribute('aria-label') || e.className).slice(0, 40), (e.closest('header,footer,nav') ? 'shared:' : '') + e.className]; })""")
            todo = []
            for i, label, cls in sels:
                key = (vpname, label, cls) if cls.startswith("shared:") else (vpname, u, label, cls)
                if key in SEEN: continue
                SEEN.add(key); todo.append((i, label))
            for i, label in todo[:15]:
                try:
                    r = pg.evaluate(CLICK_JS, f'[data-qa-i="{i}"]')
                except Exception as e: r = "error " + str(e)[:80]
                if r == "no-change":
                    find("high", "functional", u, f"Button does nothing: '{label}' ({vpname})", steps=f"Open {u} at {vpname} size, tap '{label}'", expected="Something visible happens (opens, toggles, navigates)", actual="No change in the page")
                if pg.url.split("#")[0] != (base + u).split("#")[0] or r != "no-change":
                    visit(pg, base + u)
                    pg.evaluate("""[...document.querySelectorAll('button, summary, [role=button], [aria-controls], [aria-expanded]')].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
                        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !e.closest('form') && !e.disabled && e.type !== 'submit'; }).forEach((e, i) => e.setAttribute('data-qa-i', i))""")
            errs = [e for e in errs if "cloudflareinsights" not in e and "/cdn-cgi/" not in e and not (u == "/404" and " 404 " in e)]
            if errs: find("high", "functional", u, f"Console errors ({vpname})", errs[:3], steps=f"Open {u}, open the console", expected="No errors", actual=errs[0][:200])
        ctx.close()
    b.close()

# ---------------- UI consistency ----------------
SIG_JS = r"""() => {
  const pick = (e, props) => { const s = getComputedStyle(e); return props.map(p => s.getPropertyValue(p)).join(' | '); };
  const BTN = ['font-family','font-size','font-weight','letter-spacing','text-transform','padding-top','padding-right','border-radius','background-color','background-image','color','border-top-width','border-top-color'];
  const HEAD = ['font-family','font-size','font-weight','line-height','letter-spacing','text-transform','color'];
  const CARD = ['border-radius','background-color','border-top-width','border-top-color','box-shadow','padding-top','padding-left'];
  const INP = ['font-size','font-family','padding-top','padding-left','border-radius','border-top-width','border-top-color','background-color','min-height'];
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('#bk-chat,[hidden]'); };
  const lum = c => { const m = (c.match(/[\d.]+/g) || []).map(Number); if (m.length < 3 || (m.length > 3 && m[3] < .5)) return null; const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
  const ctx = e => { let n = e.parentElement, bg = null; for (; n; n = n.parentElement) { const s = getComputedStyle(n); const l = lum(s.backgroundColor); if (l !== null) { bg = l; break; } const g = (s.backgroundImage || '').match(/rgba?\([^)]*\)/); if (g && lum(g[0]) !== null) { bg = lum(g[0]); break; } }
    const txt = lum(getComputedStyle(e.parentElement).color);   // light text around the button = a dark or coloured band, even when its colour is painted by a pseudo-element
    return ((bg !== null && bg < .35) || (txt !== null && txt > .6) ? ' @on-dark' : '') + (e.closest('.is-featured') ? ' @featured' : ''); };
  const comp = e => { for (let n = e.parentElement, k = 0; n && k < 4; n = n.parentElement, k++) { const c = [...n.classList].find(c => !/^(shell|section|reveal|grid|is-|fx-|js-)/.test(c)); if (c) return ' @' + c; } return ''; };
  const out = [];
  document.querySelectorAll('.btn, button[class], a[class*=btn]').forEach(e => { if (vis(e) && !e.closest('.cw,.cb')) out.push(['button', [...e.classList].filter(c => !/^(is-|js-|fx-|reveal)/.test(c)).sort().join('.') + ctx(e) + (e.classList.contains('dd-btn') ? (e.closest('.phone-row') ? ' @phone-row' : comp(e)) : ''), pick(e, BTN), e.textContent.trim().slice(0, 30)]); });
  document.querySelectorAll('main h1, main h2, main h3').forEach(e => { if (vis(e)) out.push(['heading', e.tagName.toLowerCase() + '.' + ([...e.classList].filter(c => !/^(fx-|reveal|is-)/.test(c)).sort().join('.') || '-') + comp(e) + ctx(e), pick(e, HEAD), e.textContent.trim().slice(0, 30)]); });
  document.querySelectorAll('main [class*=card]').forEach(e => { const c = [...e.classList].find(c => /card$/.test(c)); if (c && vis(e)) out.push(['card', c + (e.classList.contains('is-featured') ? ' @featured' : ''), pick(e, CARD), e.textContent.trim().slice(0, 30)]); });
  document.querySelectorAll('main input:not([type=hidden]):not([tabindex="-1"]), main select, main textarea').forEach(e => { if (vis(e)) out.push(['input', e.tagName.toLowerCase() + (e.type ? '[' + e.type + ']' : ''), pick(e, INP), e.name || e.id]); });
  const colours = {}, fonts = {};
  document.querySelectorAll('body *').forEach(e => { if (!vis(e) || e.closest('.cw')) return; const s = getComputedStyle(e); if (e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) { colours[s.color] = (colours[s.color] || 0) + 1; fonts[s.fontFamily.split(',')[0]] = (fonts[s.fontFamily.split(',')[0]] || 0) + 1; } });
  return [out, colours, fonts];
}"""

STATE_JS = r"""async (i) => { const e = document.querySelectorAll('.btn')[i]; if (!e) return null; const k = ['background-color','color','border-top-color','box-shadow','transform','outline-style','outline-color'];
  const g = () => { const s = getComputedStyle(e); return k.map(p => s.getPropertyValue(p)).join(' | '); }; return g(); }"""

def consistency(p, base, pages, out):
    b = p.chromium.launch()
    inv = collections.defaultdict(lambda: collections.defaultdict(list))   # (kind, variant, vp) -> sig -> [(page, text)]
    colours, fonts = collections.Counter(), collections.Counter()
    for vp in (390, 1440):
        ctx = b.new_context(viewport={"width": vp, "height": 900})
        pg = ctx.new_page(); first_visit(pg, base + "/", "reject")
        for u, demo in pages:
            if demo: continue
            visit(pg, base + u)
            items, cols, fts = pg.evaluate(SIG_JS)
            for kind, variant, sig, text in items: inv[(kind, variant, vp)][sig].append((u, text))
            colours.update(cols); fonts.update(fts)
        ctx.close()
    # hover / focus states of each button variant (desktop), sampled on up to 3 pages
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    first_visit(ctx.new_page(), base + "/", "reject")     # their cookie choice is remembered for the tabs below, as in a real browser
    states = collections.defaultdict(lambda: collections.defaultdict(list))
    for u, demo in [x for x in pages if not x[1]][:6]:
        pg = ctx.new_page(); visit(pg, base + u)
        n = pg.evaluate("document.querySelectorAll('main .btn').length")
        for i in range(min(n, 6)):
            el = pg.locator("main .btn").nth(i)
            try:
                if not el.is_visible(): continue
                variant = ".".join(sorted(c for c in (el.get_attribute("class") or "").split() if not re.match(r"(is-|js-|fx-|reveal)", c))) + el.evaluate("e => { const m = (getComputedStyle(e.parentElement).color.match(/[\\d.]+/g) || []).map(Number); const l = m.length >= 3 ? (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 : 0; return (l > .6 || e.closest('.cta-band,.principles,[class*=dark]') ? ' @on-dark' : '') + (e.closest('.is-featured') ? ' @featured' : ''); }")
                el.scroll_into_view_if_needed(); pg.mouse.move(0, 0); time.sleep(0.5)
                rest = el.evaluate("e => { const s = getComputedStyle(e); return [s.backgroundColor, s.color, s.borderTopColor].join(' | '); }")
                el.hover(); time.sleep(0.9)
                # sample only after every transition on the button has finished (a mid-animation colour is not the hover style)
                hov = el.evaluate("async e => { await Promise.all(e.getAnimations({subtree: true}).map(a => a.finished.catch(() => 0))); await new Promise(r => setTimeout(r, 150)); const s = getComputedStyle(e); return [s.backgroundColor, s.color, s.borderTopColor].join(' | '); }")
                if hov == rest and not el.evaluate("e => e.matches(':hover')"): hov = None   # the pointer never reached it (covered by a sticky header or float)
                pg.mouse.move(0, 0); time.sleep(0.6); el.focus(); time.sleep(0.6)
                foc = el.evaluate("e => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineColor, s.outlineWidth].join(' | '); }")
                if hov: states[variant]["hover"].append((u, hov))
                states[variant]["focus"].append((u, foc))
            except Exception: pass
        pg.close()
    b.close()
    rows = []
    for (kind, variant, vp), sigs in sorted(inv.items()):
        total = sum(len(v) for v in sigs.values())
        rows.append({"kind": kind, "variant": variant, "viewport": vp, "count": total, "styles": len(sigs)})
        if len(sigs) > 1:
            main_sig = max(sigs, key=lambda s: len(sigs[s]))
            for s, where in sigs.items():
                if s == main_sig: continue
                diff = [f"{a} -> {b_}" for a, b_ in zip(main_sig.split(" | "), s.split(" | ")) if a != b_]
                sev = "medium" if kind in ("button", "input") else "low"
                find(sev, "ui-consistency", ", ".join(sorted({w[0] for w in where}))[:200], f"{kind} '{variant}' looks different at {vp}px ({len(where)} of {total})",
                     f"differs from the usual style in: {diff[:6]}; e.g. '{where[0][1]}'", steps=f"Compare '{where[0][1]}' with other '{variant}' {kind}s", expected="Same style everywhere", actual="; ".join(diff[:4]))
    for variant, st in states.items():
        for state, vals in st.items():
            if len({v for _, v in vals}) > 1:
                find("medium", "ui-consistency", ", ".join(sorted({u for u, _ in vals}))[:200], f"button '{variant}' {state} state differs between pages", [v for _, v in vals][:4])
    # palette and fonts
    def rgb(c):
        m = re.findall(r"[\d.]+", c); return tuple(float(x) for x in m[:3]) if len(m) >= 3 else None
    cols = [(c, n) for c, n in colours.items() if rgb(c)]
    for i, (c1, n1) in enumerate(cols):
        for c2, n2 in cols[i + 1:]:
            d = sum((a - b_) ** 2 for a, b_ in zip(rgb(c1), rgb(c2))) ** .5
            if 0 < d < 12 and min(n1, n2) >= 3: find("low", "ui-consistency", "site", f"Two almost-identical text colours: {c1} ({n1}) and {c2} ({n2})", "pick one token")
    if len([f for f, n in fonts.items() if n > 5]) > 3: find("low", "ui-consistency", "site", "More than 3 font families in use", dict(fonts.most_common(6)))
    return rows, dict(colours.most_common(14)), dict(fonts.most_common(6))

# ---------------- content ----------------
US_UK = {"color": "colour", "colors": "colours", "organize": "organise", "organized": "organised", "optimize": "optimise", "optimized": "optimised", "optimization": "optimisation",
         "center": "centre", "favorite": "favourite", "analyze": "analyse", "behavior": "behaviour", "catalog": "catalogue", "customize": "customise", "customized": "customised",
         "personalize": "personalise", "recognize": "recognise", "realize": "realise", "prioritize": "prioritise", "license": "licence (noun)", "program": "programme (not software)",
         "enrollment": "enrolment", "traveling": "travelling", "canceled": "cancelled", "modeling": "modelling", "labeled": "labelled", "fulfill": "fulfil", "inquiry": "enquiry"}
PLACEHOLDER = re.compile(r"\b(lorem|ipsum|todo|tbd|fixme|xxx+|placeholder|coming soon|insert|your text here|sample text|example\.com|asdf)\b", re.I)
ALLOW = set("""bracket bracketkw bilal whatsapp instagram chatgpt perplexity gemini claude seo geo ai api cms cta faq faqs llms ux ui ios android html css js php
cloudflare stripe paypal square shopify wordpress wix squarespace google bing meta kuwait uk gb ico gdpr kd kwd json schema google's cafés café cafe cafes ecommerce
eg ie vs smb smbs webp png jpg svg mp4 pagespeed lighthouse dev noindex https http www co org com hello url urls wi fi wifi app apps login logins online offline
nav dropdown hosting backend frontend chatbot chatbots autoreply auto-reply quickstart walkthrough checkout rebook rebooking signup sign-ups opt mono archivo jetbrains""".split())

def spell(words):
    words = sorted({w for w in words if w.lower() not in ALLOW and not re.search(r"\d|[A-Z].*[A-Z]|['’]s$", w) and len(w) > 2})
    if not words: return []
    sw = os.path.join(HERE, "spell.swift")
    if not os.path.exists(sw):
        open(sw, "w").write('import AppKit\nlet c = NSSpellChecker.shared\nc.setLanguage("en_GB")\nwhile let l = readLine() { let r = c.checkSpelling(of: l, startingAt: 0); if r.location != NSNotFound { print(l) } }\n')
    try:
        cand = sorted(set(words) | {w[:-1] for w in words if w.endswith("s")})
        r = subprocess.run(["swift", sw], input="\n".join(cand), capture_output=True, text=True, timeout=240)
        bad = set(r.stdout.split())
        return [w for w in words if w in bad and not (w.endswith("s") and w[:-1] not in bad)]
    except Exception as e:
        find("review", "content", "site", "Spell check could not run", e); return []

def content(p, base, pages):
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1440, "height": 900})
    pg = ctx.new_page(); first_visit(pg, base + "/", "reject")
    words = collections.defaultdict(set); ctas = collections.defaultdict(collections.Counter); prices = collections.defaultdict(set)
    emails, phones = collections.Counter(), collections.Counter(); heads = []
    for u, demo in pages:
        if demo: continue
        visit(pg, base + u)
        data = pg.evaluate("""() => ({ text: (document.querySelector('main') || document.body).innerText + '\\n' + (document.querySelector('footer') || {innerText: ''}).innerText,
            ctas: [...document.querySelectorAll('a.btn, button.btn, .btn')].filter(e => e.offsetWidth).map(e => [e.textContent.trim().replace(/\\s+/g, ' '), e.getAttribute('href') || 'button']),
            heads: [...document.querySelectorAll('main h1, main h2, main h3')].map(h => h.textContent.trim().replace(/\\s+/g, ' ')),
            title: document.title })""")
        t = data["text"]
        for m in PLACEHOLDER.finditer(t): find("high", "content", u, f"Placeholder text: '{m.group(0)}'", t[max(0, m.start() - 60):m.end() + 60])
        for us, uk in US_UK.items():
            if re.search(rf"\b{us}\b", t, re.I) and not re.search(rf"\b{us}\b", "WhatsApp Business Platform"): find("medium", "content", u, f"US spelling '{us}' (UK: {uk})", re.search(rf".{{0,50}}\b{us}\b.{{0,50}}", t, re.I | re.S).group(0))
        for m in re.finditer(r"\b(\w+) \1\b", t, re.I):
            if m.group(1).lower() not in ("that", "had", "is", "very", "bye"): find("medium", "content", u, f"Repeated word: '{m.group(0)}'", t[max(0, m.start() - 40):m.end() + 40])
        if re.search(r"  +\S| ,| \.(?!\w)", t.replace("\n", " ")): pass
        for w in re.findall(r"[^\W\d_][^\W\d_’'-]*(?:['’-][^\W\d_]+)*", t): words[w.strip("’'-")].add(u)
        for label, href in data["ctas"]: ctas[href.split("?")[0].split("#")[0]][label] += 1
        for m in re.finditer(r"([A-Za-z ]{0,40})£\s?(\d[\d,]*)", t): prices[re.sub(r"\s+", " ", m.group(1).strip().lower())[-28:]].add(m.group(2))
        emails.update(e.rstrip(".") for e in re.findall(r"[\w.+-]+@[\w-]+\.[\w.]+", t)); phones.update(re.sub(r"\s", "", x) for x in re.findall(r"\+\d[\d ]{7,16}\d", t))
        for h in data["heads"]: heads.append((u, h))
    b.close()
    plain = [w for w in words if not (w[:1].isupper() and w.lower() not in words)]   # names and places (only ever capitalised) are skipped
    for w in spell(plain): find("medium", "content", ", ".join(sorted(words[w]))[:160], f"Possible spelling mistake: '{w}'", "check, or add to the allow-list if it is a name")
    for href, labels in ctas.items():
        if len(labels) > 1 and href not in ("button",):
            find("review", "content", "site", f"Different button wording for the same destination {href}", dict(labels.most_common()), expected="One wording per action (e.g. always 'Get a quote')", actual=", ".join(labels))
    norm = collections.Counter(re.sub(r"[^a-z ]", "", l.lower()).strip() for c in ctas.values() for l in c)
    quote_like = sorted(l for l in norm if re.search(r"\bquote\b", l))
    if len(quote_like) > 1: find("medium", "content", "site", "Quote buttons use different wording", quote_like, expected="One wording", actual=", ".join(quote_like))
    alltext = " ".join(words.keys())
    proper = {w for w in words if w[:1].isupper() and w.lower() not in words}
    for h_u, h in heads:
        toks = re.findall(r"[A-Za-z][A-Za-z’']*", h)
        ws = [w for w in toks[1:] if len(w) > 3]
        caps = [w for i, w in enumerate(toks) if i > 0 and len(w) > 3 and w[0].isupper() and w.lower() not in ALLOW and w not in proper and not toks[i - 1][0].isupper()]
        if len(ws) >= 3 and len(caps) >= max(2, len(ws) // 2): find("low", "content", h_u, f"Heading in Title Case (site uses sentence case): '{h}'")
    if len(emails) > 1: find("high", "content", "site", "More than one email address shown", dict(emails))
    if len(phones) > 1: find("high", "content", "site", "More than one phone number shown", dict(phones))
    clash = {k: v for k, v in prices.items() if len(v) > 1 and re.search(r"(website|app|agent|seo|geo|care plan|setup|month)", k)}
    for k, v in clash.items(): find("review", "content", "site", f"Different prices next to '{k}'", sorted(v), expected="Same price for the same thing everywhere")
    return {"ctas": {k: dict(v) for k, v in ctas.items()}, "prices": {k: sorted(v) for k, v in prices.items()}, "emails": dict(emails), "phones": dict(phones)}

# ---------------- visual / responsive ----------------

# Items in the same row must match, like a person would expect: card heights, image heights, and the bottom line
# (buttons, "Read more" links, prices, labels) at the same height across the row.
ROW_JS = r"""() => {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== 'hidden' && parseFloat(s.opacity) > .1 && !e.closest('[hidden],[aria-hidden=true],.cw,.cb,.ck,header,footer,nav'); };
  const boxy = e => { const s = getComputedStyle(e); return (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none'; };
  const name = e => (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/)[0] : e.tagName.toLowerCase());
  const label = e => (e.textContent || e.alt || '').trim().replace(/\s+/g, ' ').slice(0, 28);
  const out = [], seen = new Set();
  document.querySelectorAll('main *').forEach(p => {
    const ps = getComputedStyle(p); if (!/(grid|flex)/.test(ps.display) || (ps.display.includes('flex') && ps.flexDirection.startsWith('column'))) return;
    const kids = [...p.children].filter(vis); if (kids.length < 2) return;
    const rows = []; kids.forEach(k => { const t = Math.round(k.getBoundingClientRect().top); const r = rows.find(r => Math.abs(r.t - t) <= 3); r ? r.k.push(k) : rows.push({t, k: [k]}); });
    rows.forEach(({k}) => {
      if (k.length < 2) return;
      if (new Set(k.map(name)).size > 1) return;     // only items of the same component (a form next to a side card is a layout, not a row of cards)
      const key = name(p) + '@' + Math.round(k[0].getBoundingClientRect().top + scrollY); if (seen.has(key)) return; seen.add(key);
      const spread = a => Math.max(...a) - Math.min(...a);
      // 1) images of the same kind in a row: same height
      const imgs = k.map(c => (c.matches('img,video,picture') ? c : c.querySelector('img,video'))).filter(Boolean);
      if (imgs.length === k.length) { const h = imgs.map(i => i.getBoundingClientRect().height); if (spread(h) > 3) out.push(['uneven-images', name(p), Math.round(spread(h)) + 'px', h.map(Math.round).join('/') + ' ' + imgs.map(i => label(i.closest('figure') || i)).join(' | ')]); }
      // 2) cards: same height, and the last line (link, button, label) at the same height
      if (k.every(boxy)) {
        const ch = k.map(c => c.getBoundingClientRect().height); if (spread(ch) > 3) out.push(['uneven-cards', name(p), Math.round(spread(ch)) + 'px', k.map(label).join(' | ')]);
        // the card's bottom line: its last button, link, price or short label (long list items or paragraphs may end anywhere)
        const last = k.map(c => { const l = [...c.querySelectorAll('a, button, .btn, .alink, p, span, small, strong, b, [class*=price]')].filter(e => vis(e) && e.textContent.trim() && !e.querySelector('p, li')).pop();
          return l && (l.matches('a, button, .btn, .alink, [class*=price]') || l.textContent.trim().length <= 30) ? l : null; });
        const kind = e => e.tagName + '.' + ((e.className && typeof e.className === 'string') ? e.className.trim().split(/\s+/)[0] : '');
        if (last.every(Boolean) && new Set(last.map(kind)).size === 1) { const b = last.map(l => l.getBoundingClientRect().bottom), off = k.map((c, i) => c.getBoundingClientRect().bottom - b[i]);
          if (spread(off) > 4) out.push(['bottoms-not-aligned', name(p), Math.round(spread(off)) + 'px', last.map(label).join(' | ')]); }
        // prices and buttons inside the cards: the same height across the row
        // short labels with the same class in every card ("You get", "Good first step if…", tags): the same height across the row
        const cls = c => new Set([...c.querySelectorAll('[class]')].filter(e => vis(e) && e.textContent.trim().length && e.textContent.trim().length <= 40).map(e => e.classList[0]));
        const common = [...cls(k[0])].filter(n => k.every(c => c.querySelectorAll('.' + CSS.escape(n)).length === 1));
        for (const n of common) { const m = k.map(c => c.querySelector('.' + CSS.escape(n))); const t = m.map(e => e.getBoundingClientRect().top); if (Math.max(...t) - Math.min(...t) > 4) out.push(['labels-not-aligned', name(p) + ' .' + n, Math.round(Math.max(...t) - Math.min(...t)) + 'px', m.map(label).join(' | ')]); }
        for (const sel of ['.btn', '.alink', '[class*=price]']) { const m = k.map(c => c.querySelector(sel)).filter(e => e && vis(e)); if (m.length === k.length) { const t = m.map(e => e.getBoundingClientRect().top); if (spread(t) > 4) out.push(['items-not-aligned', name(p) + ' ' + sel, Math.round(spread(t)) + 'px', m.map(label).join(' | ')]); } }
      }
    });
  });
  // text with a transparent fill (gradient headings) must not inherit a text-shadow: the shadow shows through and washes the letters out
  document.querySelectorAll('main h1, main h2, main h1 *, main h2 *').forEach(e => { const s = getComputedStyle(e);
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(s.webkitTextFillColor) && s.textShadow !== 'none' && e.textContent.trim() && !e.closest('.hl') && !e.matches('.hl, .bk'))
      out.push(['washed-out-heading', e.tagName.toLowerCase() + '.' + (e.className || '').toString().split(' ')[0], 'text-shadow', label(e)]); });
  return out.slice(0, 40);
}"""

VIS_JS = r"""(vw) => {
  const out = []; const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0' && !e.closest('[hidden],[aria-hidden=true],.mobile-nav:not(.is-open),.cw,.ck'); };
  const clipped = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) return true; } return false; };
  document.querySelectorAll('main *, header *, footer *').forEach(e => {
    if (!vis(e) || e.closest('svg') || e.closest('.fx3d')) return; const r = e.getBoundingClientRect();
    if (r.right > vw + 1 && !clipped(e) && getComputedStyle(e).position !== 'fixed') out.push(['overflow-right', e.tagName + '.' + (e.className && e.className.baseVal === undefined ? e.className.split(' ')[0] : ''), Math.round(r.right), (e.textContent || '').trim().slice(0, 30)]);
    const s = getComputedStyle(e);
    if (!e.closest('.sr-only,.visually-hidden') && (s.overflow === 'hidden' || s.textOverflow === 'ellipsis') && e.scrollWidth > e.clientWidth + 2 && e.children.length === 0 && e.textContent.trim().length > 3) out.push(['text-cut', e.tagName + '.' + e.className, e.scrollWidth + '>' + e.clientWidth, e.textContent.trim().slice(0, 30)]);
    if (e.tagName === 'IMG' && e.naturalWidth && getComputedStyle(e).objectFit === 'fill') { const a = e.naturalWidth / e.naturalHeight, b = r.width / r.height; if (Math.abs(a - b) / a > .04) out.push(['image-stretched', e.getAttribute('src'), a.toFixed(2) + ' vs ' + b.toFixed(2), '']); }
  });
  const ctl = [...document.querySelectorAll('main a, main button, main input, main select, main textarea, header a, header button, footer a')].filter(e => vis(e) && getComputedStyle(e).position !== 'fixed');
  for (let i = 0; i < ctl.length; i++) for (let j = i + 1; j < ctl.length; j++) { const a = ctl[i], b = ctl[j]; if (a.contains(b) || b.contains(a)) continue;
    let hit = null; for (const r of a.getClientRects()) for (const q of b.getClientRects()) { const ox = Math.min(r.right, q.right) - Math.max(r.left, q.left), oy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); if (ox > 4 && oy > 4) hit = Math.round(ox) + 'x' + Math.round(oy); }
    if (hit) out.push(['overlap', (a.textContent || a.name || '').trim().slice(0, 20) + ' / ' + (b.textContent || b.name || '').trim().slice(0, 20), hit, '']); }
  return out.slice(0, 40);
}"""

def visual(p, base, pages, out, shots=True, engine="chromium", widths=None):
    b = getattr(p, engine).launch()
    for w in (widths or WIDTHS):
        ctx = b.new_context(viewport={"width": w, "height": 900 if w >= 1024 else 800}, is_mobile=w < 768, has_touch=w < 1024, device_scale_factor=1)
        pg = ctx.new_page(); first_visit(pg, base + "/", "reject"); close_greeting(pg)
        os.makedirs(f"{out}/shots/{w}", exist_ok=True)   # (shots/<width>; with --engine webkit use a separate --out folder)
        for u, demo in pages:
            visit(pg, base + u)
            # scroll through the page first, so content that animates in on scroll is visible (for the checks and the screenshot)
            pg.evaluate("async () => { const h = () => document.documentElement.scrollHeight; for (let y = 0; y < h(); y += Math.round(innerHeight * .7)) { scrollTo({top: y, behavior: 'instant'}); await new Promise(r => setTimeout(r, 120)); } scrollTo({top: 0, behavior: 'instant'}); await new Promise(r => setTimeout(r, 900)); }")
            name = (u.strip("/") or "home").replace("/", "-")
            if shots: pg.screenshot(path=f"{out}/shots/{w}/{name}.jpg", full_page=True, type="jpeg", quality=55)
            for kind, what, val, txt in pg.evaluate(ROW_JS):
                find("medium", "visual", u, f"{kind} at {w}px: {what} ({val})", txt, shot=f"shots/{w}/{name}.jpg", steps=f"Open {u} at {w}px wide and compare the items in that row", expected="Items in the same row match: same image and card heights, buttons/links/prices on one line", actual=f"{kind}: {what} differs by {val}: {txt}")
            for kind, what, val, txt in pg.evaluate(VIS_JS, w):
                sev = {"overflow-right": "high", "text-cut": "medium", "image-stretched": "medium", "overlap": "high"}[kind]
                find(sev, "visual", u, f"{kind} at {w}px: {what}", f"{val} {txt}", shot=f"shots/{w}/{name}.jpg", steps=f"Open {u} at {w}px wide", expected="Nothing cut off, overlapping or wider than the screen", actual=f"{kind}: {what} {val} {txt}")
            sw = pg.evaluate("[document.documentElement.scrollWidth, innerWidth]")
            if sw[0] > sw[1]: find("high", "visual", u, f"Page wider than the screen at {w}px ({sw[0]} > {sw[1]})", shot=f"shots/{w}/{name}.jpg")
        ctx.close()
    b.close()

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--dist", required=True); ap.add_argument("--base", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--pages"); ap.add_argument("--no-shots", action="store_true"); ap.add_argument("--only")
    ap.add_argument("--engine", default="chromium", help="visual pass browser engine: chromium or webkit (Safari's engine)")
    ap.add_argument("--widths", help="comma-separated widths for the visual pass (default 320,390,768,1024,1440)")
    a = ap.parse_args(); base = a.base.rstrip("/"); os.makedirs(a.out, exist_ok=True)
    pages = pages_from(a.dist)
    if a.pages: pages = [x for x in pages if x[0] in a.pages.split(",")]
    only = (a.only or "functional,consistency,content,visual").split(",")
    from playwright.sync_api import sync_playwright
    extra = {}
    with sync_playwright() as p:
        if "functional" in only: print("functional ...", flush=True); functional(p, base, pages, a.out)
        if "consistency" in only: print("UI consistency ...", flush=True); extra["inventory"], extra["colours"], extra["fonts"] = consistency(p, base, pages, a.out)
        if "content" in only: print("content ...", flush=True); extra["content"] = content(p, base, pages)
        if "visual" in only: print("visual / responsive ...", flush=True); visual(p, base, pages, a.out, not a.no_shots, a.engine, [int(x) for x in a.widths.split(",")] if a.widths else None)
    if "visual" in only and not a.no_shots:     # every screenshot goes on a contact sheet; a person reviews ALL of them (never a sample)
        import sheets; print("contact sheets ...", flush=True); extra["contact_sheets"] = len(sheets.make([f"{a.out}/shots"], f"{a.out}/contact-sheets"))
    order = {"critical": 0, "high": 1, "medium": 2, "low": 3, "review": 4}
    F.sort(key=lambda f: (order[f["severity"]], f["area"], f["page"]))
    json.dump({"findings": F, **extra}, open(f"{a.out}/qa-site.json", "w"), indent=1)
    c = collections.Counter(f["severity"] for f in F)
    print("\n".join(f"[{f['severity']:8}] {f['area']:14} {f['page'][:40]:40} {f['title']}" for f in F[:120]))
    print(f"\nQA site pass: {dict(c)}  (report data: {a.out}/qa-site.json)")
    sys.exit(1 if c["critical"] or c["high"] else 0)
