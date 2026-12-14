#!/usr/bin/env python3
"""Add the demo AI assistant chat (CLAUDE.md "Premium previews", brief §37) to a preview.
Pre-written conversation only: no AI service or API is ever called. Usage: python3 previews/_aichat.py <slug> [<slug> ...]
Each slug has its own colours and its own conversation that fits the business (CFG below)."""
import sys, json, html, pathlib, re

CFG = {
 'cafeteria-cortado-salford': dict(name='Cafeteria Cortado', head='#1c120c', accent='#c98b4e', bg='#fffaf3', line='#eadbc8',
   msgs=["Hi! Can I book a table for 4 this Saturday? Sorry, it's late!", "No problem, I'm here day and night. For four on Saturday I can hold 10:30 or 12:00. Which suits you?"],
   opts=['Sat 10:30', 'Sat 12:00'], done='Booked! Table for 4, {o}. See you then ☕'),
 'nails-spa-emporium-wigan': dict(name='The Nails & Spa Emporium', head='#2f3a33', accent='#b8955a', bg='#f4efe7', line='#e2d8c9',
   msgs=["Hi, have you got anything for gel nails on Friday after work?", "Yes! On Friday I have 17:15 or 18:00 for gel nails. Which would you like?"],
   opts=['Fri 17:15', 'Fri 18:00'], done="Booked in for gel nails, {o}. I'll text you a reminder the day before ✨"),
 'buxton-road-cafe-hazel-grove': dict(name='Buxton Road Cafe', head='#1f3d2c', accent='#f6b625', bg='#fdf6e6', line='#e8dcc2', accent_text='#1d2a22',
   msgs=["Morning! Can we book breakfast for 6 people this Saturday?", "We'd love to have you. For 6 on Saturday I can hold 9:30 or 10:15. Which works best?"],
   opts=['Sat 9:30', 'Sat 10:15'], done='All booked! Breakfast for 6, {o}. See you Saturday 🍳'),
 'cucina-cafe-leigh': dict(name='Cucina Cafe', head='#10261f', accent='#e2683c', bg='#faf1df', line='#e5d9c1',
   msgs=["Hiya, can I book a table for 2 for lunch tomorrow?", "Of course! For two tomorrow I have 12:30 or 13:15. Which would you like?"],
   opts=['12:30', '13:15'], done="Done! Table for 2 tomorrow at {o}. We'll see you then 😊"),
 'happy-nails-bury': dict(name='Happy Nails', head='#0f4c4a', accent='#e83f6f', bg='#fffaf0', line='#f1e3bf',
   msgs=["Hi! Can I get a full set this week? I'm off on Thursday", "Thursday works! I have 11:00 or 14:30 for a full set. Which one?"],
   opts=['Thu 11:00', 'Thu 14:30'], done="You're booked for a full set, {o}. Reminder coming the day before 💅"),
 'korner-kitchen-middleton': dict(name='Korner Kitchen', head='#2f6763', accent='#e7a4a7', bg='#fdf8f0', line='#d9ecea', accent_text='#2b2a2e',
   msgs=["Hi, can I book brunch for 3 on Sunday? Sorry for the late message", "No need to be sorry, I'm here 24/7. For three on Sunday I can do 10:00 or 11:30. Which suits?"],
   opts=['Sun 10:00', 'Sun 11:30'], done='Lovely, brunch for 3 is booked for {o}. See you Sunday!'),
 'no29-romiley': dict(name='No29', head='#6d1d2c', accent='#e0a526', bg='#f7efe2', line='#dcc9ad', accent_text='#2a1a17',
   msgs=["Hi! Can we book a table for 6 on Saturday? It's for a birthday", "Happy birthday to them! For 6 on Saturday I can hold 12:00 or 13:30. Which works?"],
   opts=['Sat 12:00', 'Sat 13:30'], done="Booked! Table for 6, {o}. I've added a note that it's a birthday 🎉"),
 'persian-stop-chorlton': dict(name='The Persian Stop', head='#0d2a33', accent='#f2a51a', bg='#fbf5ea', line='#e3d5bd', accent_text='#1d1a17',
   msgs=["Salam! Can I book a table for 2 tomorrow evening?", "Salam! Of course. For two tomorrow evening I have 18:30 or 19:45. Which would you like?"],
   opts=['18:30', '19:45'], done="You're booked! Table for 2 tomorrow at {o}. Enjoy your meal 🌿"),
 'pokusevskis-heaton-moor': dict(name="Pokusevski's", head='#2c3622', accent='#c4572e', bg='#fbf6ec', line='#e6dcc6',
   msgs=["Hello, could I book a table for 4 for lunch on Friday?", "Of course! For four on Friday I have 12:00 or 13:00. Which suits you best?"],
   opts=['Fri 12:00', 'Fri 13:00'], done="Booked! Table for 4 on {o}. See you Friday."),
 'steam-cafe-cheadle': dict(name='Steam Cafe', head='#1b2427', accent='#63e6d8', bg='#12181a', line='#334348', accent_text='#12181a', text='#eef7f5', bubble='#243034',
   msgs=["Hey, can I order two coffees to pick up at 8:15 tomorrow?", "Sure thing! Two coffees for collection tomorrow. Shall I have them ready for 8:15 or 8:30?"],
   opts=['8:15', '8:30'], done="Order's in! Two coffees ready for you at {o} tomorrow ☕"),
 'the-cafe-oldham': dict(name='The Cafe', head='#173a2c', accent='#b8323f', bg='#fffaf0', line='#e4d7bd',
   msgs=["Hi, can I book a table for 4 on Sunday morning?", "Of course! For four on Sunday morning I can hold 9:30 or 10:30. Which works for you?"],
   opts=['Sun 9:30', 'Sun 10:30'], done="Lovely, you're booked for {o}. See you Sunday!"),
 'us-four-sale': dict(name='Us Four', head='#15131d', accent='#d7263d', bg='#fff6e6', line='#f0dcc0',
   msgs=["Hiya! Any chance of a table for 4 on Friday night?", "Yes! For four on Friday I've got 18:00 or 19:30. Which do you want?"],
   opts=['Fri 18:00', 'Fri 19:30'], done='Booked! Table for 4, {o}. See you Friday 🍒'),
 'la-fleur-bridal-middleton': dict(name='La Fleur Bridal', head='#4a2f4f', accent='#c98a8f', bg='#fbf3f1', line='#f4e4e0',
   msgs=["Hi, I've just got engaged! Can I book a bridal appointment? Sorry, it's late", "Congratulations! I'm here any time. I have Wednesday at 14:00 or Saturday at 10:00 for a bridal appointment. Which is better for you?"],
   opts=['Wed 14:00', 'Sat 10:00'], done="Wonderful, your bridal appointment is booked for {o}. I'll send you a reminder the day before 💐"),
 'birch-pet-hotel-heywood': dict(name='Birch Pet Hotel', head='#2f5a3c', accent='#f2b33d', bg='#f4f0e6', line='#e9e2d0', accent_text='#1f2a20',
   msgs=["Hi, have you got space for my dog from 22 to 29 December?", "Let me check those dates for you. Yes, there's space! Shall I send you the stay request form now?"],
   opts=['Yes please', 'Not yet'], done="Done! The stay request form is on its way to your phone, and reception will confirm your dates by text 🐾",
   no="No problem. Just message again whenever you're ready, I'm here day and night."),
}

