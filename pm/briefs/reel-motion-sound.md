# Reel motion and sound (from the "director" skill, Bilal 17 Dec 2026)

Bilal tried the "director" skill on 17 Dec 2026 and said: keep only the useful parts. These are them.
The reel shape, story, voice, captions and brand colours stay exactly as CLAUDE.md says. This only changes how
things move and sound. Code: `_engine/dmotion.js` (copy into each week's `_engine/`), sound: `audio-kit/dsfx.js`.

## Movement
1. Nothing moves at one flat speed. Every move eases in and out.
2. Before a big move, it pulls back the other way first (10-15% of the distance, about a third of the time): `wind()`.
3. When something stops, the loose parts keep going a moment, then settle (a head turning away, a hanging pill, a tag,
   a phone landing): `settle()`.
4. Heavy things start slowly and land hard (`drop()`); light things drift (hearts, notifications).
5. Related parts start 0.05 to 0.15 s apart, never on the same frame: `stagger()`.
6. No popping in from nothing (scale from 0) and no elastic bouncing. Things slide, fall or rise in.
7. Give big moves time: a phone or card arriving needs about half a second. If it is over in three frames nobody sees it.

## Light and camera
8. One bright spot on the hero (the owner, the phone that matters); the rest a little darker: `light()`.
9. One slow, eased camera per beat with a reason: push in for feeling, pull out for scale (about 1.0 to 1.07): `cam()`.
   It arrives just after the action, never before. No shake, no spinning. Headlines and counters are drawn on top,
   outside the camera, so they never move or clip.

## Sound
10. Every visible move gets a sound that fits it (a tap knocks, a card slides, a notification chimes, a loss thuds).
11. Hits land on the exact frame of contact.
12. Drop the music just before the payoff (the fix arriving): `"hush": [[from, to]]` in the cue file.
13. The biggest moment is the loudest. About 1 to 3 sounds a second; never more than 4 (dsfx.js warns).

## How
- Write the cues as `cues/rNN-sfx.json` (`{"dur": 17.4, "cues": [{"t": 0.2, "s": "knock", "for": "what moves"}]}`),
  then `node ../../audio-kit/dsfx.js cues/rNN-sfx.json cues/rNN-sfx.wav`.
- In `cues/rNN.json` add `"sfx_wav": "<that wav>"`, `"sfx_gain": 0.42`, `"hush": [[9.55, 10.2]]`, and leave out the old
  `sfx` list. `mix.py` keeps the voice, music and ducking as before.
- When a move is retimed, move its sound with it.

Left out on purpose: the 3D engine, the film player, the example films and the one-line-of-text limit (our reels need
the voice, the hook line, counters and the end card).
