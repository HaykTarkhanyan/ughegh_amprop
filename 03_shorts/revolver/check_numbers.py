"""Every number of the short «Երկու փամփուշտ», counted over all equally likely cases; and the length of the narration.

Usage (from anywhere, under 1 s):  python -X utf8 standalone_videos/revolver/check_numbers.py
Prints one line per check; exit code 1 if one fails.
"""
import json
import sys
from fractions import Fraction
from itertools import combinations
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
BEATS = json.loads((Path(__file__).with_name("narration.hy.json")).read_text(encoding="utf-8"))
TEXT = {b["key"]: b["text"] for b in BEATS}
SIDE_BY_SIDE = [{i, (i + 1) % 6} for i in range(6)]
RANDOM = [set(c) for c in combinations(range(6), 2)]
bad = 0


def check(what, ok):
    global bad
    bad += not ok
    print("ok  " if ok else "FAIL", what)


def leave(drums, step):
    """Danger of the second pull without a new spin: over all (drum, chamber at the hammer) with an empty first chamber."""
    cases = [(d, h) for d in drums for h in range(6) if h not in d]
    return Fraction(sum((h + step) % 6 in d for d, h in cases), len(cases))


def spin(drums):
    return Fraction(sum(h in d for d in drums for h in range(6)), 6 * len(drums))


for step in (1, -1):
    check(f"side by side, leave it, turning {step:+d}: 1/4", leave(SIDE_BY_SIDE, step) == Fraction(1, 4))
    check(f"random chambers, leave it, turning {step:+d}: 2/5", leave(RANDOM, step) == Fraction(2, 5))
check("spin again, side by side: 2/6 = 1/3", spin(SIDE_BY_SIDE) == Fraction(2, 6) == Fraction(1, 3))
check("spin again, random chambers: 1/3", spin(RANDOM) == Fraction(1, 3))
check("side by side: leaving is better; random: spinning is better", leave(SIDE_BY_SIDE, 1) < spin(SIDE_BY_SIDE) and leave(RANDOM, 1) > spin(RANDOM))

# the picture: empties 1 to 4 in the order in which they come to the hammer, then the two bullets
drum = [1, 2, 3, 4, "bullet", "bullet"]
after = {drum[i]: drum[(i + 1) % 6] for i in range(4)}
check(f"after an empty chamber: {after}", after == {1: 2, 2: 3, 3: 4, 4: "bullet"})
for n in range(1, 5):                                 # given a bullet-free first chamber, the four empties are equally likely
    check(f"empty chamber {n} was at the hammer: 1/4", Fraction(1, 6) / Fraction(4, 6) == Fraction(1, 4))

# the words say these numbers, and the open question is not answered
for key, words in {"hook": ["Երկու փամփուշտ", "իրար կողք"], "setup": ["վեց բնիկ", "մեկ բնիկով"], "spin": ["վեց հավասարահավանական բնիկից երկուսը", "երկու վեցերորդ", "մեկ երրորդ"], "click": ["չորս դատարկ բնիկներն", "դրանցից ցանկացածում"],
                   "steps": ["Չորս դեպքից մեկը", "մեկ քառորդ"]}.items():
    for w in words:
        check(f"{key}: «{w}» is said", w in TEXT[key])
check("the answer is not said before both numbers", not any("լավ է" in TEXT[k] for k in ("hook", "setup", "ask", "spin", "click", "steps")) and "լավ է թողնել" in TEXT["idea"])
check("yours: no answer is given away", not any(w in TEXT["yours"] for w in ("հինգերորդ", "երրորդ", "ավելի լավ")))
n = sum(map(len, TEXT.values()))
seconds = n / 750 * 60 + 0.1 + 4.4 + 0.35 * len(TEXT) + 1.5
check(f"{n} characters, about {seconds:.0f} s with the pauses: under 90 s", seconds < 90)
print(f"{'all checks passed' if not bad else f'{bad} FAILED'}")
sys.exit(bool(bad))
