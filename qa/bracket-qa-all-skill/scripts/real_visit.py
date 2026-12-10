"""Real-visitor helpers for Bracket QA. NO SHORTCUTS: nothing is pre-set in storage, cookies or flags.

A page is opened the way a person opens it: load it, wait for any intro/loader overlay to finish on its own,
and answer the cookie banner by clicking its button (only when a test says which choice this visitor makes).
"""
import time, re, os

PACE = float(os.environ.get("BRACKET_QA_PACE", "0"))   # seconds between page loads; 8 on dev and live (HosterPK)

def _dev_login():
    """BRACKET_QA_AUTH_ENV=DEV_AUTH: the staging password, read at run time from the environment or ~/.bracket-devops.env
    (never printed), added to every browser context the QA scripts open."""
    name = os.environ.get("BRACKET_QA_AUTH_ENV")
    if not name: return None
    v = os.environ.get(name)
    f = os.path.expanduser("~/.bracket-devops.env")
    if not v and os.path.exists(f):
        for line in open(f):
            if line.startswith(name + "="): v = line.split("=", 1)[1].strip().strip("'\"")
    if not v or ":" not in v: return None
    u, _, pw = v.partition(":"); return {"username": u, "password": pw}

_CRED = _dev_login()
if _CRED:
    from playwright.sync_api import Browser, BrowserType
    _nc = Browser.new_context
    def _new_context(self, *a, **k):
        k.setdefault("http_credentials", _CRED); return _nc(self, *a, **k)
    Browser.new_context = _new_context
    _lpc = BrowserType.launch_persistent_context
    def _persistent(self, *a, **k):
        k.setdefault("http_credentials", _CRED); return _lpc(self, *a, **k)
    BrowserType.launch_persistent_context = _persistent

READY_JS = r"""() => {
  // 'ready' = the page itself is what a person sees at the centre of the screen (no full-screen intro/loader/curtain on top)
  const x = innerWidth / 2, y = innerHeight / 2; const el = document.elementFromPoint(x, y); if (!el) return false;
  for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
    const s = getComputedStyle(n); const r = n.getBoundingClientRect();
    if ((s.position === 'fixed' || s.position === 'absolute') && r.width >= innerWidth * .9 && r.height >= innerHeight * .9 && !n.matches('main, body, [role=dialog], .cw, .mobile-nav')) return false;
  }
  return getComputedStyle(document.body).visibility !== 'hidden';
}"""

def wait_ready(page, timeout=10.0):
    """Wait like a person: until no full-screen intro covers the page. Returns seconds waited (or None if it never cleared)."""
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            if page.evaluate(READY_JS): return round(time.time() - t0, 2)
        except Exception: pass
        time.sleep(0.2)
    return None

def visit(page, url, **goto):
    """Open a URL like a person (optionally with a referer, as when coming from Google/Instagram) and wait until it's usable."""
    if PACE: time.sleep(PACE)
    goto.setdefault("timeout", 90000)
    try: resp = page.goto(url, wait_until="load", **goto)
    except Exception as e:                      # a busy test machine, not the site: try once more before anyone reports it
        if "Timeout" not in str(e): raise
        time.sleep(3); resp = page.goto(url, wait_until="load", **goto)
    waited = wait_ready(page)
    time.sleep(0.6)                       # a person needs a moment too; lets deferred scripts start
    return resp, waited

BANNER_BTN = {"accept": r"^(accept|allow|agree|ok|yes)", "reject": r"^(reject|decline|deny|no thanks|only necessary|necessary only)"}

def cookie_banner(page):
    """The visible cookie banner's buttons, if a banner is showing: [(text, locator)]."""
    out = []
    for sel in ("[class*=cookie] button", "[id*=cookie] button", ".ck button", "[aria-label*=ookie] button", "[role=dialog] button"):
        loc = page.locator(sel)
        for i in range(loc.count()):
            b = loc.nth(i)
            try:
                if b.is_visible(): out.append((b.inner_text().strip(), b))
            except Exception: pass
        if out: break
    return out

