# AE Pathology — Cell Injury (Remotion)

Formal medical class video, 1920×1080, 30fps, burgundy/gold/cream.
Left: key points revealed in sync with the voice. Right: animated 3D cell
(Three.js via @remotion/three) that changes per scene — swelling, lipid
droplets, membrane rupture, calcium influx, ROS, free-radical atom, etc.
Bottom: subtitle + progress bar. Header: AE Pathology / Cell Injury.

## Inputs
- `input/voice.wav` — TTS narration, 1570.83s (26:10.83), used unchanged
- `input/cell-injury.pdf` — 18-page topic–subtopic analysis
- `input/script.txt` — narration script
- `scenes.json` — 22 scenes: key points, cue phrases, PDF page crops

## Timing
Scene starts are anchored to the actual section headings in the audio
(silence-gap alignment in `scripts/align.py`, spot-checked with Whisper),
not to the estimated times in the brief — the headings occur earlier
than estimated (e.g. Definition at 0:34.7, Mechanisms at 13:00.7,
Removal of Free Radicals at 25:08.4). Subtitles are sentence-level,
split when long, timed from the same alignment.

## Rebuild
```
npm install
cp input/voice.wav public/voice.wav
python3 scripts/align.py        # sentence timings from audio pauses
python3 scripts/build-data.py   # scenes.json + timings -> src/data.json
npm run dev                     # preview
bash scripts/render-chunks.sh   # render 12 muted chunks, 2 parallel (checkpointed)
```
Then concat chunks and mux the original audio:
```
for i in $(seq 1 12); do echo "file 'out/chunks/chunk$i.mp4'"; done > out/list.txt
ffmpeg -f concat -safe 0 -i out/list.txt -i input/voice.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest \
  out/AE_Pathology_Cell_Injury.mp4
```
Note: the 3D panel renders at half resolution (364x424, upscaled) for speed;
full-res WebGL was ~2fps on this machine vs ~7fps half-res parallel.
