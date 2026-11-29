#!/usr/bin/env python3
"""Bracket QA: real visitor journeys. NO SHORTCUTS.

Every visitor type x every way in x every browser engine, starting from what a real person has:
nothing is pre-set in localStorage, sessionStorage, cookies or flags. Each check runs on the FIRST load,
before any refresh. Results are PASS / FAIL / NOT TESTED. A pass from an emulation that isn't the real thing
(in-app browser user agents) is reported as NOT TESTED; a failure there is still a FAIL.

  python3 journeys.py --base http://127.0.0.1:8796 --out <dir> [--engine phone-webkit,...] [--auth-env DEV_AUTH]
  Old cached version (a returning visitor after a deploy), with a kept browser profile:
  python3 journeys.py --base https://dev.domain --profile <dir> --phase before     # before the deploy
  python3 journeys.py --base https://dev.domain --profile <dir> --phase after      # after the deploy
"""
import argparse, json, os, re, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from real_visit import wait_ready, cookie_banner, answer_banner, header_after_scroll, tap

IG_UA = {"iphone": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 385.0.0.31.94 (iPhone15,2; iOS 18_5; en_GB; en-GB; scale=3.00; 1179x2556; 742108338)",
         "android": "Mozilla/5.0 (Linux; Android 15; Pixel 7 Build/AP3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/136.0.0.0 Mobile Safari/537.36 Instagram 385.0.0.31.94 Android (35/15; 420dpi; 1080x2400; Google; Pixel 7; panther; panther; en_GB; 742108338)"}
FB_UA = {"iphone": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/500.0.0.0;FBBV/1;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/18.5;FBSS/3;FBCR/;FBID/phone;FBLC/en_GB;FBOP/5]",
         "android": "Mozilla/5.0 (Linux; Android 15; Pixel 7 Build/AP3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/136.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/500.0.0.0;]"}

WAYS = {   # name -> (path + query, referer)
    "typed":      ("/", None),
    "google":     ("/", "https://www.google.com/"),
    "instagram":  ("/?utm_source=instagram&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAAaZ_qa", "https://l.instagram.com/"),
    "whatsapp":   ("/?utm_source=whatsapp&utm_medium=chat", None),
    "inner-page": ("/contact", "https://www.google.com/"),
    "back-forward": ("/", None),
    "refresh":    ("/", None),
    "new-tab":    ("/", None),
    "in-app-instagram": ("/?utm_source=instagram&fbclid=PAZXh0bgNhZW0CMTEAAaZ_qa", "https://l.instagram.com/"),
    "in-app-facebook-whatsapp": ("/?fbclid=IwAR_qa", "https://lm.facebook.com/"),
}
VISITORS = ["new", "rejected", "accepted", "returning"]
CF_FAIL = set()
NO_BANNER = False

def engines(p):
    def dev(name): return {k: v for k, v in p.devices[name].items() if k != "default_browser_type"}
    return {"phone-chromium": ("chromium", dev("Pixel 7"), "android"),
            "phone-webkit": ("webkit", dev("iPhone 14"), "iphone"),
            "desktop-chromium": ("chromium", {"viewport": {"width": 1440, "height": 900}}, None),
            "desktop-webkit": ("webkit", {"viewport": {"width": 1440, "height": 900}}, None),
            "desktop-firefox": ("firefox", {"viewport": {"width": 1440, "height": 900}}, None),
            "phone-firefox": ("firefox", {"viewport": {"width": 390, "height": 844}, "has_touch": True}, None),
            "desktop-edge": ("chromium:msedge", {"viewport": {"width": 1440, "height": 900}}, None)}

