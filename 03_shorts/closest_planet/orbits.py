"""Mean distances from the Earth and who is nearest, for closest_planet: circular orbits in one plane, 200 years, a step of half a day.

Usage (from 03_shorts/): python closest_planet/orbits.py      -> closest_planet/orbits.json (~1 s)
"""
import json
from pathlib import Path

import numpy as np

AU, YEARS = 149.6, 200  # million km
ORBITS = {"Mercury": (0.387, 87.969), "Venus": (0.723, 224.701), "Mars": (1.524, 686.98)}
t = np.arange(0, 365.25 * YEARS, 0.5)


def place(r, period):
    return np.stack([r * np.cos(2 * np.pi * t / period), r * np.sin(2 * np.pi * t / period)])


earth = place(1, 365.256)
d = {k: np.hypot(*(place(*v) - earth)) for k, v in ORBITS.items()}
nearest = np.argmin(np.stack(list(d.values())), 0)
out = {k: {"mean_mln_km": round(float(v.mean() * AU), 1), "min_mln_km": round(float(v.min() * AU), 1), "max_mln_km": round(float(v.max() * AU), 1), "nearest_percent": round(float(100 * (nearest == i).mean()), 1)} for i, (k, v) in enumerate(d.items())}
Path(__file__).with_name("orbits.json").write_text(json.dumps(out, indent=1) + "\n", encoding="utf-8")
print(json.dumps(out))
