// dsfx.js <sfx.json> <out.wav>: reel sound effects from the director sound kit (director-sound.js; all made from maths,
// no samples, nothing to license). sfx.json = {"dur": 17.4, "cues": [{"t": 0.2, "s": "knock", "db": 0, "pitch": 1, "for": "what moves"}]}
// Sounds: air whoosh whoosh-big flutter slide paper tick click clunk tap knock pop thud hit rumble riser glass chime shimmer
// spark crackle drop splash pour creak power-up power-down. The hit lands exactly on t. Then add "sfx_wav" to the reel's
// cue file so mix.py uses it instead of its own SFX.
const fs = require('fs'), vm = require('vm');
vm.runInThisContext(fs.readFileSync(__dirname + '/director-sound.js', 'utf8'));
const c = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const m = SOUND.mix(c.cues, { dur: c.dur, bed: null, hush: [] });
fs.writeFileSync(process.argv[3], SOUND.wav(m));
const busy = c.cues.length / c.dur;
console.log(`sounds ${c.cues.length} (${busy.toFixed(1)}/s${busy > 4 ? ' TOO BUSY: keep the ones that matter' : ''})`);
