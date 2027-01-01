# week-09 engine (illustrated rehook stories, 5 – 11 Jan 2027)

Copied from `week-08/_engine/` (lib, chars, scene, kit, fx, w4, w5, w6, w8, mk, dmotion, mix.py, render.js, rr.sh, prev.sh, qa.sh, grid.sh) plus:
- `w9.js`: big readable cards (44 px+), clip panels, sponge, soap bubbles, map pin, lash tray, red ✕ tag.
- `r91.js`–`r94.js`: the 4 reels, 15.0 s each. Beats: HOOK 0–3.0 · STORY 3.0–5.95 · TURN 5.95–7.8 · COST 7.8–9.5 · FIX 9.5–12.6 · end card 12.6–15.0 (`w5.endCard` with the reel's own CTA). All use `dmotion.js`.
- `covers9.js`: `NOHEAD=1 COVER=91 OUTNAME=cover91 node render.js covers9 0` (91..94) → JPG with ffmpeg.
- `carousels9.js`: `node carousels9.js` → `../carousels/<name>/slide-K.png` (1080x1350); JPG copies with ffmpeg (`-q:v 2`) for the API.
- `cues/r9N.json` (voice lines, music, `sfx_wav`, `sfx_gain`, `hush`) + `cues/r9N-sfx.json`: `node ../../audio-kit/dsfx.js cues/r91-sfx.json cues/r91-sfx.wav`, `python3 mix.py cues/r91.json cues/r91.wav`, `./rr.sh r91` → `out/final_r91.mp4`. `./grid.sh r91` → `qa/grid_r91.png` (a frame every 0.5 s); `./sheet.sh r91 0,1.5,3.2` → `qa/prev_r91.png` (chosen frames, labelled).

Cloud render: `npm i playwright@1.64.1 @fontsource/archivo @fontsource/jetbrains-mono @fontsource/ibm-plex-sans-arabic`, `pip install kokoro-onnx soundfile --break-system-packages`, Kokoro model files in /home/claude/kmodel (audio-kit/README.md).