def answer_banner(page, choice):
    """Click Accept or Reject the way a person does (a real click on the visible button). Returns the button text, or None if no banner."""
    for text, b in cookie_banner(page):
        if re.search(BANNER_BTN[choice], text.strip().lower()):
            b.click(); time.sleep(0.6); return text
    return None

def first_visit(page, url, choice="reject", **goto):
    """A new visitor's first page: load, sit through the intro, then make the cookie choice by tapping the banner."""
    resp, waited = visit(page, url, **goto)
    clicked = answer_banner(page, choice) if choice else None
    return resp, waited, clicked

def close_greeting(page):
    """If the chat's greeting bubble is showing, close it with its X like a person would (only used before screenshots)."""
    for sel in ("[aria-label='Close message']", ".cb-hi-x"):
        loc = page.locator(sel)
        if loc.count() and loc.first.is_visible():
            loc.first.click(); time.sleep(0.3)
            page.mouse.move(0, 0)      # move the pointer away again, or a later screenshot shows a stray hover state
            return True
    return False

def tap(page, locator):
    """A real tap (touch devices) or click (desktop) at the element's centre, without Playwright's scroll-into-view tricks."""
    bb = locator.bounding_box()
    if not bb: return False
    x, y = bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2
    if page.evaluate("matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0"):
        page.touchscreen.tap(x, y)
    else:
        page.mouse.click(x, y)
    return True

def scroll_like_person(page, dy=1500, steps=6):
    """Scroll with real input: a touch swipe gesture on phone Chromium (CDP synthesizeScrollGesture), the mouse wheel on desktop.
    Phone WebKit emulation has neither, so it scrolls in small script steps there; returns how it scrolled, for the report."""
    touch = page.evaluate("navigator.maxTouchPoints > 0 || 'ontouchstart' in window || matchMedia('(pointer: coarse)').matches")
    vw, vh = page.viewport_size["width"], page.viewport_size["height"]
    if touch:
        try:
            cdp = page.context.new_cdp_session(page)
            cdp.send("Input.synthesizeScrollGesture", {"x": vw / 2, "y": vh * .7, "yDistance": -dy, "gestureSourceType": "touch", "speed": 1600, "repeatCount": 0})
            time.sleep(0.6); return "touch swipe"
        except Exception: pass
        for _ in range(steps):
            page.evaluate(f"scrollBy(0, {dy / steps})"); time.sleep(0.12)
        time.sleep(0.6); return "script steps (no touch input in WebKit emulation)"
    page.mouse.move(vw / 2, vh / 2)
    for _ in range(steps):
        page.mouse.wheel(0, dy / steps); time.sleep(0.12)
    time.sleep(0.6); return "mouse wheel"

def header_after_scroll(page, dy=1500):
    """Scroll down like a person, then check the sticky header is really on screen (computed 'position: sticky' is not proof:
    Safari kept it 'sticky' while it scrolled away on a first visit). Returns None when the page has no header or is too short."""
    has = page.evaluate("(() => { const h = document.querySelector('header'); return !!h && document.documentElement.scrollHeight > innerHeight + 400; })()")
    if not has: return None
    y0 = page.evaluate("scrollY")
    how = scroll_like_person(page, dy)
    r = page.evaluate("""() => { const h = document.querySelector('header'), b = h.getBoundingClientRect();
        const el = document.elementFromPoint(innerWidth / 2, Math.max(1, b.top + b.height / 2));
        return { scrolled: Math.round(scrollY), top: Math.round(b.top), height: Math.round(b.height), onTop: !!el && h.contains(el) }; }""")
    r["moved"] = r["scrolled"] - y0; r["how"] = how
    r["ok"] = r["scrolled"] > 200 and -1 <= r["top"] <= 1 and r["onTop"]
    return r
