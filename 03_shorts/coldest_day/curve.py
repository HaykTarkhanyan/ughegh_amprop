"""The average year in Yerevan, from NOAA's daily measurements (GHCN-Daily, station AM000037789, 1113 m): the curve of the film and three of its numbers.
Run from 03_shorts/:  python coldest_day/curve.py <path to AM000037789.dly>      (a few seconds)
The file: https://www.ncei.noaa.gov/pub/data/ghcn/daily/all/AM000037789.dly  (about 1 MB, not kept in the repo). Writes coldest_day/curve.json.
Daily mean = the station's own (TAVG); values with a quality flag are left out. The count of winters depends on this: 102 winters, 98 after the solstice (96%); with (highest + lowest) / 2 it is 83 winters
and 76 after (92%), with both series together 110 and 103 (94%). The picture stays the same."""
import json
import math
import sys
from datetime import date, timedelta
from pathlib import Path

mean = {}
for line in Path(sys.argv[1]).read_text(encoding="ascii").splitlines():
    y, m, el = int(line[11:15]), int(line[15:17]), line[17:21]
    if el != "TAVG":
        continue
    for d in range(31):
        v, flag = int(line[21 + d * 8:26 + d * 8]), line[27 + d * 8]
        if v == -9999 or flag != " ":
            continue
        mean[date(y, m, d + 1)] = v / 10

# the average of every calendar day, 1901 to 2000, then a running mean over 15 days
days = [date(2001, 1, 1) + timedelta(n) for n in range(365)]
clim = []
for d in days:
    x = [mean[q] for y in range(1901, 2001) if (q := date(y, d.month, d.day)) in mean]
    clim.append(sum(x) / len(x))
smooth = [sum(clim[(i + k) % 365] for k in range(-7, 8)) / 15 for i in range(365)]
at = {(d.month, d.day): round(v, 2) for d, v in zip(days, smooth)}


def daylight(d, lat=40.18):
    """Hours from sunrise to sunset (the sun's upper edge, usual refraction)."""
    n = (d - date(d.year, 1, 1)).days + 1
    dec = math.radians(-23.44) * math.cos(2 * math.pi / 365.24 * (n + 10) + 2 * 0.0167 * math.sin(2 * math.pi / 365.24 * (n - 2)))
    c = (math.sin(math.radians(-0.833)) - math.sin(math.radians(lat)) * math.sin(dec)) / (math.cos(math.radians(lat)) * math.cos(dec))
    return 24 / math.pi * math.acos(c)


# winter by winter: when was the coldest day?
before = on = after = n = 0
for y in range(min(mean).year, max(mean).year + 1):
    w = [date(y, 11, 1) + timedelta(k) for k in range(151)]
    x = [(mean[d], d) for d in w if d in mean]
    if len(x) < 145:
        continue
    n += 1
    d = min(x)[1]
    if d < date(y, 12, 21):
        before += 1
    elif d <= date(y, 12, 22):
        on += 1
    else:
        after += 1

axis = [date(2000, 11, 1) + timedelta(k) for k in range(0, 151, 5)]
out = {"station": "AM000037789 Yerevan, 1113 m", "years": "1901-2000, 15-day running mean",
       "curve": [{"d": d.strftime("%d.%m"), "t": at[(d.month, min(d.day, 28) if d.month == 2 else d.day)], "h": round(daylight(d), 2)} for d in axis],
       "dec21": at[(12, 21)], "jan21": at[(1, 21)], "coldest": min(at, key=at.get), "hottest": max(at, key=at.get),
       "daylight_dec21": round(daylight(date(2001, 12, 21)), 2), "daylight_jan21": round(daylight(date(2001, 1, 21)), 2),
       "winters": n, "before": before, "on": on, "after": after}
Path("coldest_day/curve.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print({k: v for k, v in out.items() if k != "curve"})
print([(c["d"], c["t"], c["h"]) for c in out["curve"]])