# ---------------- checks on the page as it is right now (first load, no refresh) ----------------
LATEST_JS = r"""async () => {
  const refs = d => [...d.querySelectorAll('link[rel=stylesheet][href], script[src]')].map(e => e.getAttribute('href') || e.getAttribute('src')).filter(u => !/^(https?:)?\/\//.test(u) || u.startsWith(location.origin)).map(u => new URL(u, location.href).pathname + new URL(u, location.href).search).sort();
  const mine = refs(document);
  let fresh = null; try { const r = await fetch(location.href, {cache: 'no-store', credentials: 'include'}); fresh = refs(new DOMParser().parseFromString(await r.text(), 'text/html')); } catch (e) {}
  const loaded = performance.getEntriesByType('resource').map(e => new URL(e.name)).filter(u => u.origin === location.origin && /\.(css|js)$/.test(u.pathname)).map(u => u.pathname + u.search);
  const unversioned = mine.filter(u => /\.(css|js)(\?|$)/.test(u) && !/[?&]v=/.test(u));
  return { mine, fresh, unversioned, staleHtml: fresh ? fresh.filter(u => !mine.includes(u)) : null,   // scripts add tags later, so only the server's own refs must all be here
           notLoaded: mine.filter(u => /\.css(\?|$)/.test(u) && !loaded.includes(u) && !performance.getEntriesByName(new URL(u, location.href).href).length) };
}"""

HIDDEN_JS = r"""() => {   // content that should have animated in but is still invisible on screen
  const out = []; document.querySelectorAll('main h1, main h2, main h3, main p, main .btn, main img, main li').forEach(e => {
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight * .8) return;   // reveal-on-scroll starts a little above the bottom edge
    if (e.closest('[hidden],[aria-hidden=true],.sr-only,details:not([open]),[role=listbox],[role=menu],.dd-menu')) return;
    let o = 1, closedPopup = false; for (let n = e; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); o *= parseFloat(cs.opacity); if (parseFloat(cs.opacity) < .15 && cs.pointerEvents === 'none') closedPopup = true; }
    if (closedPopup) return;   // a closed dropdown or popover is invisible on purpose
    if (o < .15 || getComputedStyle(e).visibility === 'hidden') out.push(e.tagName + ' ' + (e.textContent || e.alt || '').trim().slice(0, 30));
  }); return out.slice(0, 5);
}"""

def settle_hidden(pg, limit=2.5):
    """Content still invisible after a fade-in has had time to finish (2.5 s) counts as stuck."""
    t0 = time.time()
    while True:
        h = pg.evaluate(HIDDEN_JS)
        if not h or time.time() - t0 > limit: return h
        time.sleep(0.25)

