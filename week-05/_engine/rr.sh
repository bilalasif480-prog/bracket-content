#!/bin/bash
# rr.sh rNN ... : render video, mux with cues/rNN.wav (phone-safe), -> out/final_rNN.mp4
cd "$(dirname "$0")"
export PW_CHROMIUM=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)
for r in "$@"; do
  node render.js $r > out/$r.log 2>&1 && ffmpeg -loglevel error -y -i out/$r.mp4 -i cues/$r.wav -filter_complex "[1:a]aresample=44100[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -ac 2 -b:a 160k -movflags +faststart -shortest out/final_$r.mp4 && echo "$r ok $(date +%T)" >> out/progress.txt
done
