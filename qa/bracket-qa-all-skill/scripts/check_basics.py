#!/usr/bin/env python3
"""Bracket website basics: automatic checks.

  check_basics.py --dist <built site folder> --base <local server URL serving that folder>
                  [--live https://domain] [--lighthouse] [--pages /,/contact,...]

Prints PASS / FAIL / MANUAL per checklist ID (see SKILL.md) and exits 1 if any automatic item fails.
--live checks the real server slowly (8 s between requests). --lighthouse runs mobile PageSpeed on every page.
"""
import argparse, json, os, re, subprocess, sys, time, urllib.request, urllib.error, html as htmlmod, datetime
from html.parser import HTMLParser
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from real_visit import visit, first_visit, tap, header_after_scroll, scroll_like_person   # NO SHORTCUTS: real visitors only

AXE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "axe.min.js")
YEAR = str(datetime.date.today().year)
R = defaultdict(list)          # id -> list of failure notes
DEMO = set()                   # noindex demo/app pages (not part of the site's own structure)
DONE = set()                   # ids that were checked
MANUAL = {"A3": "nav labels clear and consistent (auto checks count only)", "C7": "trading name + location/service area visible",
          "D5": "full-qa.md 4b real-phone checks", "G1": "server-side messages per field (submit a bad entry)", "G3": "error state keeps what was typed",
          "G6": "real test enquiry reaches the inbox; SPF/DKIM/DMARC", "I2": "full keyboard walk-through", "I6": "reduced motion respected (check each animation)",
          "J3": "Google Business Profile / Maps link if relevant, else N/A + reason", "K1": "Search Console + Bing verified, sitemap submitted",
          "K2": "uptime + form monitoring", "D7": "row alignment: qa_site.py row checks + every screenshot reviewed", "K3": "deploy backups + rollback", "K4": "legal pages current"}

def fail(i, note): DONE.add(i); R[i].append(note)
def ok(i): DONE.add(i)
def note(i, msg): MANUAL[i] = msg   # could not check automatically: listed as MANUAL, not a crash or a fail

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []; self.stack = []; self.title = ""; self._t = None; self.heads = []; self.jsonld = []; self.text = defaultdict(str)
    def handle_starttag(self, tag, a):
        a = dict(a); ctx = [t for t, _ in self.stack]
        self.tags.append((tag, a, tuple(ctx)))
        if tag not in ("meta", "link", "img", "input", "br", "hr", "source", "path", "circle", "rect", "ellipse", "use"): self.stack.append((tag, a))
        if tag == "title": self._t = "title"
        if re.fullmatch(r"h[1-6]", tag): self._t = tag; self.heads.append([tag, ""])
        if tag == "script" and a.get("type") == "application/ld+json": self._t = "ld"; self.jsonld.append("")
    def handle_endtag(self, tag):
        for k in range(len(self.stack) - 1, -1, -1):
            if self.stack[k][0] == tag: del self.stack[k:]; break
        if tag in ("title", "script") or re.fullmatch(r"h[1-6]", tag): self._t = None
    def handle_data(self, d):
        if self._t == "title": self.title += d
        elif self._t == "ld": self.jsonld[-1] += d
        elif self._t and self._t.startswith("h") and self.heads: self.heads[-1][1] += d
        ctx = [t for t, _ in self.stack]
        for region in ("footer", "header", "nav", "form"):
            if region in ctx: self.text[region] += d

def find(p, tag, **want):
    return [a for t, a, c in p.tags if t == tag and all((a.get(k) or "") == v if v is not True else k in a for k, v in want.items())]

def url_of(rel):            # file path in dist -> clean URL path
    rel = rel.replace(os.sep, "/")
    if rel == "index.html": return "/"
    if rel.endswith("/index.html"): return "/" + rel[:-10]
    return "/" + rel[:-5]

