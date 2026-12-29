"""100 invented places with the very same risk, 50 small (20 people counted) and 50 large (2,000): who comes first and last? For small_places.

Usage (from 03_shorts/): python small_places/places.py      -> small_places/places.json (~5 s)
"""
import json
from math import comb
from pathlib import Path

import numpy as np

SMALL, LARGE, RISK, SEED, TIMES = 20, 2000, 0.3, 509, 20000
rng = np.random.default_rng(SEED)
size = np.array([SMALL] * 50 + [LARGE] * 50)


def one(g):
    share = g.binomial(size, RISK) / size
    order = np.argsort(share + g.random(100) * 1e-9)  # ties in random order
    return share, order


share, order = one(rng)
first, last = order[:10], order[-10:]
many = [(int((o[:10] < 50).sum()), int((o[-10:] < 50).sum())) for o in (one(rng)[1] for _ in range(TIMES))]
out = {
    "places": [{"size": int(size[i]), "share": round(float(share[i]), 4)} for i in range(100)],
    "best10_small": int((first < 50).sum()), "worst10_small": int((last < 50).sum()),
    "large_min": round(float(share[50:].min()), 3), "large_max": round(float(share[50:].max()), 3), "small_min": float(share[:50].min()), "small_max": float(share[:50].max()),
    "all_20_small_in_percent_of_runs": round(100 * float(np.mean([a == 10 and b == 10 for a, b in many])), 1),
    "coin_8_or_more_heads_of_10": round(sum(comb(10, k) for k in (8, 9, 10)) / 2**10, 4),
    "coin_800_or_more_heads_of_1000": float(sum(comb(1000, k) for k in range(800, 1001)) / 2**1000),
}
Path(__file__).with_name("places.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
print({k: v for k, v in out.items() if k != "places"})
