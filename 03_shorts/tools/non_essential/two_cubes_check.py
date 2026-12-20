"""Every number the two_cubes Short says, by brute force (no search cut-offs, no outside data).

Days: two cubes, one digit a face, both always shown (the 5th is 05), cubes may swap places.
  - without turning a 6 into a 9, the best pair of cubes shows 28 of the 31 days;
  - with one face read as 6 or 9, all 31 work, in exactly 10 ways, and every one has 0, 1 and 2 on both cubes.
Months: the 12 three-letter names of Unicode CLDR for Armenian (stand-alone, abbreviated; read 2026-12-21 from
cldr-json main/hy/ca-gregorian.json) on three cubes: 18 different letters for 18 faces, but no arrangement works; with
ս turned over into ո it does. The month cubes drawn in the video (MCUBES in render/src/three/TwoCubes.tsx) read as
printed, ս on the first and ո on the second, fail exactly հոկ, մյս, հնս, սեպ; with both faces read either way, none.
English lower case needs the same trick twice (n/u and d/p; Gardner's version).

Usage (from 03_shorts/):  python tools/non_essential/two_cubes_check.py        # ~5 s; exit code 1 if a number changed
"""
import logging
import sys
import time
from itertools import combinations, combinations_with_replacement, permutations
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from runlog import setup as setup_logging  # noqa: E402

log = logging.getLogger("two_cubes_check")
DAYS = [f"{d:02d}" for d in range(1, 32)]
MONTHS_HY = "հնվ փտվ մրտ ապր մյս հնս հլս օգս սեպ հոկ նոյ դեկ".split()
MONTHS_EN = "jan feb mar apr may jun jul aug sep oct nov dec".split()
# the month cubes of the video, as printed (keep in step with MCUBES in render/src/three/TwoCubes.tsx)
VIDEO_CUBES = ["նսեմափ", "վկորգլ", "յհպտդօ"]
VIDEO_FAILS = {"հոկ", "մյս", "հնս", "սեպ"}


def shown(a: set[str], b: set[str]) -> list[str]:
    return [d for d in DAYS if (d[0] in a and d[1] in b) or (d[0] in b and d[1] in a)]


def day_pairs(flip: bool) -> tuple[int, list[tuple[str, str]]]:
    """The most days any pair of cubes can show, and the pairs that reach it. With flip, 6 and 9 are one face, '6'."""
    faces = list(combinations("012345678" if flip else "0123456789", 6))
    best, pairs = 0, []
    for a, b in combinations_with_replacement(faces, 2):
        n = len(shown(*(set(c) | ({"9"} if flip and "6" in c else set()) for c in (a, b))))
        if n > best:
            best, pairs = n, []
        if n == best:
            pairs.append(("".join(a), "".join(b)))
    return best, pairs


def month_cubes(months: list[str], flips: tuple[str, ...] = (), limit: int = 1) -> tuple[int, list[list[str]]]:
    """(different faces needed, arrangements found up to `limit`): a letter may sit on more than one cube."""
    names = [[next((p for p in flips if c in p), c) for c in m] for m in months]
    letters = sorted({c for m in names for c in m}, key=lambda c: (-sum(m.count(c) for m in names), c))
    ready: dict[int, list[list[str]]] = {}
    for m in names:
        ready.setdefault(max(letters.index(c) for c in m), []).append(m)
    subsets = [s for r in (1, 2, 3) for s in combinations(range(3), r)]
    at, load, found = {}, [0, 0, 0], []

    def rec(i: int) -> None:
        if len(found) >= limit or sum(load) + len(letters) - i > 18:
            return
        if i == len(letters):
            found.append([" ".join(c for c in letters if k in at[c]) for k in range(3)])
            return
        for s in subsets:
            if any(load[k] >= 6 for k in s):
                continue
            at[letters[i]] = s
            for k in s:
                load[k] += 1
            if all(any(all(k in at[c] for c, k in zip(m, p)) for p in permutations(range(3))) for m in ready.get(i, [])):
                rec(i + 1)
            for k in s:
                load[k] -= 1
            del at[letters[i]]

    rec(0)
    return len(letters), found


def failing(cubes: list[str], flips: tuple[str, ...] = ()) -> set[str]:
    """The Armenian months these three cubes cannot show; with flips, a face also reads as the other letter of its pair."""
    sets = [{next((p for p in flips if c in p), c) for c in cube} for cube in cubes]
    names = [[next((p for p in flips if c in p), c) for c in m] for m in MONTHS_HY]
    return {m for m, n in zip(MONTHS_HY, names) if not any(all(n[k] in sets[o[k]] for k in range(3)) for o in permutations(range(3)))}


def nearly(months: list[str]) -> tuple[list[str], list[str]]:
    """One arrangement of the single letters (one face each) that breaks only one month, and the month it breaks."""
    for broken in months:
        n, found = month_cubes([m for m in months if m != broken])
        for cubes in found:
            missing = [c for c in broken if not any(c in k for k in cubes)]
            free = [k for k in range(3) for _ in range(6 - len(cubes[k].split()))]
            if len(missing) <= len(free):
                for c, k in zip(missing, free):
                    cubes[k] += f" {c}"
                return cubes, [broken]
    return [], []


def main() -> int:
    setup_logging("two_cubes_check")
    t0 = time.perf_counter()
    plain, plain_pairs = day_pairs(False)
    full, pairs = day_pairs(True)
    log.info(f"without the 6/9 face: at most {plain} of 31 days ({len(plain_pairs)} pairs)")
    log.info(f"with it: {full} of 31 days, {len(pairs)} pairs: {', '.join('/'.join(p) for p in pairs)}")
    shared = all(set("012") <= set(a) & set(b) for a, b in pairs)
    hy_n, hy = month_cubes(MONTHS_HY)
    hy_flip_n, hy_flip = month_cubes(MONTHS_HY, ("սո",))
    en_n, en = month_cubes(MONTHS_EN)
    _, en_flip = month_cubes(MONTHS_EN, ("nu", "dp"))
    log.info(f"Armenian months: {hy_n} letters, {len(hy)} arrangements; with ս = ո: {hy_flip_n} faces, e.g. {hy_flip}")
    log.info(f"Armenian, 11 of 12 without the trick: {nearly(MONTHS_HY)}")
    video_plain, video_flip = failing(VIDEO_CUBES), failing(VIDEO_CUBES, ("սո",))
    log.info(f"the video's month cubes {VIDEO_CUBES}: as printed they miss {sorted(video_plain)}; with ս = ո: {sorted(video_flip)}")
    log.info(f"English months: {en_n} letters, {len(en)} arrangements; with n/u and d/p: e.g. {en_flip}")
    checks = {"28 days without the trick": plain == 28, "31 days with it": full == 31, "10 ways": len(pairs) == 10,
              "0, 1, 2 on both cubes in all 10": shared, "18 letters": hy_n == 18, "no plain month cubes": not hy,
              "month cubes with ս = ո": bool(hy_flip), "the video's cubes miss 4 as printed": video_plain == VIDEO_FAILS,
              "the video's cubes miss none with ս = ո": not video_flip}
    for name, ok in checks.items():
        (log.info if ok else log.error)(f"{'ok' if ok else 'CHANGED'}: {name}")
    log.info(f"{time.perf_counter() - t0:.1f} s")
    return 0 if all(checks.values()) else 1


if __name__ == "__main__":
    sys.exit(main())