def static_checks(dist):
    files = []
    for root, _, fs in os.walk(dist):
        for f in fs:
            if f.endswith(".html") and not re.match(r"q[abc]-", f): files.append(os.path.relpath(os.path.join(root, f), dist))
    pages = {}
    for rel in sorted(files):
        p = Page(); p.feed(open(os.path.join(dist, rel), encoding="utf-8").read()); pages[rel] = p
    titles, descs = defaultdict(list), defaultdict(list)
    indexable = []
    # D6: the page's text must follow the visitor's own text size (no fixed px root size; breakpoints in em/rem, not px)
    for root, _, fs in os.walk(dist):
        for f in fs:
            if not f.endswith(".css") or "demo" in root: continue
            css = open(os.path.join(root, f), encoding="utf-8").read()
            if re.search(r"(?:^|})\s*html\s*\{[^}]*font-size:\s*\d+(?:\.\d+)?px", css): fail("D6", f"{f}: html font-size is fixed in px (use 100%)")
            px_mq = re.findall(r"@media[^{]*\((?:max|min)-width:\s*\d+px\)", css)
            if px_mq: fail("D6", f"{f}: {len(px_mq)} breakpoints in px (use em, so 200% text reflows)")
    ok("D6")
    # old-cache visitors (NO SHORTCUTS rule): every own CSS/JS file must carry a ?v= version, and one version per file across pages,
    # or a returning visitor keeps an old copy after a deploy (unversioned loader.css caused exactly this)
    vers = defaultdict(set)
    for rel in sorted(files):
        for ref in re.findall(r'(?:href|src)="(/?[^"/:][^":]*\.(?:css|js)(?:\?[^"]*)?)"', open(os.path.join(dist, rel), encoding="utf-8").read()):
            path, _, q = ref.partition("?")
            if "v=" not in q: fail("E6", f"{url_of(rel)}: {path} has no ?v= version (returning visitors may keep an old copy)")
            else: vers[path.lstrip("/")].add(q)
    for path, qs in vers.items():
        if len(qs) > 1: fail("E6", f"{path} is linked with {len(qs)} different versions {sorted(qs)[:3]}")
    for rel, p in pages.items():
        u = url_of(rel)
        robots = " ".join(a.get("content", "") for a in find(p, "meta", name="robots")).lower()
        noindex = "noindex" in robots
        demo = noindex and rel not in ("404.html", "thanks.html")   # demo apps / client concepts: generic checks only
        if demo: DEMO.add(u)
        if not noindex: indexable.append(u)
        t = htmlmod.unescape(p.title).strip(); d = (find(p, "meta", name="description") or [{}])[0].get("content", "")
        if not noindex:
            titles[t].append(u); descs[d].append(u)
            if not 30 <= len(t) <= 65: fail("F1", f"{u}: title {len(t)} chars")
            else: ok("F1")
            if not 70 <= len(d) <= 160: fail("F2", f"{u}: description {len(d)} chars")
            else: ok("F2")
        if demo:
            for a in find(p, "img"):
                if "alt" not in a: fail("F5", f"{u}: img without alt {a.get('src', '')[:40]}")
            continue
        h1 = [h for h in p.heads if h[0] == "h1"]
        (ok if len(h1) == 1 else lambda i: fail(i, f"{u}: {len(h1)} h1"))("F3")
        last = 0
        for tag, _ in p.heads:
            lv = int(tag[1])
            if last and lv > last + 1: fail("F4", f"{u}: {tag} after h{last}"); break
            last = lv
        else: ok("F4")
        for a in find(p, "img"):
            if "alt" not in a: fail("F5", f"{u}: img without alt {a.get('src', '')[:40]}")
            if not (a.get("width") and a.get("height")) and "aspect-ratio" not in a.get("style", ""): fail("E2", f"{u}: img without width/height {a.get('src', '')[:40]}")
            src = a.get("src", "")
            ss = [c.strip().split(" ")[0] for c in a.get("srcset", "").split(",") if c.strip()]
            modern_srcset = ss and all(re.search(r"\.(webp|avif|svg)(\?|$)", c, re.I) for c in ss)   # JPG/PNG src is then only the old-browser fallback
            if re.search(r"\.(png|jpe?g|gif)(\?|$)", src, re.I) and not modern_srcset and not re.search(r"icon|og-image|logo", src): fail("E1", f"{u}: {src[:50]}")
        ok("F5"); ok("E2"); ok("E1")
        can = (find(p, "link", rel="canonical") or [{}])[0].get("href", "")
        if not noindex:
            exp = "https://" if can else ""
            if not can.startswith("https://") or not can.rstrip("/").endswith(u.rstrip("/")): fail("F8", f"{u}: canonical {can or 'missing'}")
            else: ok("F8")
            og = {a.get("property"): a.get("content", "") for a in find(p, "meta") if a.get("property", "").startswith("og:")}
            tw = {a.get("name"): a.get("content", "") for a in find(p, "meta") if a.get("name", "").startswith("twitter:")}
            miss = [k for k in ("og:title", "og:description", "og:url", "og:image", "og:image:width", "og:image:height", "og:image:alt") if not og.get(k)] + [k for k in ("twitter:card",) if not tw.get(k)]
            if miss: fail("F9", f"{u}: missing {miss}")
            else: ok("F9")
        icons = [a.get("rel", "") + " " + a.get("sizes", "") + " " + a.get("href", "") for a in find(p, "link") if "icon" in a.get("rel", "") or a.get("rel") == "manifest"]
        if not any(".svg" in i for i in icons) or not any("apple-touch-icon" in i for i in icons): fail("F10", f"{u}: icons {icons}")
        if not any(i.startswith("manifest") for i in icons): fail("F10", f"{u}: no web app manifest")
        types = []
        for j in p.jsonld:
            try:
                d = json.loads(j); items = d.get("@graph", [d]) if isinstance(d, dict) else d
                def walk(x):
                    if isinstance(x, dict):
                        t = x.get("@type"); types.extend(t if isinstance(t, list) else [t] if t else [])
                        for v in x.values(): walk(v)
                    elif isinstance(x, list):
                        for v in x: walk(v)
                walk(items)
            except Exception as e: fail("F11", f"{u}: invalid JSON-LD ({e})")
        if not noindex:
            if not any(t in types for t in ("Organization", "LocalBusiness", "ProfessionalService")): fail("F11", f"{u}: no Organization/LocalBusiness schema ({types})")
            if u != "/" and "BreadcrumbList" not in types: fail("F11", f"{u}: no BreadcrumbList")
        ok("F11")
        html_tag = find(p, "html")
        if not html_tag or not html_tag[0].get("lang"): fail("F12", f"{u}: no lang")
        else: ok("F12")
        vp = (find(p, "meta", name="viewport") or [{}])[0].get("content", "")
        if "width=device-width" not in vp or re.search(r"user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b", vp): fail("D4", f"{u}: viewport '{vp}'")
        else: ok("D4")
        if rel in ("404.html", "thanks.html") and not noindex: fail("F13", f"{u} is indexable")
        else: ok("F13")
        res = [a.get("src", "") for t, a, c in p.tags if t in ("img", "script", "iframe", "source", "video", "audio")] + [a.get("href", "") for a in find(p, "link")]
        mixed = [r for r in res if r.startswith("http://")]
        if mixed: fail("H5", f"{u}: {mixed[:2]}")
        else: ok("H5")
        # header / nav / footer / landmarks
        if True:
            hdr = [(t, a, c) for t, a, c in p.tags if "header" in c]
            if not any(t == "a" and a.get("href") in ("/", "/index.html", "./", "index.html", "../") for t, a, c in hdr): fail("A2", f"{u}: no logo link to home in header")
            else: ok("A2")
            navlinks = [a for t, a, c in p.tags if t == "a" and "nav" in c and "header" in c and a.get("href")]
            if not navlinks: fail("A3", f"{u}: no nav links in header")
            elif not noindex and u not in ("/404", "/thanks") and not any(a.get("aria-current") == "page" for t, a, c in p.tags if t == "a" and "nav" in c):
                if any((a.get("href", "").rstrip("/") or "/") == (u.rstrip("/") or "/") for a in navlinks): fail("A4", f"{u}: no aria-current on its nav link")
            ok("A3"); ok("A4")
            first_a = next((a for t, a, c in p.tags if t == "a"), {})
            if not first_a.get("href", "").startswith("#"): fail("A6", f"{u}: first link is not a skip link")
            else: ok("A6")
            for lm in ("header", "nav", "main", "footer"):
                if not find(p, lm): fail("I5", f"{u}: no <{lm}>")
            ok("I5")
            foot = [(t, a) for t, a, c in p.tags if "footer" in c]
            fh = [a.get("href", "") for t, a in foot if t == "a"]
            ft = p.text["footer"].lower()
            if not any(h.startswith("mailto:") for h in fh) or not any(h.startswith(("tel:", "https://wa.me/")) for h in fh): fail("C1", f"{u}: footer email/phone links")
            else: ok("C1")
            if len(fh) < 6: fail("C2", f"{u}: only {len(fh)} footer links")
            else: ok("C2")
            if not any("privacy" in h for h in fh): fail("C3", f"{u}: no privacy link in footer")
            else: ok("C3")
            if not any(re.search(r"terms", h) for h in fh): fail("C4", f"{u}: no terms link in footer")
            else: ok("C4")
            if "cookie" not in ft: fail("C5", f"{u}: no cookie settings in footer")
            else: ok("C5")
            yr = any(a.get("id") == "year" for t, a in foot)
            if not yr and YEAR not in ft: fail("C6", f"{u}: no current year")
            else: ok("C6")
            allh = [a.get("href", "") for t, a, c in p.tags if t == "a"]
            if not any(h.startswith(("tel:", "https://wa.me/", "mailto:")) or h.rstrip("/").endswith("/contact") for h in allh): fail("B2", f"{u}: no contact route")
            else: ok("B2")
            for h in allh:
                if h.startswith("tel:") and not re.fullmatch(r"tel:\+\d{7,15}", h): fail("B3", f"{u}: {h}")
                if h.startswith("https://wa.me/") and not re.match(r"https://wa\.me/\d{7,15}(\?|$)", h): fail("B3", f"{u}: {h[:40]}")
                if h.startswith("mailto:") and not re.fullmatch(r"mailto:[^@\s]+@[^@\s]+\.[a-z]{2,}(\?.*)?", h): fail("B3", f"{u}: {h}")
            ok("B3")
            for t, a, c in p.tags:
                if t == "a" and a.get("target") == "_blank" and "noopener" not in a.get("rel", "") and "noreferrer" not in a.get("rel", ""): fail("K5", f"{u}: target=_blank without noopener {a.get('href', '')[:40]}")
            ok("K5")
        # forms
        for t, a, c in p.tags:
            if t in ("input", "select", "textarea") and "form" in c and a.get("type") not in ("hidden", "submit", "button") and "tabindex" not in a:
                iid = a.get("id")
                labelled = (iid and any(la.get("for") == iid for la in find(p, "label"))) or a.get("aria-label") or "label" in c
                if not labelled: fail("G4", f"{u}: input {a.get('name')} without label")
                if a.get("name") == "email" and a.get("type") != "email": fail("G4", f"{u}: email input type")
                if t == "input" and re.fullmatch(r"(phone|tel|mobile|whatsapp)", a.get("name", "")) and a.get("type") != "tel": fail("G4", f"{u}: phone input type")
                if a.get("name") in ("name", "email") and not a.get("autocomplete"): fail("G4", f"{u}: {a.get('name')} without autocomplete")
        if find(p, "form"):
            ok("G4")
            if not any(a.get("name") in ("website", "url", "hp", "honeypot") or "hp" in a.get("class", "") for t, a, c in p.tags if t == "input" and "form" in c): fail("G2", f"{u}: no honeypot field")
            else: ok("G2")
            if "privacy" not in p.text["form"].lower() and not any("privacy" in a.get("href", "") for t, a, c in p.tags if t == "a" and "form" in c): fail("G5", f"{u}: no privacy note at the form")
            else: ok("G5")
            if any(a.get("required") is not None or "required" in a for t, a, c in p.tags if t in ("input", "textarea", "select") and "form" in c): ok("G1")
            else: fail("G1", f"{u}: no required fields")
        src = open(os.path.join(dist, rel), encoding="utf-8").read()
        if re.search(r"<script[^>]+src=\"https?://(?!static\.cloudflareinsights\.com)[^\"]+\"(?![^>]*\b(async|defer)\b)[^>]*>", src): fail("E7", f"{u}: render-blocking third-party script")
        if re.search(r"googletagmanager\.com/gtag/js", src): fail("J1", f"{u}: gtag loaded directly in HTML (must wait for consent)")
        ok("J1"); ok("E7")
        ok("E3")
    for t, us in titles.items():
        if len(us) > 1: fail("F1", f"duplicate title on {us}")
    for d, us in descs.items():
        if len(us) > 1: fail("F2", f"duplicate description on {us}")
    # site files
    sm = open(os.path.join(dist, "sitemap.xml"), encoding="utf-8").read() if os.path.exists(os.path.join(dist, "sitemap.xml")) else ""
    locs = [re.sub(r"^https?://[^/]+", "", l) or "/" for l in re.findall(r"<loc>([^<]+)</loc>", sm)]
    if not sm: fail("F6", "no sitemap.xml")
    else:
        miss = [u for u in indexable if u not in locs and u not in ("/demo-cafe", "/booking")]
        extra = [l for l in locs if l not in indexable]
        if miss: fail("F6", f"indexable pages missing from sitemap: {miss}")
        if extra: fail("F6", f"sitemap lists noindex/unknown pages: {extra}")
        ok("F6")
    rb = open(os.path.join(dist, "robots.txt"), encoding="utf-8").read() if os.path.exists(os.path.join(dist, "robots.txt")) else ""
    if not rb or "Sitemap:" not in rb or re.search(r"(?m)^Disallow:\s*/\s*$", rb): fail("F7", "robots.txt missing, no Sitemap line, or blocks everything")
    else: ok("F7")
    if not os.path.exists(os.path.join(dist, "llms.txt")): fail("F15", "no llms.txt")
    else: ok("F15")
    ht = os.path.join(dist, ".htaccess")
    if os.path.exists(ht) and not re.search(r"ErrorDocument\s+404\s+/404", open(ht).read()): fail("H1", ".htaccess has no ErrorDocument 404")
    if not os.path.exists(os.path.join(dist, "404.html")): fail("H1", "no 404.html")
    ok("H1")
    css = "".join(open(os.path.join(r, f), encoding="utf-8", errors="ignore").read() for r, _, fs in os.walk(dist) for f in fs if f.endswith(".css"))
    for ff in re.findall(r"@font-face\s*{[^}]*}", css):
        if "woff2" not in ff or "font-display" not in ff: fail("E7", "@font-face without woff2 or font-display"); break
    if re.search(r"fonts\.googleapis|fonts\.gstatic", css + "".join(open(os.path.join(dist, r), encoding="utf-8").read() for r in files)): fail("E7", "Google-hosted fonts (self-host instead)")
    if "googletagmanager" in "".join(open(os.path.join(dist, r), encoding="utf-8").read() for r in files) and not os.path.exists(os.path.join(dist, "consent.js")): fail("J1", "analytics without a consent script")
    if not any(u.rstrip("/").endswith("terms") for u in indexable): fail("C4", "no terms page")
    return_urls = [url_of(r) for r in sorted(files)]
    contact = pages.get("contact.html")
    if contact:
        hs = [a.get("href", "") for a in find(contact, "a")]
        if not (find(contact, "form") and any(h.startswith("mailto:") for h in hs) and any(h.startswith(("tel:", "https://wa.me/")) for h in hs)): fail("B4", "contact page missing a channel")
        else: ok("B4")
    return [url_of(r) for r in sorted(files)], indexable

