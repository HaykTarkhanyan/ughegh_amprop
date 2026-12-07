## 1. Findings

1. **Major ? Solstice values are labelled as if they apply to the entire months.** `scenes/seasons_tilt.py:689`, `:703`, `:792`: ??????? ? 73??, ?????????? ? 26??, and ?15 ? 02 ? ? 9 ? 18 ?? omit the days, year and solar-noon/flat-horizon assumptions. The solar elevation, shadow and daylight length change through each month, and noon here is solar noon, not necessarily 12:00. **Evidence:** `FACTS.md:41?45` calculates the values for 21 June and 21 December 2026 at solar noon, with a flat horizon; `PLAN.md:63?65` gives the same scope. **Suggested fix:** change the angle labels to ?21 ??????? ? ??????? ????? ? 73?? and ?21 ?????????? ? ??????? ????? ? 26??; change the daylight source to ??????, 2026 ?. ??????? 21 ? ?????????? 21 ? ???? ????????.

2. **Major ? The 2.2-fold light comparison omits the idealized conditions.** `scenes/seasons_tilt.py:873?880`, `:895`: the chart ??????????? ? ?????, ?????? and ??2,2? uses only the sine of the two solar elevations while appearing to measure actual surface light. Distance, atmospheric transmission, clouds and terrain are omitted. **Evidence:** `PLAN.md:63?68` explicitly calls it noon geometry without atmosphere, and `FACTS.md:42?43` states the same limitation. **Suggested fix:** add ??????? ????? ???????????? ?????, ????? ?????????? by the beam and right-hand comparison; retain ??2,2? as the rounded geometrical ratio.

3. **Minor ? The sun-path curves are schematic but unlabelled.** `scenes/seasons_tilt.py:796?805`: two arbitrary sine-shaped curves of different widths are drawn as seasonal paths over a landscape. Their horizontal coordinate is an illustration, not a measured sky path or a labelled time axis. **Evidence:** `PLAN.md:143` calls these paths schematic; the code constructs them from hand-chosen endpoints. **Suggested fix:** add ????? ????? ?????? while both curves are visible.

## 2. Checked and fine

[USNO?s 2027 table](https://aa.usno.navy.mil/calculated/seasons?dst=false&submit=Get+Data&tz=0.00&tz_label=false&tz_sign=-1&year=2027) gives perihelion 3 January and aphelion 5 July, matching the date chips and year source. `FACTS.md:34?36` supports 147/152 million km and roughly 3%; `:38?46` supports 23.44?, the solstice noon geometry, 30 cm/2 m shadows and ~7% inverse-square difference. The exaggerated opening orbit is tagged ??????? (`:319`).

## 3. Could not verify

The actual visual appearance, source-line readability and physical horizon for a specific Yerevan location were not tested. No folder-level `CODEX_FACTCHECK.md` exists.
