# week-06 engine (illustrated rehook stories, 15–21 Dec 2026)

Copied from `week-05/_engine/` plus:
- `w6.js`: `chip()` big counter (label + number that pops when it changes), `stamp()`, `chatRow()` (chat bubble inside a phone), `starRow()`, `count()`.
- `r61.js`–`r67.js`: the 7 reels (`{ dur, frame(t) }` → SVG). Beats: HOOK 0–3.3 · STORY 3.3–6.1 · TURN 6.1–8.2 · COST 8.2–10.15 · FIX 10.15–14.0 · end card 14.0–17.4 (`w5.endCard` with the reel's own CTA).
- `covers6.js`: `NOHEAD=1 COVER=61 OUTNAME=cover61 node render.js covers6 0` (61..67).
- `carousels6.js`: `node carousels6.js` → `../carousels/<name>/slide-K.png` (1080x1350). Make the JPG copies with ffmpeg (`-q:v 2`) for the API.
- `cues/r6N.json` + `mix.py`: Kokoro af_heart 1.0 (en-gb) voice, original bg_music (style+seed), SFX; music ducked under the voice and faded over the last 1.8 s.

Cloud render: in this folder `npm i playwright@1.64.1 @fontsource/archivo @fontsource/jetbrains-mono @fontsource/ibm-plex-sans-arabic`, `pip install kokoro-onnx soundfile --break-system-packages`, Kokoro model files in /home/claude/kmodel (see audio-kit/README.md). Then `python3 mix.py cues/r61.json cues/r61.wav` and `./rr.sh r61` → `out/final_r61.mp4`. Preview frames: `./prev.sh r61 0,4,8`.