def check_page(pg, kind, visitor, base, ctx_errs, form=False):
    r = {}
    def put(name, ok, note=""): r[name] = ("PASS" if ok else "FAIL", note)
    waited = wait_ready(pg); time.sleep(0.8)
    put("intro clears by itself", waited is not None, f"{waited}s" if waited is not None else "still covered after 10s")
    lt = pg.evaluate(LATEST_JS)
    stale = lt["staleHtml"] and f"the page is an older copy than the server's (missing {lt['staleHtml'][:3]})"
    put("latest version on first load", not stale and not lt["unversioned"] and not lt["notLoaded"],
        "; ".join(x for x in [stale, lt["unversioned"] and f"unversioned {lt['unversioned'][:3]}", lt["notLoaded"] and f"not loaded {lt['notLoaded'][:3]}"] if x))
    btns = [t for t, _ in cookie_banner(pg)]
    if NO_BANNER: r["cookie banner"] = ("N/A", "this build has no cookie banner (staging)")
    elif visitor == "new": put("cookie banner (new visitor sees Accept + Reject)", any(re.match("accept", t, re.I) for t in btns) and any(re.match("reject", t, re.I) for t in btns), str(btns))
    else: put("cookie choice remembered (no banner)", not btns, str(btns))
    hid = settle_hidden(pg)
    put("first screen visible (nothing stuck mid-animation)", not hid, str(hid))
    hs = header_after_scroll(pg)
    if hs is not None: put("sticky header after a real scroll", hs["ok"], json.dumps(hs))
    hid2 = settle_hidden(pg)
    put("scroll animations reveal content", not hid2, str(hid2))
    if kind.startswith("phone"):
        still = pg.evaluate("(() => { const e = document.querySelector('.fx3d--still'); if (!e) return null; return e.getAnimations({subtree: true}).filter(a => a.playState === 'running').length + (getComputedStyle(e).animationName !== 'none' ? 1 : 0); })()")
        if still is not None: put("phone artwork animation runs", still > 0, f"{still} running")
        mb = pg.locator("#menuToggle, .menu-btn").first
        if mb.count() and mb.is_visible():
            tap(pg, mb); time.sleep(0.7)
            m = pg.evaluate("""() => { const m = document.querySelector('.mobile-nav, #mobile-nav'), h = document.querySelector('header'); if (!m) return null; const r = m.getBoundingClientRect(), hr = h.getBoundingClientRect();
                return { open: document.querySelector('#menuToggle, .menu-btn').getAttribute('aria-expanded'), vis: getComputedStyle(m).visibility, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, header: Math.round(hr.top) }; }""")
            put("menu opens on one tap, covers the page, header stays", bool(m) and m["open"] == "true" and m["vis"] == "visible" and m["top"] <= 0 and abs(m["bottom"] - m["vh"]) <= 1 and m["header"] == 0, json.dumps(m))
            tap(pg, mb); time.sleep(0.6)
            put("menu closes on one tap", pg.evaluate("document.querySelector('#menuToggle, .menu-btn').getAttribute('aria-expanded')") != "true")
    fab = pg.locator(".cb-fab, [aria-label='Open chat']").first
    if fab.count() and not fab.is_visible() and btns and kind.startswith("phone"):
        r["chat opens on the first tap"] = ("N/A", "chat button waits for the cookie choice on phones (by design: they would overlap)")
    elif fab.count():
        t0 = time.time(); tap(pg, fab); opened = None
        while time.time() - t0 < 4:
            if pg.evaluate("(() => { const c = document.querySelector('.cw, [role=dialog][aria-label*=hat]'); return !!c && c.getBoundingClientRect().height > 100 && getComputedStyle(c).visibility !== 'hidden'; })()"): opened = round(time.time() - t0, 2); break
            time.sleep(0.15)
        put("chat opens on the first tap", opened is not None, f"{opened}s" if opened is not None else "not open after 4s")
        if opened is not None:
            hello = pg.evaluate("(() => { const c = document.querySelector('.cw'); return c ? c.innerText.slice(0, 200) : ''; })()")
            put("chat greeting shows", "help" in hello.lower(), hello[:80].replace("\n", " "))
            pg.keyboard.press("Escape"); time.sleep(0.5)
            put("chat closes", not pg.evaluate("(() => { const c = document.querySelector('.cw'); return !!c && c.getBoundingClientRect().height > 100 && getComputedStyle(c).visibility !== 'hidden' && !c.hidden; })()"))
    if form and pg.locator("form input[type=email]").count():
        em = pg.locator("form input[type=email]").first
        em.scroll_into_view_if_needed(); tap(pg, em); pg.keyboard.type("not-an-email", delay=20)
        put("form takes typing", em.input_value() == "not-an-email", em.input_value())
        sub = pg.locator("form [type=submit]").first
        if sub.count():
            sub.scroll_into_view_if_needed(); tap(pg, sub); time.sleep(1.2)
            bad = pg.evaluate("(() => { const e = document.querySelector('form input[type=email]'); return e.matches(':invalid') || e.getAttribute('aria-invalid') === 'true' || /email/i.test((document.querySelector('form [role=alert], form .error, form .form-msg, form [aria-live]') || {}).textContent || ''); })()")
            put("form rejects a bad email before sending", bad and "/thanks" not in pg.url, pg.url)
    errs = [e for e in ctx_errs if "cloudflareinsights" not in e and "/cdn-cgi/" not in e and "googletagmanager" not in e and not any(f and f in e for f in CF_FAIL)]
    put("no console errors", not errs, "; ".join(errs[:2]))
    ctx_errs.clear()
    return r

