#!/bin/bash
# 12 chunks, 2 renders in parallel (concurrency 2 each) — fastest measured
# config for the WebGL 3D panel on this machine. Skips finished chunks.
cd "$(dirname "$0")/.."
ranges=("0-3926" "3927-7853" "7854-11780" "11781-15707" "15708-19634" "19635-23561" "23562-27488" "27489-31415" "31416-35342" "35343-39269" "39270-43196" "43197-47124")
render_one() {
  local i=$1 r=$2
  local out="out/chunks/chunk$i.mp4"
  if [ -s "$out" ]; then echo "chunk $i exists, skipping"; return 0; fi
  echo "=== chunk $i/12 frames $r $(date +%H:%M:%S) ==="
  ./node_modules/.bin/remotion render CellInjury "$out" --frames=$r --concurrency=2 --image-format=jpeg --jpeg-quality=88 --codec=h264 --crf=18 --x264-preset=faster --muted 2>&1 | tail -1
  echo "chunk $i done $(date +%H:%M:%S)"
}
export -f render_one
for ((k=0; k<12; k+=2)); do
  render_one $((k+1)) "${ranges[$k]}" &
  render_one $((k+2)) "${ranges[$((k+1))]}" &
  wait
done
echo "ALL CHUNKS DONE"
