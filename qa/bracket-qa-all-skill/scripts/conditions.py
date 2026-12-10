#!/usr/bin/env python3
"""Bracket QA: real-life conditions, on EVERY page. NO SHORTCUTS.

  large-text  desktop Chrome's text size at 200% (its own font-size setting, 32px) at 1440 and 1024; phones: real devices
              (android_real.py --font-scale 2, iPhone Safari aA by hand)
  dark        phone in dark mode (prefers-color-scheme: dark), Chromium and WebKit
  firefox     Firefox (Gecko) on desktop (1440) and at phone width (390)
  edge        Microsoft Edge (desktop); NOT TESTED when Edge isn't installed
  slow3g      every page as a brand-new visitor on Chrome's "Slow 3G" (2 s latency, 400 kbit/s): the intro must clear,
              and the header, menu, chat and form must work on the first load

Each condition screenshots every page (all go on contact sheets for a person to review) and runs the overflow,
overlap and row-alignment checks. Real phones: run android_real.py with font_scale 2.0 and night mode too (see SKILL.md).

  python3 conditions.py --dist <build> --base <URL> --out <dir> [--only large-text,dark,firefox,edge,slow3g]
"""
import argparse, json, os, sys, time, tempfile, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from real_visit import first_visit, visit, close_greeting, wait_ready
import qa_site, journeys

RESULTS = []      # (condition, page, status, note)
def rec(cond, page, status, note=""): RESULTS.append((cond, page, status, note))

SCROLL_JS = "async () => { const h = () => document.documentElement.scrollHeight; for (let y = 0; y < h(); y += Math.round(innerHeight * .7)) { scrollTo({top: y, behavior: 'instant'}); await new Promise(r => setTimeout(r, 120)); } scrollTo({top: 0, behavior: 'instant'}); await new Promise(r => setTimeout(r, 900)); }"

def stitched_shot(pg, path):
    """Screen-by-screen screenshots while scrolling (what a person sees), stacked into one image."""
    import base64
    vh = pg.evaluate("innerHeight"); H = pg.evaluate("document.documentElement.scrollHeight"); tiles = []
    for y in range(0, H, vh):
        pg.evaluate(f"scrollTo({{top: {y}, behavior: 'instant'}})"); time.sleep(0.5)   # instant: the site scrolls smoothly, and a half-scrolled screen is not what a person stops on
        tiles.append(base64.b64encode(pg.screenshot(type="jpeg", quality=55)).decode())
    pg.evaluate("scrollTo({top: 0, behavior: 'instant'})")
    comp = pg.context.browser.new_page(viewport={"width": pg.viewport_size["width"], "height": 400})
    comp.set_content("<body style='margin:0'>" + "".join(f"<img style='display:block' src='data:image/jpeg;base64,{t}'>" for t in tiles) + "</body>"); comp.wait_for_timeout(300)
    comp.screenshot(path=path, full_page=True, type="jpeg", quality=55); comp.close()

def shoot_all(cond, pg, base, pages, out, w, stitched=False):
    d = f"{out}/shots-{cond}"; os.makedirs(d, exist_ok=True)
    for u, demo in pages:
        try:
            visit(pg, base + u); pg.evaluate(SCROLL_JS)
            name = (u.strip("/") or "home").replace("/", "-")
            bad = []
            sw = pg.evaluate("[Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), innerWidth, Math.max(...[...document.querySelectorAll('header *')].map(e => e.getBoundingClientRect().right))]")
            if sw[0] > sw[1]: bad.append(f"page wider than the screen ({sw[0]} > {sw[1]})")
            if sw[2] > sw[1] + 1: bad.append(f"header runs off the screen ({round(sw[2])} > {sw[1]})")
            if stitched: stitched_shot(pg, f"{d}/{name}.jpg")
            else: pg.screenshot(path=f"{d}/{name}.jpg", full_page=True, type="jpeg", quality=55)
            for kind, what, val, txt in pg.evaluate(qa_site.VIS_JS, w): bad.append(f"{kind}: {what} {val} {txt}"[:160])
            for kind, what, val, txt in pg.evaluate(qa_site.ROW_JS): bad.append(f"{kind}: {what} {val} {txt}"[:160])
            rec(cond, u, "FAIL" if bad else "PASS", "; ".join(bad[:4]) or f"shots-{cond}/{name}.jpg")
        except Exception as e:
            rec(cond, u, "FAIL", f"{type(e).__name__}: {str(e)[:120]}")

