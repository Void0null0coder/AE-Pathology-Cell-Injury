#!/usr/bin/env python3
"""Align script sentences to TTS audio using silence gaps (DP).

TTS audio has ~0.5s pauses at sentence/comma boundaries and ~1s at
paragraph boundaries. Each script sentence is assigned a span of speech
segments; cost = deviation from expected speech duration (chars/rate)
plus a penalty if the following pause is too short for a sentence end.
"""
import re, subprocess, json, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DURATION = 1570.83

text = open(os.path.join(ROOT, 'input/script.txt')).read()
paras = [p.strip().replace('\n', ' ') for p in text.split('\n\n') if p.strip()]

sentences = []  # (text, para_index, is_para_end)
for pi, p in enumerate(paras):
    parts = [s.strip() for s in re.split(r'(?<=[.!?])\s+(?=[A-Z0-9])', p) if s.strip()]
    for i, s in enumerate(parts):
        sentences.append({'text': s, 'para': pi, 'para_end': i == len(parts) - 1})

# silence gaps
out = subprocess.run(
    ['ffmpeg', '-hide_banner', '-i', os.path.join(ROOT, 'input/voice.wav'),
     '-af', 'silencedetect=noise=-40dB:d=0.22', '-f', 'null', '-'],
    capture_output=True, text=True).stderr
gaps = [(float(a), float(b)) for a, b in
        re.findall(r'silence_start: ([\d.]+).*?silence_end: ([\d.]+)', out, re.S)]
# speech segments between gaps
segs = []
prev_end = 0.0
for gs, ge in gaps:
    if gs - prev_end > 0.05:
        segs.append((prev_end, gs))
    prev_end = max(prev_end, ge)
if DURATION - prev_end > 0.05:
    segs.append((prev_end, DURATION))
print(f'sentences={len(sentences)} speech_segments={len(segs)} gaps={len(gaps)}')
speech_total = sum(b - a for a, b in segs)
chars_total = sum(len(s['text']) for s in sentences)
rate = chars_total / speech_total
print(f'speech={speech_total:.1f}s chars={chars_total} rate={rate:.2f} chars/s')

# DP: sentence i consumes segments j..k-1 (k>j), all segments consumed.
N, M = len(sentences), len(segs)
# prefix speech duration
pref = [0.0]
for a, b in segs:
    pref.append(pref[-1] + (b - a))

INF = float('inf')
# dp over (i,j) only near diagonal band to keep it fast
# expected segment index for sentence i
exp_j = [round(M * i / N) for i in range(N + 1)]
BAND = 90
dp = [dict() for _ in range(N + 1)]
back = [dict() for _ in range(N + 1)]
dp[0][0] = 0.0
for i in range(N):
    s = sentences[i]
    expected = len(s['text']) / rate
    # short headings spoken slower per char; allow slack via log-ratio cost
    for j, cost_so_far in list(dp[i].items()):
        if abs(j - exp_j[i]) > BAND:
            continue
        # try consuming 1..8 segments
        for k in range(j + 1, min(M, j + 9) + 1):
            if abs(k - exp_j[i + 1]) > BAND:
                continue
            dur = pref[k] - pref[j]
            # log ratio cost, weighted by sqrt(expected)
            c = (math.log(max(dur, 0.05) / expected) ** 2) * (2.0 + expected)
            # pause after sentence: gap between seg k-1 end and seg k start
            if k < M:
                pause = segs[k][0] - segs[k - 1][1]
                want = 0.85 if s['para_end'] else 0.45
                if pause < want - 0.18:
                    c += 2.5 * (want - 0.18 - pause) ** 2 * 10
                # internal pauses already in span are fine
            nc = cost_so_far + c
            if nc < dp[i + 1].get(k, INF):
                dp[i + 1][k] = nc
                back[i + 1][k] = j
    if i % 50 == 0:
        print(i, len(dp[i]))
print('final states', {k: round(v, 2) for k, v in dp[N].items() if k >= M - 3})
# best end: must consume all segments (allow last seg = trailing)
end_j = min(dp[N], key=lambda k: dp[N][k] + (0 if k == M else 50))
print('end_j', end_j, 'M', M)
bounds = [end_j]
j = end_j
for i in range(N, 0, -1):
    j = back[i][j]
    bounds.append(j)
bounds.reverse()
result = []
for i, s in enumerate(sentences):
    a, b = bounds[i], bounds[i + 1]
    start = segs[a][0] if a < M else DURATION
    end = segs[b - 1][1] if b > a else start
    result.append({**s, 'start': round(start, 3), 'end': round(end, 3),
                   'segs': b - a})
with open(os.path.join(ROOT, 'input/sentence-timings.json'), 'w') as f:
    json.dump(result, f, ensure_ascii=False, indent=1)
for r in result[:12]:
    print(f"{r['start']:8.2f} {r['end']:8.2f} {r['text'][:70]}")
print('...')
for r in result[-5:]:
    print(f"{r['start']:8.2f} {r['end']:8.2f} {r['text'][:70]}")
