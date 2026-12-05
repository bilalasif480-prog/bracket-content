#!/bin/bash
cd "$(dirname "$0")"; r=$1; i=0; args=""
for t in 0 4 8 11 15 16.6; do ffmpeg -loglevel error -y -ss $t -i out/final_$r.mp4 -frames:v 1 qa/${r}_$i.png; args="$args -i qa/${r}_$i.png"; i=$((i+1)); done
ffmpeg -loglevel error -y $args -filter_complex "xstack=inputs=6:layout=0_0|1080_0|2160_0|3240_0|4320_0|5400_0,scale=2160:-1" qa/strip_$r.png
ffprobe -v error -show_entries format=duration,size -of csv=p=0 out/final_$r.mp4
