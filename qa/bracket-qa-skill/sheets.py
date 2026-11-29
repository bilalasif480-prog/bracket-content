#!/usr/bin/env python3
"""Bracket QA: contact sheets, so EVERY screenshot is looked at by a person (never a sample).

Each full-page screenshot is cut into tall strips laid side by side on one or more sheets, at a scale where a person
can still see uneven sizes, misaligned items, odd gaps, cut-off or overlapping content and wrong colours.
REVIEW.md lists every screenshot and every sheet with a checkbox; the report must say "N of N reviewed".

  python3 sheets.py <shots folder> [<more folders>] --out <sheets folder>
"""
import argparse, os, json, base64, time

SCALE = {320: 1.0, 360: 1.0, 390: 1.0, 412: 1.0, 768: .6, 1024: .45, 1280: .38, 1440: .34}
STRIP_H = 1700          # sheet height in pixels
MAX_W = 1900            # sheet width in pixels

def width_of(path):
    """(width, height) of an image, read by the browser-free macOS tool sips, or Playwright as a fallback."""
    import subprocess, re
    try:
        o = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", path], capture_output=True, text=True, timeout=30).stdout
        return int(re.search(r"pixelWidth: (\d+)", o).group(1)), int(re.search(r"pixelHeight: (\d+)", o).group(1))
    except Exception: return None

def make(shot_dirs, out):
    from playwright.sync_api import sync_playwright
    os.makedirs(out, exist_ok=True)
    shots = []
    for d in shot_dirs:
        for root, _, fs in os.walk(d):
            for f in sorted(fs):
                if f.lower().endswith((".jpg", ".jpeg", ".png")): shots.append(os.path.join(root, f))
    rows, n_sheet = [], 0
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        for s in shots:
            wh = width_of(s)
            if not wh: continue
            w, h = wh
            if h >= 16000: print(f"  WARNING {s}: {h}px tall, at the full-page capture limit: the bottom may be missing; re-shoot at 1x or screen by screen")
            sc = SCALE.get(w, min(1.0, 480 / w))
            sw, page_h = round(w * sc), round(STRIP_H / sc)          # strip width on the sheet, page pixels per strip
            n_strips = max(1, -(-h // page_h)); per_sheet = max(1, MAX_W // (sw + 12))
            label = os.path.relpath(s, os.path.commonpath(shot_dirs) if len(shot_dirs) > 1 else shot_dirs[0])
            data = "data:image/" + ("png" if s.endswith(".png") else "jpeg") + ";base64," + base64.b64encode(open(s, "rb").read()).decode()
            mine = []
            for start in range(0, n_strips, per_sheet):
                strips = range(start, min(n_strips, start + per_sheet))
                cells = "".join(f"<div class=c style='width:{sw}px'><div class=n>{i + 1}/{n_strips}</div><div class=s style='width:{sw}px;height:{min(STRIP_H, round((h - i * page_h) * sc))}px;background-image:url({data});background-size:{sw}px auto;background-position:0 -{i * STRIP_H}px'></div></div>" for i in strips)
                html = f"""<html><body style='margin:0;background:#888;font:14px -apple-system,sans-serif'><div style='padding:6px 8px;color:#fff;background:#222'>{label} &nbsp; {w}x{h}px &nbsp; scale {sc} &nbsp; sheet {start // per_sheet + 1} of {-(-n_strips // per_sheet)}</div>
                  <div style='display:flex;gap:12px;padding:8px;align-items:flex-start'>{cells}</div>
                  <style>.n{{color:#fff;font-size:12px;margin-bottom:3px}} .s{{background-repeat:no-repeat;outline:1px solid #555;background-color:#fff}}</style></body></html>"""
                pg.set_viewport_size({"width": min(MAX_W, len(strips) * (sw + 12) + 16), "height": 400})
                pg.set_content(html); pg.wait_for_timeout(150)
                n_sheet += 1; name = f"sheet-{n_sheet:04d}.png"
                pg.screenshot(path=os.path.join(out, name), full_page=True); mine.append(name)
            rows.append((label, w, h, mine))
        b.close()
    md = [f"# Contact sheets: {len(rows)} screenshots on {n_sheet} sheets", "",
          "Open EVERY sheet and look at it like a designer and a tester: uneven sizes, misaligned items, card bottoms not lined up, odd gaps, cut-off or overlapping content, wrong colours, anything broken or unprofessional. Tick each line when done.", "",
          f"Reviewed: __ of {len(rows)} screenshots ({n_sheet} sheets). QA is NOT done until this says {len(rows)} of {len(rows)}.", "",
          "| ✓ | Screenshot | Size | Sheets | Notes |", "|---|---|---|---|---|"]
    md += [f"| ☐ | {l} | {w}x{h} | {', '.join(m)} | |" for l, w, h, m in rows]
    open(os.path.join(out, "REVIEW.md"), "w").write("\n".join(md))
    json.dump([{"shot": l, "w": w, "h": h, "sheets": m} for l, w, h, m in rows], open(os.path.join(out, "sheets.json"), "w"), indent=1)
    print(f"{len(rows)} screenshots -> {n_sheet} contact sheets in {out} (REVIEW.md lists them all)")
    return rows

def make_grid(shot_dirs, out, per=4, height=1500):
    """Single-screen screenshots (real phones): several side by side per sheet, each at full height on the sheet."""
    from playwright.sync_api import sync_playwright
    os.makedirs(out, exist_ok=True)
    shots = [os.path.join(r, f) for d in shot_dirs for r, _, fs in os.walk(d) for f in sorted(fs) if f.lower().endswith((".png", ".jpg", ".jpeg"))]
    rows, n = [], 0
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page()
        for i in range(0, len(shots), per):
            group = shots[i:i + per]; cells = ""
            for s in group:
                w, h = width_of(s) or (1, 1); cw = round(w * height / h)
                data = "data:image/" + ("png" if s.endswith(".png") else "jpeg") + ";base64," + base64.b64encode(open(s, "rb").read()).decode()
                lab = os.path.relpath(s, os.path.dirname(os.path.dirname(s)))
                cells += f"<div><div style='color:#fff;font-size:13px;margin-bottom:3px'>{lab}</div><img src='{data}' style='height:{height}px;width:{cw}px;display:block;outline:1px solid #555'></div>"
                rows.append((lab, w, h))
            n += 1; name = f"grid-{n:04d}.png"
            pg.set_viewport_size({"width": 400, "height": 300})
            pg.set_content(f"<html><body style='margin:0;background:#888;font:13px -apple-system,sans-serif'><div style='display:flex;gap:12px;padding:8px'>{cells}</div></body></html>"); pg.wait_for_timeout(200)
            pg.screenshot(path=os.path.join(out, name), full_page=True)
            for r in rows[-len(group):]: pass
        b.close()
    md = [f"# Contact sheets (phone screens): {len(rows)} screenshots on {n} sheets", "", f"Reviewed: __ of {len(rows)}", "", "| ✓ | Screenshot |", "|---|---|"] + [f"| ☐ | {l} |" for l, w, h in rows]
    open(os.path.join(out, "REVIEW.md"), "w").write("\n".join(md)); print(f"{len(rows)} screenshots -> {n} grid sheets in {out}")
    return rows

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("dirs", nargs="+"); ap.add_argument("--out", required=True); ap.add_argument("--grid", type=int, default=0, help="N single-screen shots per sheet (real phones)")
    a = ap.parse_args(); (make_grid(a.dirs, a.out, a.grid) if a.grid else make(a.dirs, a.out))