def runtime_checks(base, urls):
    from playwright.sync_api import sync_playwright
    axe = open(AXE, encoding="utf-8").read()
    links = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        phone = {k: v for k, v in p.devices["Pixel 7"].items() if k != "default_browser_type"}
        sizes = [("320", {"viewport": {"width": 320, "height": 640}, "is_mobile": True, "has_touch": True, "device_scale_factor": 2}),
                 ("phone", phone), ("tablet", {"viewport": {"width": 768, "height": 1024}}), ("desktop", {"viewport": {"width": 1440, "height": 900}})]
        ctxs = {}
        for n, a in sizes:
            ctxs[n] = b.new_context(bypass_csp=True, **a)
            first_visit(ctxs[n].new_page(), base + "/", "reject")   # NO SHORTCUTS: a real visitor sits through the intro and taps Reject; nothing pre-set
        for u in urls:
            for n, _ in sizes:
                pg = ctxs[n].new_page(); errs = []
                pg.on("console", lambda m: errs.append(m.text + " @ " + str(m.location.get("url"))) if m.type == "error" else None)
                r, _ = visit(pg, base + u)
                if u == "/404":
                    (ok if r.status == 404 else lambda i: fail(i, f"/404 returns {r.status}"))("H1")
                w = pg.evaluate("[document.documentElement.scrollWidth, innerWidth]")
                if w[0] > w[1]: fail("D1", f"{u} @{n}: {w[0]} > {w[1]}")
                else: ok("D1")
                if n == "phone" and u in DEMO:
                    errs2 = [e for e in errs if "cloudflareinsights" not in e and "/cdn-cgi/" not in e]
                    if errs2: fail("H4", f"{u}: {errs2[:2]}")
                    for h in pg.evaluate("[...document.querySelectorAll('a[href]')].map(a => a.href)"): links.setdefault(h.split("#")[0], u)
                elif n == "phone":
                    errs2 = [e for e in errs if "cloudflareinsights" not in e and "/cdn-cgi/" not in e and not (u == "/404" and "404" in e)]
                    if errs2: fail("H4", f"{u}: {errs2[:2]}")
                    else: ok("H4")
                    st = pg.evaluate("(() => { const h = document.querySelector('header'); return h ? getComputedStyle(h).position : 'none'; })()")
                    if u not in DEMO:
                        if st not in ("sticky", "fixed"): fail("A1", f"{u}: header position {st}")
                        else:
                            hs = header_after_scroll(pg)
                            if hs and not hs["ok"]: fail("A1", f"{u}: header not on screen after scrolling {hs}")
                            if hs: scroll_like_person(pg, -6000); time.sleep(0.5)   # back to the top, as a person would, before the first-screen checks
                        ok("A1")
                    lz = pg.evaluate("[...document.images].filter(i => i.loading === 'lazy' && i.getBoundingClientRect().top < innerHeight && i.offsetWidth > 120).map(i => i.src.split('/').pop())")
                    if lz and u not in DEMO: fail("E3", f"{u}: lazy image in the first screen {lz[:2]}")
                    ok("E3")
                    small = pg.evaluate("""[...document.querySelectorAll('header a, header button, nav a, .btn, button, footer a, input, select, textarea, [role=button]')].filter(e => { const w = e.offsetWidth, h = e.offsetHeight, s = getComputedStyle(e);
                        return w > 0 && h > 0 && s.visibility !== 'hidden' && !e.closest('[hidden]') && e.getAttribute('tabindex') !== '-1' && ((h < 44 && w < 44) || h < 24); }).map(e => (e.textContent.trim() || e.getAttribute('aria-label') || e.name || e.className).slice(0, 25) + ' ' + e.offsetWidth + 'x' + e.offsetHeight)""")
                    if small: fail("D2", f"{u}: {small[:4]}")
                    else: ok("D2")
                    fs = pg.evaluate("""(() => { const w = {}; document.querySelectorAll('main p, main li').forEach(e => { const cs = getComputedStyle(e); if (e.offsetHeight && cs.visibility !== 'hidden' && e.closest('[hidden]') === null && parseFloat(cs.opacity) > 0 && !e.closest('[aria-hidden=true]')) { const s = Math.round(parseFloat(getComputedStyle(e).fontSize)); w[s] = (w[s] || 0) + e.textContent.length; } });
                        const b = +Object.entries(w).sort((x, y) => y[1] - x[1])[0]?.[0] || 16; let tiny = [];
                        document.querySelectorAll('main *, footer *').forEach(e => { if (!e.children.length && e.textContent.trim().length > 2 && e.offsetHeight) { const s = parseFloat(getComputedStyle(e).fontSize); if (s < 12) tiny.push(e.tagName + ' ' + s + 'px ' + e.textContent.trim().slice(0, 15)); } });
                        return [b, tiny.slice(0, 3)]; })()""")
                    if fs[0] < 16: fail("D3", f"{u}: body text {fs[0]}px")
                    if fs[1]: fail("D3", f"{u}: tiny text {fs[1]}")
                    ok("D3")
                    pg.add_script_tag(content=axe)
                    v = pg.evaluate("async () => (await axe.run(document, {runOnly: ['wcag2a','wcag2aa','wcag21aa','wcag22aa']})).violations.filter(v => ['serious','critical'].includes(v.impact)).map(v => v.id + ':' + v.nodes.length)")
                    if v: fail("I7", f"{u}: {v}"); [fail("I1", f"{u}: {x}") for x in v if x.startswith("color-contrast")]; [fail("I4", f"{u}: {x}") for x in v if x.split(':')[0] in ("label", "button-name", "link-name", "image-alt", "select-name")]
                    ok("I7"); ok("I1"); ok("I4")
                    for h in pg.evaluate("[...document.querySelectorAll('a[href]')].map(a => a.href)"):
                        links.setdefault(h.split("#")[0], u)
                if n in ("phone", "desktop") and u not in ("/404", "/thanks") and u not in DEMO:
                    vh = pg.evaluate("innerHeight")
                    cta = pg.evaluate("""(vh) => [...document.querySelectorAll('main a.btn, main a[href*="contact"], main a[href^="https://wa.me"], main a[href^="tel:"], main button, header a.btn')].some(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= vh; })""", vh)
                    (ok if cta else lambda i: fail(i, f"{u} @{n}: no call-to-action button above the fold"))("B1")
                if n == "desktop" and u not in DEMO:
                    foc = pg.evaluate("""(() => { const els = [...document.querySelectorAll('main a[href], main button')].filter(e => e.offsetWidth).slice(0, 5); const bad = [];
                        els.forEach(e => { const a = getComputedStyle(e); const o1 = a.outlineStyle + a.outlineWidth + a.boxShadow; e.focus({focusVisible: true}); const b = getComputedStyle(e); if (b.outlineStyle === 'none' && b.boxShadow === a.boxShadow && b.boxShadow === 'none') bad.push(e.textContent.trim().slice(0, 20)); e.blur(); }); return bad; })()""")
                    if foc: fail("I3", f"{u}: no visible focus on {foc[:3]}")
                    else: ok("I3")
                pg.close()
        # menu (A5) on a phone, once per few pages
        for u in [x for x in urls if x in ("/", "/contact", "/services")] or urls[:2]:
            pg = ctxs["phone"].new_page(); visit(pg, base + u)
            # find the real mobile menu button (any site, not only Bracket's own ids)
            SEL = "#menuToggle, .menu-btn, .menu-toggle, .nav-toggle, .hamburger, header button[aria-controls], header button[aria-expanded], header [aria-label*='menu' i]"
            try: btn = pg.locator(SEL).filter(visible=True)   # Playwright 1.51+
            except TypeError: btn = pg.locator(SEL + " >> visible=true")
            if btn.count() == 0 or not pg.query_selector("header"):
                note("A5", f"{u}: no mobile menu button or <header> found; check the menu by hand")
            else:
                header_after_scroll(pg, 1500); time.sleep(1.0); y0 = pg.evaluate("Math.round(scrollY)")
                btn = btn.first; tap(pg, btn); time.sleep(0.6)   # a real tap, not a JS click
                st = pg.evaluate("""(sel) => { const b = [...document.querySelectorAll(sel)].find(e => e.offsetParent !== null) || document.querySelector(sel);
                    const id = b && b.getAttribute('aria-controls'); const m = (id && document.getElementById(id)) || document.querySelector('.mobile-nav, .mobile-menu, nav[aria-expanded="true"], [data-menu-open], header nav');
                    if (!m) return null; const r = m.getBoundingClientRect(), h = document.querySelector('header').getBoundingClientRect();
                    return [getComputedStyle(m).visibility, Math.round(r.top), Math.round(r.bottom), innerHeight, Math.round(h.top)]; }""", SEL)
                if st is None: note("A5", f"{u}: menu opened but its panel couldn't be found; check by hand")
                else:
                    if st[0] != "visible" or st[1] > 0 or abs(st[2] - st[3]) > 1 or st[4] != 0: fail("A5", f"{u}: menu {st}")
                    pg.keyboard.press("Escape"); time.sleep(0.5)
                    if pg.evaluate("(sel) => { const b=[...document.querySelectorAll(sel)].find(e=>e.offsetParent!==null); return b ? b.getAttribute('aria-expanded') : null }", SEL) == "true": fail("A5", f"{u}: Esc doesn't close the menu")
                    if abs(pg.evaluate("Math.round(scrollY)") - y0) > 2: fail("A5", f"{u}: page moved after closing the menu")
                    ok("A5")
            pg.close()
        # consent (J1, J2): fresh visitor
        c = b.new_context(**phone); pg = c.new_page(); visit(pg, base + "/"); time.sleep(1.5)
        if [k["name"] for k in c.cookies() if k["name"].startswith(("_ga", "_gid"))]: fail("J1", "analytics cookies before consent")
        else: ok("J1")
        btns = pg.evaluate("[...document.querySelectorAll('.ck button, [class*=cookie] button, [id*=cookie] button')].map(b => [b.textContent.trim(), b.offsetWidth, b.offsetHeight])")
        if len(btns) < 2: fail("J2", f"no Accept/Reject buttons: {btns}")
        elif abs(btns[0][1] - btns[1][1]) > 4 or abs(btns[0][2] - btns[1][2]) > 4: fail("J2", f"Accept/Reject not equal: {btns}")
        else: ok("J2")
        c.close()
        # links (H3): internal via local server, external via HEAD/GET (slow, polite)
        req = p.request.new_context(ignore_https_errors=True)
        for h, src in sorted(links.items()):
            if not h.startswith("http"): continue
            internal = h.startswith(base)
            try:
                rr = req.head(h, timeout=15000, max_redirects=5) if internal else req.get(h, timeout=20000, max_redirects=5)
                s = rr.status
                if internal and s >= 400 and not h.rstrip("/").endswith("/404"): fail("H3", f"{h} ({s}) linked from {src}")
                if not internal and s >= 400 and s not in (401, 403, 429, 999): fail("H3", f"{h} ({s}) linked from {src}")
            except Exception as e:
                if not internal: fail("H3", f"{h} (no response) linked from {src}")
            if not internal: time.sleep(1.5)
        ok("H3")
        b.close()