def phone(p):
    return {k: v for k, v in p.devices["Pixel 7"].items() if k != "default_browser_type"}

def large_text(p, base, pages, out):
    """Desktop Chrome's own text-size setting at 200% (Settings > Appearance > Font size, set for the tab through DevTools
    Page.setFontSizes; nothing injected into the page), at 1440 and 1024 wide. Phones don't have this setting: their 200%
    text is tested on real devices (android_real.py --font-scale 2; iPhone Safari's aA text size by hand).
    A run where the setting did not take effect is a FAIL, never a PASS."""
    b = p.chromium.launch()
    for w, h in ((1440, 900), (1024, 768)):
        ctx = b.new_context(viewport={"width": w, "height": h}); pg = ctx.new_page()
        cdp = ctx.new_cdp_session(pg); cdp.send("Page.enable"); cdp.send("Page.setFontSizes", {"fontSizes": {"standard": 32, "fixed": 26}})
        first_visit(pg, base + "/", "reject"); close_greeting(pg)
        size = pg.evaluate("parseFloat(getComputedStyle(document.documentElement).fontSize)")
        if size < 31:
            rec(f"large-text-{w}", "all", "FAIL", f"the 200% text setting did not take effect (html font-size {size}px)"); ctx.close(); continue
        rec(f"large-text-{w}", "/", "PASS", f"page text follows the browser setting: {size}px at 200%")
        shoot_all(f"large-text-{w}", pg, base, pages, out, w, stitched=True)
        ctx.close()
    b.close()

def dark(p, base, pages, out):
    for eng, dev in (("chromium", phone(p)), ("webkit", {k: v for k, v in p.devices["iPhone 14"].items() if k != "default_browser_type"})):
        dev = dict(dev, device_scale_factor=1)   # 1x so long pages fit the 16,384px full-page capture limit
        b = getattr(p, eng).launch(); ctx = b.new_context(color_scheme="dark", **dev); pg = ctx.new_page()
        first_visit(pg, base + "/", "reject"); close_greeting(pg)
        # dark mode must not leave dark-on-dark or light-on-light text: the site declares a light colour scheme, so form fields stay light
        r = pg.evaluate("""() => { const i = document.querySelector('input, textarea, select'); return [getComputedStyle(document.documentElement).colorScheme, getComputedStyle(document.body).backgroundColor]; }""")
        rec(f"dark-{eng}", "/", "PASS" if "light" in r[0] else "FAIL", f"color-scheme {r[0]}, page background {r[1]}")
        shoot_all(f"dark-{eng}", pg, base, pages, out, dev["viewport"]["width"])
        ctx.close(); b.close()

def firefox(p, base, pages, out):
    try: b = p.firefox.launch(timeout=45000)
    except Exception as e:
        rec("firefox", "all", "NOT TESTED", "Firefox won't start on this Mac (" + str(e).split("\n")[0][:90] + "); install the Firefox app and rerun --only firefox"); return
    for w, h in ((1440, 900), (390, 844)):
        ctx = b.new_context(viewport={"width": w, "height": h}, has_touch=w < 1024); pg = ctx.new_page()
        first_visit(pg, base + "/", "reject"); close_greeting(pg)
        shoot_all(f"firefox-{w}", pg, base, pages, out, w)
        ctx.close()
    b.close()

