#!/bin/bash
# grid.sh rNN : a frame every 0.5 s from out/final_rNN.mp4 -> qa/grid_rNN.png (10 columns)
cd "$(dirname "$0")"; r=$1
ffmpeg -loglevel error -y -i out/final_$r.mp4 -vf "fps=2,scale=216:-1,tile=10x3" -frames:v 1 qa/grid_$r.png