def live_checks(live, staging=None):
    import ssl
    def get(u, method="GET", headers=None, redirect=False):
        time.sleep(8)
        h = {"User-Agent": "bracket-basics-check", **(headers or {})}
        class NR(urllib.request.HTTPRedirectHandler):
            def redirect_request(self, *a, **k): return None
        op = urllib.request.build_opener() if redirect else urllib.request.build_opener(NR)
        try: r = op.open(urllib.request.Request(u, headers=h, method=method), timeout=30); return r.status, dict(r.headers), r.read(200000)
        except urllib.error.HTTPError as e: return e.code, dict(e.headers), b""
        except Exception as e: return 0, {}, str(e).encode()
    host = re.sub(r"^https?://", "", live).rstrip("/")
    s, h, _ = get("http://" + host + "/"); loc = h.get("Location", "")
    (ok if s in (301, 308) and loc.startswith("https://") else lambda i: fail(i, f"http:// -> {s} {loc}"))("H2")
    alt = ("www." + host) if not host.startswith("www.") else host[4:]
    s, h, _ = get("https://" + alt + "/"); loc = h.get("Location", "")
    (ok if s in (301, 308) and host in loc else lambda i: fail(i, f"https://{alt} -> {s} {loc}"))("F14")
    s, h, body = get(live + "/", headers={"Accept-Encoding": "gzip, br"})
    hl = {k.lower(): v for k, v in h.items()}
    if "strict-transport-security" not in hl: fail("H2", "no HSTS header")
    miss = [k for k in ("content-security-policy", "x-content-type-options", "referrer-policy", "permissions-policy") if k not in hl]
    if "x-frame-options" not in hl and "frame-ancestors" not in hl.get("content-security-policy", ""): miss.append("frame-ancestors/x-frame-options")
    if miss: fail("H6", f"missing {miss}")
    else: ok("H6")
    if hl.get("content-encoding") not in ("gzip", "br"): fail("E6", f"HTML not compressed ({hl.get('content-encoding')})")
    if "no-cache" not in hl.get("cache-control", "") and "max-age=0" not in hl.get("cache-control", "") and "no-store" not in hl.get("cache-control", ""): fail("E6", f"HTML cache-control '{hl.get('cache-control')}'")
    css = re.search(rb'href="/?([^"]+\.css\?v=[^"]+)"', body)
    if css:
        s, h, _ = get(live + "/" + css.group(1).decode(), headers={"Accept-Encoding": "gzip, br"})
        hl2 = {k.lower(): v for k, v in h.items()}
        m = re.search(r"max-age=(\d+)", hl2.get("cache-control", "")); exp = hl2.get("expires")
        if not ((m and int(m.group(1)) >= 604800) or exp): fail("E6", f"CSS cache '{hl2.get('cache-control')}'")
        if hl2.get("content-encoding") not in ("gzip", "br"): fail("E6", "CSS not compressed")
    ok("E6")
    s, _, _ = get(live + "/this-page-does-not-exist-" + str(int(time.time())))
    (ok if s == 404 else lambda i: fail(i, f"missing page returns {s}"))("H1")
    for f in ("/.env", "/.htaccess", "/.chat-knowledge.json", "/send.php.bak"):
        s, _, _ = get(live + f)
        if s == 200: fail("H7", f"{f} is downloadable")
    ok("H7")
    # G6 (DNS part): SPF, DKIM (common selectors), DMARC for the sending domain
    def txt(n):
        try: return subprocess.run(["dig", "+short", "TXT", n], capture_output=True, text=True, timeout=20).stdout
        except Exception: return ""
    dom = host[4:] if host.startswith("www.") else host
    if "v=spf1" not in txt(dom): fail("G6", f"no SPF record for {dom}")
    if not any("v=DKIM1" in txt(f"{sel}._domainkey.{dom}") for sel in ("default", "google", "selector1", "selector2", "k1", "mail")): fail("G6", f"no DKIM record found for {dom} (checked common selectors)")
    dm = txt("_dmarc." + dom)
    if "v=DMARC1" not in dm: fail("G6", f"no DMARC record for {dom}")
    elif "p=none" in dm: print(f"  note: DMARC for {dom} is monitoring only (p=none); move to p=quarantine once reports look clean")
    if staging:
        s, _, _ = get(staging + "/")
        (ok if s == 401 else lambda i: fail(i, f"staging returns {s} without a password"))("K6")

