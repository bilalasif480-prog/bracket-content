# week-08 engine (illustrated rehook stories, 29 Dec 2026 – 4 Jan 2027)

Copied from `week-07/_engine/` (lib, chars, scene, kit, fx, w4, w5, w6, mk, dmotion, mix.py, render.js, rr.sh, prev.sh, qa.sh) plus:
- `w8.js`: small props (cup, spinner, thumb, tap ring, chat bubble, van, stars, rise/slide helpers).
- `r81.js`–`r84.js`: the 4 reels, 15.0 s each. Beats: HOOK 0–3.0 · STORY 3.0–5.95 · TURN 5.95–7.8 · COST 7.8–9.5 · FIX 9.5–12.6 · end card 12.6–15.0 (`w5.endCard` with the reel's own CTA). All use `dmotion.js`.
- `covers8.js`: `NOHEAD=1 COVER=81 OUTNAME=cover81 node render.js covers8 0` (81..84) → JPG with ffmpeg.
- `carousels8.js`: `node carousels8.js` → `../carousels/<name>/slide-K.png` (1080x1350); JPG copies with ffmpeg (`-q:v 2`) for the API.
- `cues/r8N.json` (voice lines, music, `sfx_wav`, `sfx_gain`, `hush`) + `cues/r8N-sfx.json`: `node ../../audio-kit/dsfx.js cues/r81-sfx.json cues/r81-sfx.wav`, `python3 mix.py cues/r81.json cues/r81.wav`, `./rr.sh r81` → `out/final_r81.mp4`. `./grid.sh r81` → `qa/grid_r81.png` (a frame every 0.5 s).

Cloud render: `npm i playwright@1.64.1 @fontsource/archivo @fontsource/jetbrains-mono @fontsource/ibm-plex-sans-arabic`, `pip install kokoro-onnx soundfile --break-system-packages`, Kokoro model files in /home/claude/kmodel (audio-kit/README.md).
