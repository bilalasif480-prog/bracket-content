#!/usr/bin/env python3
"""Bracket QA: real desktop Safari (not the WebKit engine), through Apple's safaridriver. NO SHORTCUTS.

Every WebDriver session starts with a clean, separate Safari profile, so each session is a brand-new visitor.
Clicks go through WebDriver (real Safari events); scrolling is real wheel input (WebDriver actions).
Needs once, by Bilal: Safari > Settings > Advanced > "Show features for web developers", then
Developer > "Allow remote automation". Without that this prints NOT TESTED (never PASS).

  python3 safari_real.py --base http://127.0.0.1:8796 --out <dir> [--pages /,/services,...] [--dist <build>]
"""
import argparse, json, os, subprocess, sys, time, urllib.request, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from real_visit import READY_JS

PORT = 4724
def call(method, path, body=None):
    req = urllib.request.Request(f"http://127.0.0.1:{PORT}{path}", method=method, data=json.dumps(body).encode() if body is not None else None, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r: return json.loads(r.read() or b"{}").get("value")

def js(sid, script, *args): return call("POST", f"/session/{sid}/execute/sync", {"script": script, "args": list(args)})

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--base", required=True); ap.add_argument("--out", required=True); ap.add_argument("--pages", default=""); ap.add_argument("--dist")
    a = ap.parse_args(); base = a.base.rstrip("/"); os.makedirs(a.out, exist_ok=True)
    pages = [x for x in a.pages.split(",") if x]
    if not pages and a.dist:
        import qa_site; pages = [u for u, d in qa_site.pages_from(a.dist)]
    pages = pages or ["/"]
    drv = subprocess.Popen(["safaridriver", "-p", str(PORT)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(2)
    rows = []
    try:
        try: sid = call("POST", "/session", {"capabilities": {"alwaysMatch": {"browserName": "safari"}}})["sessionId"]
        except Exception as e:
            msg = getattr(e, "read", lambda: b"")().decode()[:200] or str(e)
            rows.append(("all", "NOT TESTED", "real Safari can't be driven: " + msg)); raise SystemExit
        call("POST", f"/session/{sid}/window/rect", {"width": 1440, "height": 900, "x": 0, "y": 0})
        first = True
        for u in pages:
            call("POST", f"/session/{sid}/url", {"url": base + u})
            t0 = time.time()
            while time.time() - t0 < 12 and not js(sid, f"return ({READY_JS})()"): time.sleep(0.3)
            time.sleep(0.8); notes, ok = [], True
            if first:          # a brand-new visitor: the banner shows; they click Reject
                btn = call("POST", f"/session/{sid}/element", {"using": "css selector", "value": ".ck button[data-ck=denied]"})
                if btn: call("POST", f"/session/{sid}/element/{list(btn.values())[0]}/click", {}); notes.append("banner: clicked Reject"); time.sleep(0.6)
                else: ok = False; notes.append("no cookie banner for a new visitor")
                first = False
            call("POST", f"/session/{sid}/actions", {"actions": [{"type": "wheel", "id": "w", "actions": [{"type": "scroll", "x": 700, "y": 450, "deltaX": 0, "deltaY": 1500, "duration": 600}]}]})
            time.sleep(1.2)
            h = js(sid, "const h = document.querySelector('header'); if (!h) return null; const b = h.getBoundingClientRect(); const e = document.elementFromPoint(innerWidth / 2, b.top + b.height / 2); return [Math.round(scrollY), Math.round(b.top), !!e && h.contains(e), document.documentElement.scrollWidth, innerWidth]")
            if h and (h[0] > 200 and (abs(h[1]) > 1 or not h[2])): ok = False; notes.append(f"header not on screen after scrolling {h[:3]}")
            if h and h[3] > h[4]: ok = False; notes.append(f"page wider than the window {h[3]} > {h[4]}")
            shot = call("GET", f"/session/{sid}/screenshot")
            name = (u.strip("/") or "home").replace("/", "-"); open(f"{a.out}/safari-{name}.png", "wb").write(base64.b64decode(shot))
            rows.append((u, "PASS" if ok else "FAIL", "; ".join(notes) or "header sticks after a real scroll"))
        call("DELETE", f"/session/{sid}")
    except SystemExit: pass
    finally: drv.terminate()
    md = ["# Real desktop Safari", "", "| Page | Result | Notes |", "|---|---|---|"] + [f"| {u} | {s} | {n} |" for u, s, n in rows]
    open(f"{a.out}/safari-real.md", "w").write("\n".join(md)); print("\n".join(md))

if __name__ == "__main__":
    main()