def lighthouse(base, urls):
    chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    for u in urls:
        if u in ("/404", "/thanks", "/demo-cafe", "/booking"): continue
        out = f"/tmp/bk-lh-{re.sub(r'[^a-z0-9]+', '_', u) or 'home'}.json"
        subprocess.run(["npx", "-y", "lighthouse@12", base + u, "--quiet", "--output=json", f"--output-path={out}", "--chrome-flags=--headless=new --no-first-run",
                        "--blocked-url-patterns=*cloudflareinsights.com/cdn-cgi/rum*"], env=dict(os.environ, CHROME_PATH=chrome), capture_output=True)
        d = None
        for attempt in range(2):
            if attempt: subprocess.run(["npx", "-y", "lighthouse@12", base + u, "--quiet", "--output=json", f"--output-path={out}", "--chrome-flags=--headless=new --no-first-run",
                                        "--blocked-url-patterns=*cloudflareinsights.com/cdn-cgi/rum*"], env=dict(os.environ, CHROME_PATH=chrome), capture_output=True)
            try:
                d = json.load(open(out))
                if d["categories"]["performance"]["score"] is not None: break
            except Exception: d = None
        if not d or d["categories"]["performance"]["score"] is None: fail("E4", f"{u}: lighthouse gave no score twice"); continue
        perf = round(d["categories"]["performance"]["score"] * 100); a = d["audits"]
        cls = a["cumulative-layout-shift"]["numericValue"]; tbt = a["total-blocking-time"]["numericValue"]; kb = a["total-byte-weight"]["numericValue"] / 1024
        print(f"  lighthouse {u:42} perf {perf}  CLS {cls:.3f}  TBT {tbt:.0f}ms  {kb:.0f} KB", flush=True)
        if perf < 90: fail("E4", f"{u}: mobile performance {perf}")
        if cls > 0.05 or tbt > 200: fail("E5", f"{u}: CLS {cls:.3f}, TBT {tbt:.0f}ms")
        if kb > 1536: fail("E8", f"{u}: {kb:.0f} KB")
        os.remove(out)
    ok("E4"); ok("E5"); ok("E8")

