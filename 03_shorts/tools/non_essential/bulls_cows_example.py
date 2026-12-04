"""The example game of the bulls_cows Short: every guess, its bulls and cows, and how many numbers still fit.

Rules as in the script: 4 different digits, 0 allowed anywhere (10 * 9 * 8 * 7 = 5040 secrets). The guesser opens
with 1234 and 5678 (the usual human opening); every later guess fits all answers so far and is picked by minimax
(the guess whose worst answer leaves the fewest candidates; ties: the smallest number). `--search` lists secrets
whose game ends on guess 5 with one candidate left after guess 4, guess 3 having both bulls and cows, and the two
openings finding 3 digits (so the fourth is 9 or 0), which is how 1023 was chosen on 2026-12-04.

Usage (from 03_shorts/):
    python tools/non_essential/bulls_cows_example.py            # the game for 1023 (under 1 s)
    python tools/non_essential/bulls_cows_example.py 4196       # another secret
    python tools/non_essential/bulls_cows_example.py --search   # all candidate games (~30 s)
"""
import argparse
import sys
import time
from collections import Counter
from itertools import permutations
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from runlog import setup as setup_logging  # noqa: E402

CODES = ["".join(p) for p in permutations("0123456789", 4)]
OPENING = ("1234", "5678")
PICKS = {}   # answer history -> next guess (the pick depends only on the history)


def score(secret: str, guess: str) -> tuple[int, int]:
    bulls = sum(s == g for s, g in zip(secret, guess))
    return bulls, len(set(secret) & set(guess)) - bulls


def pick(cands: list[str]) -> str:
    return min(cands, key=lambda g: (max(Counter(score(s, g) for s in cands).values()), g))


def play(secret: str) -> list[tuple[str, tuple[int, int], int]]:
    if secret not in CODES:
        raise ValueError(f"{secret!r} is not 4 different digits")
    cands, rows = CODES, []
    for g in OPENING:
        sc = score(secret, g)
        cands = [c for c in cands if score(c, g) == sc]
        rows.append((g, sc, len(cands)))
    while rows[-1][1] != (4, 0):
        key = tuple(sc for _, sc, _ in rows)
        if key not in PICKS:
            PICKS[key] = pick(cands)
        g = PICKS[key]
        sc = score(secret, g)
        cands = [c for c in cands if score(c, g) == sc]
        rows.append((g, sc, len(cands)))
    return rows


def fmt(rows) -> str:
    return " | ".join(f"{g} {b}B{c}C ({n} left)" for g, (b, c), n in rows)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("secret", nargs="?", default="1023")
    ap.add_argument("--search", action="store_true")
    args = ap.parse_args()
    log = setup_logging("bulls_cows_example")
    t0 = time.time()
    log.info(f"{len(CODES)} possible secrets")
    if args.search:
        hits = 0
        for secret in CODES:
            if secret[0] == "0" or sum(score(secret, OPENING[0])) + sum(score(secret, OPENING[1])) != 3:
                continue
            rows = play(secret)
            if len(rows) == 5 and rows[3][2] == 1 and min(rows[2][1]) > 0:
                hits += 1
                log.info(f"{secret}: {fmt(rows)}")
        log.info(f"{hits} candidate games")
    else:
        log.info(f"{args.secret}: {fmt(play(args.secret))}")
    log.info(f"done in {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