TPL = """
<!-- Bracket demo AI assistant (pre-written chat, no AI service is called) -->
<style>
.bxai-fab{position:fixed;right:16px;bottom:64px;z-index:9990;width:62px;height:62px;border-radius:50%;border:0;background:__HEAD__;color:#fff;font:800 13px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 26px rgba(0,0,0,.3);animation:bxaiP 2.4s ease-in-out infinite}
@keyframes bxaiP{50%{box-shadow:0 10px 26px rgba(0,0,0,.3),0 0 0 10px __ACCENT__44}}
.bxai-fab i{position:absolute;top:2px;right:2px;width:16px;height:16px;border-radius:50%;background:__ACCENT__;border:3px solid #fff}
.bxai{display:block!important;flex-direction:column!important;position:fixed;right:12px;bottom:64px;z-index:9991;width:min(360px,calc(100vw - 24px));background:__BG__;border-radius:24px;box-shadow:0 18px 50px rgba(0,0,0,.32);overflow:hidden;transform:scale(.6) translateY(40px);transform-origin:bottom right;opacity:0;pointer-events:none;transition:all .35s cubic-bezier(.2,.9,.3,1.2);font-family:inherit}
.bxai.bxai-open{transform:none;opacity:1;pointer-events:auto}
.bxai-h{background:__HEAD__;color:#fff;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}
.bxai-h b{font-size:17px}.bxai-h small{display:block;font-size:11px;opacity:.8;margin-top:2px}
.bxai-h button{background:none;border:0;color:#fff;font-size:22px;cursor:pointer}
.bxai-b{width:auto!important;padding:14px;display:flex;flex-direction:column;gap:8px;min-height:230px;max-height:52vh;overflow:auto;background:__BG__}
.bxai-m{max-width:82%;padding:10px 13px;border-radius:18px;font-size:14px;line-height:1.4;animation:bxaiIn .3s ease}
@keyframes bxaiIn{from{transform:scale(.8);opacity:0}}
.bxai-m.c{align-self:flex-end;background:__ACCENT__;color:__ACCENTTEXT__;border-bottom-right-radius:6px}
.bxai-m.a{align-self:flex-start;background:__BUBBLE__;color:__TEXT__;border:1px solid __LINE__;border-bottom-left-radius:6px}
.bxai-m.a small{display:block;font-size:10px;font-weight:700;letter-spacing:.5px;margin-top:4px;opacity:.7}
.bxai-t{align-self:flex-start;background:__BUBBLE__;border:1px solid __LINE__;border-radius:18px;padding:10px 14px}
.bxai-t span{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#aaa;animation:bxaiD 1s infinite}
.bxai-t span:nth-child(2){animation-delay:.15s}.bxai-t span:nth-child(3){animation-delay:.3s}
@keyframes bxaiD{50%{transform:translateY(-4px);opacity:.4}}
.bxai-q{display:flex;gap:6px;flex-wrap:wrap;align-self:flex-end}
.bxai-q button{border:2px solid __HEAD__;background:#fff;color:#222;border-radius:16px;padding:7px 12px;font:700 13px system-ui,sans-serif;cursor:pointer}
.bxai-f{padding:10px 14px;font-size:12px;color:__TEXT__;opacity:.7;border-top:1px solid __LINE__;text-align:center;background:__BG__}
</style>
<button class="bxai-fab" id="bxaiFab" data-step="__STEP1__" aria-label="Chat with the assistant">Chat<i></i></button>
<div class="bxai" id="bxai"><div class="bxai-h"><div><b>__NAME__</b><small>AI assistant · replies in seconds, day or night</small></div><button id="bxaiX" aria-label="Close">×</button></div><div class="bxai-b" id="bxaiB"></div><div class="bxai-f">Demo chat. Want to try a real one? Send @bracketkw a message on Instagram.</div></div>
<script>
(function(){
 var C=__CFG__;
 var fab=document.getElementById('bxaiFab'),box=document.getElementById('bxai'),body=document.getElementById('bxaiB'),started=false;
 function add(cls,h){var d=document.createElement('div');d.className='bxai-m '+cls;d.innerHTML=h;body.appendChild(d);body.scrollTop=body.scrollHeight;return d}
 function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
 async function bot(h,ms){var t=document.createElement('div');t.className='bxai-t';t.innerHTML='<span></span><span></span><span></span>';body.appendChild(t);body.scrollTop=body.scrollHeight;await wait(ms||950);t.remove();add('a',h+'<small>AI ASSISTANT</small>')}
 async function run(){started=true;await wait(300);add('c',C.msgs[0]);await bot(C.msgs[1]);
  var q=document.createElement('div');q.className='bxai-q';
  C.opts.forEach(function(o,i){var b=document.createElement('button');b.textContent=o;if(i===0)b.setAttribute('data-step',C.step2);b.onclick=async function(){q.remove();add('c',o);await bot((i===1&&C.no)?C.no:C.done.replace('{o}',o),1100)};q.appendChild(b)});
  body.appendChild(q);body.scrollTop=body.scrollHeight}
 fab.onclick=function(){box.classList.add('bxai-open');fab.style.display='none';if(!started)run()};
 document.getElementById('bxaiX').onclick=function(){box.classList.remove('bxai-open');fab.style.display=''};
})();
</script>
"""