ALL = ["A1","A2","A3","A4","A5","A6","B1","B2","B3","B4","C1","C2","C3","C4","C5","C6","C7","D1","D2","D3","D4","D5","D6","D7","E1","E2","E3","E4","E5","E6","E7","E8",
       "F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","F12","F13","F14","F15","G1","G2","G3","G4","G5","G6","H1","H2","H3","H4","H5","H6","H7",
       "I1","I2","I3","I4","I5","I6","I7","J1","J2","J3","J4","K1","K2","K3","K4","K5","K6"]

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--dist", required=True); ap.add_argument("--base", required=True); ap.add_argument("--live"); ap.add_argument("--staging")
    ap.add_argument("--lighthouse", action="store_true"); ap.add_argument("--pages"); ap.add_argument("--json")
    a = ap.parse_args(); base = a.base.rstrip("/")
    urls, indexable = static_checks(a.dist)
    if a.pages: urls = [u for u in urls if u in a.pages.split(",")]
    runtime_checks(base, urls)
    if a.live: live_checks(a.live.rstrip("/"), a.staging)
    if a.lighthouse: lighthouse(base, urls)
    # J4: same email/phone everywhere (footer vs contact vs schema)
    emails = set(re.findall(r"mailto:([^\"?]+)", "".join(open(os.path.join(a.dist, f), encoding="utf-8").read() for f in ("index.html", "contact.html") if os.path.exists(os.path.join(a.dist, f)))))
    (ok if len(emails) <= 1 else lambda i: fail(i, f"different emails: {emails}"))("J4")
    nfail = 0; out = {}
    for i in ALL:
        if R.get(i): st = "FAIL"; nfail += 1
        elif i in DONE: st = "PASS"
        elif i in MANUAL: st = "MANUAL"
        else: st = "NOT RUN"
        out[i] = {"status": st, "notes": R.get(i, [])[:12], "manual": MANUAL.get(i, "")}
        line = f"{i:4} {st:7}"
        if st == "FAIL": line += " " + " | ".join(R[i][:4]) + (f" (+{len(R[i]) - 4} more)" if len(R[i]) > 4 else "")
        elif st in ("MANUAL", "NOT RUN"): line += " " + (MANUAL.get(i) or "needs --live / --lighthouse")
        print(line)
    if a.json: json.dump(out, open(a.json, "w"), indent=1)
    print(f"\nWebsite basics: {'PASS' if not nfail else 'FAIL: ' + str(nfail) + ' item(s) missing'} (automatic checks; MANUAL rows still need a person/real phone)")
    sys.exit(1 if nfail else 0)
