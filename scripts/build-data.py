#!/usr/bin/env python3
"""Resolve scene cues to audio times; build src/data.json (scenes + subtitles)."""
import json, re, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DURATION = 1570.83
timings = json.load(open(os.path.join(ROOT, 'input/sentence-timings.json')))
scenes = json.load(open(os.path.join(ROOT, 'scenes.json')))['scenes']

# heading sentence index per scene
head_idx = []
pos = 0
for sc in scenes:
    for i in range(pos, len(timings)):
        if timings[i]['text'] == sc['heading']:
            head_idx.append(i); pos = i + 1; break
    else:
        sys.exit(f"heading not found: {sc['heading']}")

warnings = []

def resolve(cue, scene_i):
    lo = head_idx[scene_i]
    hi = head_idx[scene_i + 1] if scene_i + 1 < len(scenes) else len(timings)
    for i in range(lo, hi):
        if cue.lower() in timings[i]['text'].lower():
            return timings[i]['start'], timings[i]['end']
    warnings.append(f"scene {scene_i+1}: cue not found: {cue!r}")
    return timings[lo]['start'], timings[lo]['end']

out_scenes = []
for i, sc in enumerate(scenes):
    start = 0.0 if i == 0 else timings[head_idx[i]]['start']
    end = timings[head_idx[i + 1]]['start'] if i + 1 < len(scenes) else DURATION
    s = {k: v for k, v in sc.items() if k not in ('heading',)}
    s['start'] = round(start, 3); s['end'] = round(end, 3); s['index'] = i
    for key in ('items', 'rows', 'pages'):
        for it in s.get(key, []):
            if 'cue' in it:
                at, _ = resolve(it.pop('cue'), i)
                it['at'] = round(at + it.pop('delay', 0), 3)
            else:
                it['at'] = round(start, 3)
    if 'note' in s:
        at, _ = resolve(s['note'].pop('cue'), i)
        s['note']['at'] = round(at, 3)
    if 'definition' in s:
        for seg in s['definition']:
            at, _ = resolve(seg.pop('cue'), i)
            seg['at'] = round(at, 3)
    if 'flow' in s:
        at, fend = resolve(s.pop('flowCue'), i)
        n = len(s['flow'])
        s['flowAt'] = [round(at + (fend - at) * k / n, 3) for k in range(n)]
    out_scenes.append(s)

# subtitles
def clean(t):
    reps = [('A T P', 'ATP'), ('D N A', 'DNA'), ('R O S', 'ROS'), ('E R', 'ER'),
            ('R N A', 'RNA'), ('p H', 'pH'), ('C K', 'CK'), ('L D H', 'LDH'),
            ('I g M', 'IgM'), ('U V', 'UV'), ('C C l three', 'CCl3'),
            ('p fifty three', 'p53'), ('alpha-1', 'alpha-1')]
    for a, b in reps:
        t = t.replace(a, b)
    return t

subs = []
for t in timings:
    text = clean(t['text'])
    dur = t['end'] - t['start']
    if len(text) <= 118:
        subs.append({'start': t['start'], 'end': t['end'], 'text': text})
    else:
        # split at commas into <=118 char chunks, time proportional to length
        parts = re.split(r'(?<=,)\s+', text)
        chunks, cur = [], ''
        for p in parts:
            if cur and len(cur) + 1 + len(p) > 118:
                chunks.append(cur); cur = p
            else:
                cur = f'{cur} {p}'.strip()
        if cur:
            chunks.append(cur)
        total = sum(len(c) for c in chunks)
        cur_t = t['start']
        for c in chunks:
            cdur = dur * len(c) / total
            subs.append({'start': round(cur_t, 3), 'end': round(cur_t + cdur, 3), 'text': c})
            cur_t += cdur

data = {'duration': DURATION, 'fps': 30, 'scenes': out_scenes, 'subtitles': subs}
with open(os.path.join(ROOT, 'src/data.json'), 'w') as f:
    json.dump(data, f, ensure_ascii=False)
print(f"scenes={len(out_scenes)} subtitles={len(subs)}")
for s in out_scenes:
    print(f"{s['index']+1:2d} {int(s['start']//60)}:{s['start']%60:05.1f}–{int(s['end']//60)}:{s['end']%60:05.1f} {s['title']}")
for w in warnings:
    print('WARNING', w)