# ---------------- one journey ----------------
def journey(p, eng, kind, ctxargs, os_, base, visitor, way, auth, profile=None):
    eng, _, channel = eng.partition(":"); btype = getattr(p, eng); path, ref = WAYS[way]
    a = dict(ctxargs)
    if auth: a["http_credentials"] = auth
    if way.startswith("in-app"):
        if not os_: return None
        a["user_agent"] = (IG_UA if "instagram" in way else FB_UA)[os_]
    if profile:
        os.makedirs(profile, exist_ok=True)
        ctx = btype.launch_persistent_context(profile, **a); b = None
    else:
        try: b = btype.launch(timeout=45000, **({"channel": channel} if channel else {}))
        except Exception as e:
            return {"browser available": ("NOT TESTED", f"{channel or eng} is not installed on this Mac: {str(e)[:80]}")}
        ctx = b.new_context(**a)
    errs = []
    def watch(pg):
        pg.on("console", lambda m: errs.append(m.text + " @ " + str(m.location.get("url", ""))) if m.type == "error" else None); pg.on("pageerror", lambda e: errs.append(str(e)))
        def failed(q):
            if "cloudflareinsights" in q.url: CF_FAIL.add(str(q.failure))      # Cloudflare's beacon refuses non-live origins; drop exactly that error
            elif "googletagmanager" not in q.url and "google-analytics" not in q.url: errs.append(f"request failed: {q.url[:90]} {q.failure}")
        pg.on("requestfailed", failed); return pg
    res = {}
    try:
        pg = watch(ctx.pages[0] if profile and ctx.pages else ctx.new_page())
        if visitor == "returning":          # a real earlier visit: they came, chose Reject, browsed, closed the tab
            pg.goto(base + "/", wait_until="load"); wait_ready(pg); answer_banner(pg, "reject"); pg.close(); errs.clear()
            pg = watch(ctx.new_page())
        go = dict(referer=ref) if ref else {}
        pg.goto(base + path, wait_until="load", **go)
        if visitor in ("rejected", "accepted"):
            wait_ready(pg)
            if NO_BANNER: res["banner tap"] = ("N/A", "this build has no cookie banner (staging removes analytics); check it on the local or live build")
            else: res["banner tap"] = ("PASS" if answer_banner(pg, "reject" if visitor == "rejected" else "accept") else "FAIL", "tapped the banner button")
            if visitor == "accepted":
                time.sleep(1.5)
                ga = [c["name"] for c in ctx.cookies() if c["name"].startswith("_ga")]
                res["analytics only after Accept"] = ("PASS", f"cookies {ga}") if ga or "127.0.0.1" in base or "localhost" in base else ("FAIL", "no _ga cookie after Accept")
            # the cookie choice must not break the page that is already open (the live bug: needed a refresh after Accept)
        first = check_page(pg, kind, "new" if visitor == "new" else "chosen", base, errs, form=path.startswith("/contact"))
        res.update({f"first load: {k}": v for k, v in first.items()})
        if way == "back-forward":
            link = pg.locator("main a[href^='/']:not([href^='/#'])").first
            if link.count():
                link.scroll_into_view_if_needed()
                with pg.expect_navigation(wait_until="load"): tap(pg, link)
                res.update({f"next page: {k}": v for k, v in check_page(pg, kind, "chosen" if visitor != "new" else "new2", base, errs).items() if not k.startswith("cookie")})
                pg.go_back(wait_until="load")
                res.update({f"after Back: {k}": v for k, v in check_page(pg, kind, "x", base, errs).items() if not k.startswith("cookie")})
                pg.go_forward(wait_until="load")
                res.update({f"after Forward: {k}": v for k, v in check_page(pg, kind, "x", base, errs).items() if not k.startswith("cookie")})
        if way == "refresh":
            pg.reload(wait_until="load")
            res.update({f"after refresh: {k}": v for k, v in check_page(pg, kind, "x", base, errs).items() if not k.startswith("cookie")})
        if way == "new-tab":
            t2 = watch(ctx.new_page()); t2.goto(base + "/services", wait_until="load", referer=base + "/")
            res.update({f"new tab: {k}": v for k, v in check_page(t2, kind, "x", base, errs).items() if not k.startswith("cookie")})
    except Exception as e:
        res["journey ran"] = ("FAIL", f"{type(e).__name__}: {str(e)[:160]}")
    finally:
        ctx.close()
        if b: b.close()
    if way.startswith("in-app"):        # emulated user agent: a pass is not proof of the real in-app browser
        res = {k: (("NOT TESTED", "user-agent emulation passed; check in the real app") if s == "PASS" else (s, n)) for k, (s, n) in res.items()}
    return res

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--engine", default="phone-chromium,phone-webkit,desktop-chromium,desktop-webkit,desktop-firefox,phone-firefox,desktop-edge")
    ap.add_argument("--pace", type=float, default=0, help="seconds between journeys (use 8 on the live HosterPK server)")
    ap.add_argument("--visitors", default=",".join(VISITORS)); ap.add_argument("--ways", default=",".join(WAYS))
    ap.add_argument("--auth-env", help="name of an env var or a line in ~/.bracket-devops.env holding user:password (never printed)")
    ap.add_argument("--profile", help="folder for a kept browser profile (old cached version test)"); ap.add_argument("--phase", choices=["before", "after"])
    ap.add_argument("--no-banner", action="store_true", help="staging builds without the cookie banner: banner rows become N/A (never PASS)")
    a = ap.parse_args(); base = a.base.rstrip("/"); os.makedirs(a.out, exist_ok=True)
    global NO_BANNER; NO_BANNER = a.no_banner
    auth = None
    if a.auth_env:
        v = os.environ.get(a.auth_env)
        if not v and os.path.exists(os.path.expanduser("~/.bracket-devops.env")):
            for line in open(os.path.expanduser("~/.bracket-devops.env")):
                if line.startswith(a.auth_env + "="): v = line.split("=", 1)[1].strip().strip('"\'')
        if v: u, _, pw = v.partition(":"); auth = {"username": u, "password": pw}
    from playwright.sync_api import sync_playwright
    rows = []
    with sync_playwright() as p:
        E = engines(p)
        for kind in a.engine.split(","):
            eng, ctxargs, os_ = E[kind]
            if a.profile:       # old cached version: the same browser profile before and after a deploy
                prof = os.path.join(a.profile, kind)
                res = journey(p, eng, kind, ctxargs, os_, base, "rejected" if a.phase == "before" else "cached", "typed", auth, profile=prof)
                rows.append({"engine": kind, "visitor": "old-cache-" + a.phase, "way": "typed", "checks": res}); print(kind, "old cache", a.phase, flush=True)
                continue
            dead = False
            for visitor in a.visitors.split(","):
                for way in a.ways.split(","):
                    if dead: continue
                    res = journey(p, eng, kind, ctxargs, os_, base, visitor, way, auth)
                    if res and list(res) == ["browser available"]:      # the browser can't start here: one NOT TESTED row for the engine
                        dead = True; rows.append({"engine": kind, "visitor": "all", "way": "all", "checks": res}); print(kind, "NOT TESTED:", res["browser available"][1][:90], flush=True); continue
                    if a.pace: time.sleep(a.pace)
                    if res is None: continue
                    rows.append({"engine": kind, "visitor": visitor, "way": way, "checks": res})
                    bad = [k for k, (s, _) in res.items() if s == "FAIL"]
                    print(f"{kind:17} {visitor:10} {way:26} {'FAIL ' + str(bad[:3]) if bad else 'ok'}", flush=True)
    name = "journeys" + (f"-oldcache-{a.phase}" if a.profile else "")
    json.dump(rows, open(f"{a.out}/{name}.json", "w"), indent=1)
    tot = {"PASS": 0, "FAIL": 0, "NOT TESTED": 0, "N/A": 0}
    md = [f"# Visitor journeys ({base})", "", "| Engine | Visitor | Way in | Result | Failed or not tested checks |", "|---|---|---|---|---|"]
    for r in rows:
        if not r["checks"]: continue
        for s, _ in r["checks"].values(): tot[s] += 1
        f = [f"{s}: {k} ({n[:90]})" for k, (s, n) in r["checks"].items() if s != "PASS"]
        res = "FAIL" if any(s == "FAIL" for s, _ in r["checks"].values()) else ("NOT TESTED" if any(s == "NOT TESTED" for s, _ in r["checks"].values()) else "PASS")
        md.append(f"| {r['engine']} | {r['visitor']} | {r['way']} | {res} | {'; '.join(f)[:400]} |")
    md += ["", f"Checks: {tot}", "",
           "Real devices are separate rows in the report: the Android emulator's real Chrome (adb taps and swipes), the iOS Simulator's real Safari, and Bilal's own iPhone for iPhone Chrome and in-app browsers. Anything not run there is NOT TESTED, never PASS."]
    open(f"{a.out}/{name}.md", "w").write("\n".join(md))
    print(f"\n{tot}  ->  {a.out}/{name}.md")
    sys.exit(1 if tot["FAIL"] else 0)

if __name__ == "__main__":
    main()
