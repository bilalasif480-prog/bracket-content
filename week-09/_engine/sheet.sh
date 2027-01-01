#!/bin/bash
# sheet.sh rNN "t1,t2,..." : render those frames and tile them 7 across -> qa/prev_rNN.png
cd "$(dirname "$0")"; r=$1; ts=$2
export PW_CHROMIUM=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)
node render.js $r $ts > /dev/null || exit 1
python3 - "$r" "$ts" <<'PY'
import sys,subprocess
r,ts=sys.argv[1],[str(float(x)).rstrip('0').rstrip('.') if '.' in x else x for x in sys.argv[2].split(',')]
ins=[];[ins.extend(['-i',f'out/{r}_t{t}.png']) for t in ts]
n=len(ts);fc=''.join(f'[{i}]scale=360:-1,drawtext=text={t}:x=8:y=8:fontsize=28:fontcolor=white:box=1:boxcolor=black[v{i}];' for i,t in enumerate(ts))
fc+=''.join(f'[v{i}]' for i in range(n))+f'xstack=inputs={n}:layout='+'|'.join(f'{(i%7)*360}_{(i//7)*640}' for i in range(n))+f':fill=black'
subprocess.run(['ffmpeg','-loglevel','error','-y',*ins,'-filter_complex',fc,f'qa/prev_{r}.png'],check=True)
PY
echo qa/prev_$r.png
