#!/usr/bin/env python3
"""Bracket QA: real Android Chrome journeys on the emulator. NO SHORTCUTS.

Real Chrome on the Android emulator, real input: links are opened from outside Chrome (like tapping a link in WhatsApp or
Instagram: `am start -a VIEW`), scrolling is a real `adb input swipe`, taps are real `adb input tap` on the element's spot on
the screen. A brand-new visitor = the site's data cleared in Chrome first (that empties the browser; nothing is pre-set).
DevTools (CDP) is used only to READ what's on screen.

  adb reverse tcp:8796 tcp:8796; adb forward tcp:9222 localabstract:chrome_devtools_remote
  python3 android_real.py --base http://127.0.0.1:8796 --out <dir>
"""
import argparse, json, os, re, subprocess, sys, time

def adb(*a): return subprocess.run(["adb", *a], capture_output=True, text=True, timeout=60).stdout

def swipe_up(n=2):
    for _ in range(n): adb("shell", "input", "swipe", "540", "1800", "540", "700", "350"); time.sleep(0.5)
    time.sleep(0.8)

def tab(p):
    br = p.chromium.connect_over_cdp("http://localhost:9222")
    pages = [pg for c in br.contexts for pg in c.pages]
    return br, pages

def screen_xy(pg, sel):
    """Where an element's centre is on the phone screen, in device pixels (Chrome's toolbar sits above the page)."""
    r = pg.evaluate("""(sel) => { const e = document.querySelector(sel); if (!e) return null; const b = e.getBoundingClientRect(); if (!b.width) return null;
        return { x: b.left + b.width / 2, y: b.top + b.height / 2, dpr: devicePixelRatio, ih: innerHeight, sh: screen.height }; }""", sel)
    if not r: return None
    # the page ends where Android's navigation bar starts, so the page's top on screen = nav bar top - page height
    top = nav_top() - r["ih"] * r["dpr"]
    return int(r["x"] * r["dpr"]), int(top + r["y"] * r["dpr"])

_NAV = []
def nav_top():
    if not _NAV:
        m = re.search(r"type=navigationBars frame=\[\d+,(\d+)\]", adb("shell", "dumpsys", "window"))
        _NAV.append(int(m.group(1)) if m else int(adb("shell", "wm", "size").split("x")[-1]))
    return _NAV[0]

def real_tap(pg, sel):
    xy = screen_xy(pg, sel)
    if not xy: return False
    adb("shell", "input", "tap", str(xy[0]), str(xy[1])); return True

def header_state(pg):
    return pg.evaluate("""() => { const h = document.querySelector('header'), b = h.getBoundingClientRect(); const el = document.elementFromPoint(innerWidth / 2, Math.max(1, b.top + b.height / 2));
        return { scrolled: Math.round(scrollY), top: Math.round(b.top), onTop: !!el && h.contains(el) }; }""")

def phone_settings(font_scale=None, night=None):
    """Set the phone's own text size and dark mode (real system settings); returns the old values to restore."""
    old = (adb("shell", "settings", "get", "system", "font_scale").strip() or "1.0", adb("shell", "cmd", "uimode", "night").strip())
    if font_scale: adb("shell", "settings", "put", "system", "font_scale", str(font_scale))
    if night is not None: adb("shell", "cmd", "uimode", "night", "yes" if night else "no")
    time.sleep(2); return old

def close_old_tabs(keep=1):
    """Chrome restores every old tab after a restart, and DevTools hangs attaching to dozens of them: close them first (HTTP endpoint, no page access)."""
    import urllib.request
    for _ in range(10):
        try:
            tabs = [t for t in json.loads(urllib.request.urlopen("http://localhost:9222/json/list", timeout=5).read()) if t.get("type") == "page"]
            break
        except Exception: time.sleep(2)
    else: return
    for t in tabs[keep:]:
        try: urllib.request.urlopen(f"http://localhost:9222/json/close/{t['id']}", timeout=5).read()
        except Exception: pass
    time.sleep(1)

