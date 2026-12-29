# Facts: The closest planet is not Venus (closest_planet)

Collected on 29 December 2026.

| # | Claim in the film | Source | How sure |
|---|---|---|---|
| 1 | Venus comes closest of all planets, about 40 million km | 0.28 AU with circular orbits is 41 million km, the real closest approaches are 38 to 43 | high |
| 2 | Half a synodic period later (292 days, about 10 months) it is on the far side, about 260 million km | 1.72 AU = 258 million km | high |
| 3 | Mean distance from the Earth: Mercury 155, Venus 170, Mars 253 million km | own simulation of 200 years, circular orbits (1.04, 1.14, 1.69 AU); Physics Today 2019 gives 1.04 and 1.14 | high |
| 4 | Nearest planet: Mercury 46% of the time, Venus 37%, Mars 17% | own simulation, circular orbits | high for the model; real orbits move it by a point or so |
| 5 | Mercury is on average the nearest to all seven other planets | Stockman, Monroe, Cordner, Physics Today, 12 March 2019 | high |

## Fact check by Codex (gpt-6.1-sol, high), 29 December 2026

It saw only the script and checked it from outside sources.

- F15 taken: "on average" is in the closing line, and Mercury does not sit down beside the Earth, it keeps circling the Sun.
- F16: the calculation is now in this folder (`orbits.py`, `orbits.json`). Codex ran its own and got the same: 155.2, 169.8, 253.4 million km; 46.3, 36.6, 17.1%.