def esc(s): return html.escape(s, quote=True)

for slug in sys.argv[1:]:
    c = CFG[slug]; p = pathlib.Path(__file__).parent / slug / 'index.html'; s = p.read_text()
    if 'aiFab' in s and 'bxaiFab' not in s: print(slug, 'has its own chat, skipped'); continue
    s = re.sub(r'\n<!-- Bracket demo AI assistant.*?</script>\n', '', s, flags=re.S)
    steps = [int(x) for x in re.findall(r'data-step="(\d+)"', s)]
    top = max(steps) if steps else 0
    cfg = {'msgs': c['msgs'], 'opts': c['opts'], 'done': c['done'], 'no': c.get('no'), 'step2': str(top + 2)}
    block = (TPL.replace('__HEAD__', c['head']).replace('__ACCENT__', c['accent']).replace('__BG__', c['bg'])
             .replace('__LINE__', c['line']).replace('__ACCENTTEXT__', c.get('accent_text', '#fff'))
             .replace('__TEXT__', c.get('text', '#222')).replace('__BUBBLE__', c.get('bubble', '#fff'))
             .replace('__NAME__', esc(c['name'])).replace('__STEP1__', str(top + 1))
             .replace('__CFG__', json.dumps(cfg, ensure_ascii=False).replace('</', '<\\/')))
    i = s.rfind('</body>'); assert i > 0, slug
    p.write_text(s[:i] + block + s[i:]); print(slug, 'chat added, steps', top + 1, top + 2)