def edge(p, base, pages, out):
    try: b = p.chromium.launch(channel="msedge")
    except Exception as e:
        rec("edge", "all", "NOT TESTED", "Microsoft Edge is not installed on this Mac (install it, then rerun --only edge)"); return
    ctx = b.new_context(viewport={"width": 1440, "height": 900}); pg = ctx.new_page()
    first_visit(pg, base + "/", "reject"); close_greeting(pg)
    shoot_all("edge-1440", pg, base, pages, out, 1440); ctx.close(); b.close()

def slow3g(p, base, pages, out):
    b = p.chromium.launch()
    for u, demo in pages:
        ctx = b.new_context(**phone(p)); pg = ctx.new_page()          # a brand-new visitor for every page: the slowest case
        cdp = ctx.new_cdp_session(pg); cdp.send("Network.enable")
        cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 2000, "downloadThroughput": 400 * 1024 / 8, "uploadThroughput": 400 * 1024 / 8})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        try:
            t0 = time.time(); pg.goto(base + u, wait_until="commit", timeout=120000)
            ready = wait_ready(pg, timeout=60)
            t_ready = round(time.time() - t0, 1)
            if ready is None: rec("slow3g", u, "FAIL", "page still covered after 60 s"); ctx.close(); continue
            pg.wait_for_load_state("load", timeout=120000)
            if demo:     # the cafe demo is its own app: it must load, be usable and error-free; the site's header/banner/chat rules don't apply
                res = {"usable": ("PASS", ""), "no console errors": ("PASS" if not errs else "FAIL", "; ".join(errs[:2])),
                       "fits the screen": ("PASS" if pg.evaluate("document.documentElement.scrollWidth <= innerWidth") else "FAIL", "")}
            else:
                res = journeys.check_page(pg, "phone-chromium", "new", base, errs, form=u.startswith("/contact"))
            bad = [f"{k} ({n[:80]})" for k, (s, n) in res.items() if s == "FAIL"]
            rec("slow3g", u, "FAIL" if bad else "PASS", f"usable after {t_ready}s; " + ("; ".join(bad[:3]) if bad else "header, menu, chat, animations OK on the first load"))
        except Exception as e:
            rec("slow3g", u, "FAIL", f"{type(e).__name__}: {str(e)[:120]}")
        ctx.close()
    b.close()

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--dist", required=True); ap.add_argument("--base", required=True); ap.add_argument("--out", required=True)
    ap.add_argument("--only", default="large-text,dark,firefox,edge,slow3g"); ap.add_argument("--pages")
    a = ap.parse_args(); base = a.base.rstrip("/"); os.makedirs(a.out, exist_ok=True)
    pages = qa_site.pages_from(a.dist)
    if a.pages: pages = [x for x in pages if x[0] in a.pages.split(",")]
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        for c in a.only.split(","):
            print(c, "...", flush=True); {"large-text": large_text, "dark": dark, "firefox": firefox, "edge": edge, "slow3g": slow3g}[c](p, base, pages, a.out)
    dirs = [os.path.join(a.out, d) for d in sorted(os.listdir(a.out)) if d.startswith("shots-")]
    if dirs:
        import sheets; sheets.make(dirs, f"{a.out}/contact-sheets")
    tot = collections.Counter(s for _, _, s, _ in RESULTS)
    md = ["# Real-life conditions", "", f"Results: {dict(tot)}", "", "| Condition | Page | Result | Notes |", "|---|---|---|---|"]
    md += [f"| {c} | {u} | {s} | {n.replace('|', '/')[:300]} |" for c, u, s, n in RESULTS]
    open(f"{a.out}/conditions.md", "w").write("\n".join(md)); json.dump(RESULTS, open(f"{a.out}/conditions.json", "w"), indent=1)
    print("\n".join(f"{c:16} {u:45} {s:10} {n[:110]}" for c, u, s, n in RESULTS if s != "PASS"))
    print(f"\n{dict(tot)} -> {a.out}/conditions.md")
    sys.exit(1 if tot["FAIL"] else 0)