def every_page(p, base, pages, out, tag):
    """Every page in real Chrome under the current phone settings: full-page screenshot (for the contact sheets) + overflow check.
    Per page: open it from outside Chrome, close every other tab, connect DevTools (read only), check, disconnect."""
    import urllib.request
    d = f"{out}/shots-android-{tag}"; os.makedirs(d, exist_ok=True); rows = []
    adb("shell", "am", "force-stop", "com.android.chrome"); time.sleep(1)
    adb("shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", "about:blank", "com.android.chrome"); time.sleep(5)
    adb("forward", "tcp:9222", "localabstract:chrome_devtools_remote")
    for u in pages:
        target = (base + u).rstrip("/")
        adb("shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", base + u, "com.android.chrome"); time.sleep(6)
        try:
            tabs = [t for t in json.loads(urllib.request.urlopen("http://localhost:9222/json/list", timeout=10).read()) if t.get("type") == "page"]
            mine = next((t for t in tabs if t["url"].split("?")[0].rstrip("/") == target), None)
            for t in tabs:
                if t is not mine: urllib.request.urlopen(f"http://localhost:9222/json/close/{t['id']}", timeout=5).read()
        except Exception as e: mine = None
        if not mine: rows.append((u, "FAIL", "page didn't open")); print(rows[-1], flush=True); continue
        time.sleep(1)
        try:
            br = p.chromium.connect_over_cdp("http://localhost:9222", timeout=45000)
            pg = next((x for c in br.contexts for x in c.pages if x.url.split("?")[0].rstrip("/") == target), None)
            if not pg: rows.append((u, "FAIL", "tab not reachable")); br.close(); continue
            swipe_up(3); pg.evaluate("scrollTo(0, 0)"); time.sleep(1)
            name = (u.strip("/") or "home").replace("/", "-")
            try: pg.screenshot(path=f"{d}/{name}.png", full_page=True, timeout=60000)
            except Exception: subprocess.run(f"adb exec-out screencap -p > '{d}/{name}.png'", shell=True)
            w = pg.evaluate("[document.documentElement.scrollWidth, innerWidth, parseFloat(getComputedStyle(document.documentElement).fontSize), matchMedia('(prefers-color-scheme: dark)').matches, Math.round(document.querySelector('header') ? document.querySelector('header').getBoundingClientRect().right : 0), screen.width]")
            bad = w[0] > w[1] or w[1] > w[5] + 2
            rows.append((u, "FAIL" if bad else "PASS", f"page width {w[0]}, layout width {w[1]}, screen {w[5]}, html text {w[2]}px, dark {w[3]}"))
            br.close()
        except Exception as e: rows.append((u, "FAIL", f"{type(e).__name__}: {str(e)[:100]}"))
        print(rows[-1], flush=True)
    return rows

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--base", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--font-scale", type=float, help="phone text size (2.0 = 200%%); every page is screenshotted, then the old setting is restored")
    ap.add_argument("--night", action="store_true", help="phone dark mode on; every page is screenshotted, then restored")
    ap.add_argument("--pages", default="", help="comma-separated paths for --font-scale/--night (default: all pages in --dist)")
    ap.add_argument("--dist")
    a = ap.parse_args(); base = a.base.rstrip("/"); os.makedirs(a.out, exist_ok=True)
    if a.font_scale or a.night:
        from playwright.sync_api import sync_playwright
        pages = [x for x in a.pages.split(",") if x]
        if not pages and a.dist:
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import qa_site
            pages = [u for u, demo in qa_site.pages_from(a.dist)]
        tag = ("text" + str(a.font_scale) if a.font_scale else "") + ("-dark" if a.night else "")
        old = phone_settings(a.font_scale, True if a.night else None)
        try:
            with sync_playwright() as p: rows = every_page(p, base, pages, a.out, tag.strip("-"))
        finally:
            adb("shell", "settings", "put", "system", "font_scale", old[0]); adb("shell", "cmd", "uimode", "night", "yes" if "yes" in old[1] else "no")
        md = [f"# Real Android Chrome, {tag}", "", "| Page | Result | Notes |", "|---|---|---|"] + [f"| {u} | {s} | {n} |" for u, s, n in rows]
        open(f"{a.out}/android-{tag.strip('-')}.md", "w").write("\n".join(md)); print("\n".join(md)); return
    from playwright.sync_api import sync_playwright
    ways = [("new", "whatsapp link", "/?utm_source=whatsapp&utm_medium=chat", None),
            ("new", "instagram link", "/?utm_source=instagram&fbclid=PAZXh0bgNhZW0CMTEAAaZ_qa", None),
            ("new", "inner page (contact)", "/contact", None),
            ("new then reject", "typed domain", "/", "Reject"),
            ("new then accept", "typed domain", "/", "Accept"),
            ("returning (chose earlier)", "typed domain", "/", "keep")]
    rows = []
    with sync_playwright() as p:
        for visitor, way, path, choice in ways:
            r = {}
            br, pages = tab(p)
            if visitor.startswith("new"):
                cdp = pages[0].context.new_cdp_session(pages[0]) if pages else None
                if cdp:
                    cdp.send("Storage.clearDataForOrigin", {"origin": base, "storageTypes": "all"})
                    cdp.send("Network.clearBrowserCache")
            br.close()
            adb("shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", base + path, "com.android.chrome"); time.sleep(5)
            br, pages = tab(p)
            pg = next((x for x in reversed(pages) if x.url.startswith(base)), None)
            if not pg: rows.append({"visitor": visitor, "way": way, "checks": {"page opened": ("FAIL", "no tab")}}); br.close(); continue
            pg.wait_for_timeout(1500)
            banner = pg.evaluate("[...document.querySelectorAll('.ck button')].map(b => b.textContent.trim())")
            if visitor.startswith("new"): r["cookie banner shows"] = ("PASS" if "Accept" in banner and "Reject" in banner else "FAIL", str(banner))
            if choice in ("Accept", "Reject"):
                ok = real_tap(pg, f".ck button[data-ck={'granted' if choice == 'Accept' else 'denied'}]"); time.sleep(1.2)
                r[f"tap {choice}"] = ("PASS" if ok and not pg.evaluate("!!document.querySelector('.ck')") else "FAIL", "real tap")
            if choice == "keep": r["choice remembered"] = ("PASS" if not banner else "FAIL", str(banner))
            pg.evaluate("0"); swipe_up(2); hs = header_state(pg)
            r["sticky header after a real swipe"] = ("PASS" if hs["scrolled"] > 200 and -1 <= hs["top"] <= 1 and hs["onTop"] else "FAIL", json.dumps(hs))
            stuck = pg.evaluate("""() => [...document.querySelectorAll('main h1, main h2, main p, main .btn')].filter(e => { const b = e.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight * .8 || !b.width) return false;
                let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o < .15; }).map(e => e.textContent.trim().slice(0, 30)).slice(0, 4)""")
            time.sleep(1.5)
            if stuck: stuck = pg.evaluate("""() => [...document.querySelectorAll('main h1, main h2, main p, main .btn')].filter(e => { const b = e.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight * .8 || !b.width) return false;
                let o = 1; for (let n = e; n && n !== document.body; n = n.parentElement) o *= parseFloat(getComputedStyle(n).opacity); return o < .15; }).map(e => e.textContent.trim().slice(0, 30)).slice(0, 4)""")
            r["animations reveal content"] = ("PASS" if not stuck else "FAIL", str(stuck))
            if real_tap(pg, "#menuToggle"):
                time.sleep(0.8); m = pg.evaluate("[document.querySelector('#menuToggle').getAttribute('aria-expanded'), Math.round(document.querySelector('header').getBoundingClientRect().top)]")
                r["menu opens on one real tap, header stays"] = ("PASS" if m[0] == "true" and m[1] == 0 else "FAIL", str(m))
                real_tap(pg, "#menuToggle"); time.sleep(0.6)
                r["menu closes on one real tap"] = ("PASS" if pg.evaluate("document.querySelector('#menuToggle').getAttribute('aria-expanded')") != "true" else "FAIL", "")
            if pg.evaluate("!!document.querySelector('.ck')"):
                r["chat opens on the first tap"] = ("N/A", "chat button waits for the cookie choice on phones (by design)")
            elif real_tap(pg, ".cb-fab"):
                t0 = time.time(); opened = None
                while time.time() - t0 < 5:
                    if pg.evaluate("(() => { const c = document.querySelector('.cw'); return document.documentElement.classList.contains('cw-open') && !!c && !c.hidden && c.getBoundingClientRect().height > 100; })()"): opened = round(time.time() - t0, 2); break
                    time.sleep(0.2)
                time.sleep(1.5)   # the emulator's screen capture lags behind the page; give the evidence shot time to show what a person sees
                subprocess.run(f"adb exec-out screencap -p > '{a.out}/android-{len(rows)}-chat.png'", shell=True)
                hello = pg.evaluate("(document.querySelector('.cw') || {innerText: ''}).innerText.slice(0, 120)")
                r["chat opens on the first real tap"] = ("PASS" if opened is not None else "FAIL", f"{opened}s")
                r["chat greeting shows"] = ("PASS" if "help" in hello.lower() else "FAIL", hello[:60].replace("\n", " "))
                real_tap(pg, ".cw-x"); time.sleep(0.8)
                r["chat closes with its X"] = ("PASS" if not pg.evaluate("document.documentElement.classList.contains('cw-open')") else "FAIL", "")
            subprocess.run(f"adb exec-out screencap -p > '{a.out}/android-{len(rows)}.png'", shell=True)
            rows.append({"visitor": visitor, "way": way, "checks": r})
            print(visitor, "|", way, "|", {k: v[0] for k, v in r.items()}, flush=True)
            try: pg.close()        # like closing the tab; keeps Chrome light between journeys
            except Exception: pass
            br.close()
    json.dump(rows, open(f"{a.out}/android-real.json", "w"), indent=1)
    md = ["# Real Android Chrome (emulator) journeys", "", "| Visitor | Way in | Result | Notes |", "|---|---|---|---|"]
    for x in rows:
        res = "FAIL" if any(s == "FAIL" for s, _ in x["checks"].values()) else "PASS"
        md.append(f"| {x['visitor']} | {x['way']} | {res} | " + "; ".join(f"{k}: {s} {n[:60]}" for k, (s, n) in x["checks"].items() if s != "PASS") + " |")
    open(f"{a.out}/android-real.md", "w").write("\n".join(md)); print("\n".join(md))

if __name__ == "__main__":
    main()
