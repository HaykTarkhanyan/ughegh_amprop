"""Parse caption chunks, print timing stats, and audio level between/within chunks.
usage: python vtt_chunks.py <vtt> <feats.csv>
"""
import re
import sys
import numpy as np

vtt, feats = sys.argv[1], sys.argv[2]
txt = open(vtt, encoding="utf-8").read()
pat = re.compile(r"(\d+):(\d+):([\d.]+) --> (\d+):(\d+):([\d.]+)\n(.+?)\n", re.S)
chunks = []
for m in pat.finditer(txt):
    s = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
    e = int(m[4]) * 3600 + int(m[5]) * 60 + float(m[6])
    chunks.append((s, e, m[7].strip()))
a = np.loadtxt(feats, delimiter=",", skiprows=1)
words = sum(len(c[2].split()) for c in chunks)
span = chunks[-1][1] - chunks[0][0]
print(f"chunks {len(chunks)}, words {words}, span {span:.1f}s, wpm {words/span*60:.0f}")
wpc = [len(c[2].split()) for c in chunks]
dur = [c[1] - c[0] for c in chunks]
print(f"words/chunk mean {np.mean(wpc):.2f} min {min(wpc)} max {max(wpc)}; chunk dur mean {np.mean(dur):.2f}s median {np.median(dur):.2f}s")
print("words/chunk histogram:", {k: wpc.count(k) for k in sorted(set(wpc))})
for s, e, t in chunks:
    m = (a[:, 0] >= s) & (a[:, 0] < e)
    lv = a[m, 1]
    print(f"{s:6.2f}-{e:6.2f} ({e-s:4.2f}) {t:28s} lvl {lv.mean() if len(lv) else 0:6.1f}")
