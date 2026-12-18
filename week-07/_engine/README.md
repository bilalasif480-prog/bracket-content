# week-07 engine (illustrated rehook stories, 22–28 Dec 2026)

Copied from `week-06/_engine/` (lib, chars, scene, kit, fx, w4, w5, w6, dmotion, mix.py, render.js, rr.sh, prev.sh, qa.sh) plus:
- `r71.js`–`r74.js`: the 4 reels (`{ dur, frame(t) }` → SVG). Beats: HOOK 0–3.3 · STORY 3.3–6.1 · TURN 6.1–8.2 · COST 8.2–10.15 · FIX 10.15–14.0 · end card 14.0–17.4 (`w5.endCard` with the reel's own CTA). All use `dmotion.js` (wind, settle, drop, light, cam, stagger).
- `covers7.js`: `NOHEAD=1 COVER=71 OUTNAME=cover71 node render.js covers7 0` (71..74).
- `carousels7.js`: `node carousels7.js` → `../carousels/<name>/slide-K.png` (1080x1350). JPG copies with ffmpeg (`-q:v 2`) for the API.
- `cues/r7N.json` (voice lines, music, `sfx_wav`, `sfx_gain`, `hush`) + `cues/r7N-sfx.json` (director sound cues): `node ../../audio-kit/dsfx.js cues/r71-sfx.json cues/r71-sfx.wav`, then `python3 mix.py cues/r71.json cues/r71.wav`, then `./rr.sh r71` → `out/final_r71.mp4`.

Cloud render: `npm i playwright@1.64.1 @fontsource/archivo @fontsource/jetbrains-mono @fontsource/ibm-plex-sans-arabic`, `pip install kokoro-onnx soundfile --break-system-packages`, Kokoro model files in /home/claude/kmodel (audio-kit/README.md). Preview frames: `./prev.sh r71 0,4,8`.
