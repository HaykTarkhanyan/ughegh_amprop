## 1. Findings

No findings established from the on-screen audit.

## 2. Checked and fine

?1 ?????????????? is 0.000001 second and light travels approximately 300 m in that time (`scenes/gps_einstein.py:230?263`). The stated uncorrected satellite-clock contributions ?7 and +45 yield about +38 microseconds/day (`:444?523`; `PLAN.md` facts). The receiver graphic labels four satellites and the four unknowns, three position coordinates and clock offset (`:564?572`); it also explicitly distinguishes a clock error from an already-determined position error (`:665?677`). The drawing marks the clock inset ????????????.

## 3. Could not verify

The precise legibility and timing of the correction graph were not checked in a rendered video. Four satellites are the basic idealized solution, not a guarantee of a fix in all geometries or conditions. No folder-level `FACTS.md` or `CODEX_FACTCHECK.md` exists.
