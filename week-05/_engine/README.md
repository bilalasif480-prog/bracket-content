# week-05 engine (illustrated rehook stories)

Copied from `week-04/_engine/mystery/` (chars.js, scene.js, w4.js, mk.js, kit.js, fx.js, lib.js, render.js) plus:
- `w5.js`: `endCard(t, at, look, 'Comment WORD', sub, {reveal})` (looks dark/red/paper/peach; reveal circle/up/side), `dog`, `clock`, `car`.
- `r51.js`–`r57.js`: the 7 reels (`{ dur, frame(t) }` → SVG). `covers5.js`: `NOHEAD=1 COVER=51 OUTNAME=cover51 node render.js covers5 0`.
- `cues/r5N.json` + `mix.py`: Kokoro af_heart 1.0 (en-gb), original bg_music (style+seed), SFX incl. a low `sting` on the turn; music ducked ~0.22 under the voice and faded over the last 1.8 s (rule 10). Needs the Kokoro model files in /home/claude/kmodel (see audio-kit/README.md).

Cloud render: copy this folder to a scratch dir, `npm i playwright@1.64.1 @fontsource/archivo @fontsource/jetbrains-mono @fontsource/ibm-plex-sans-arabic`, `pip install kokoro-onnx soundfile --break-system-packages`, then `python3 mix.py cues/r51.json cues/r51.wav` and `./rr.sh r51` (the scripts cd to their own folder). Preview: `./prev.sh r51 0,4,8`.
