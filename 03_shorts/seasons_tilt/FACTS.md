# Seasons come from the tilt: fact sheet

Checked on 2026-12-06 by the scriptwriting agent. NASA and USNO pages were read directly; the Yerevan numbers were
calculated here and checked a second way with an ephemeris package. The script may use only rows rated high or medium.
An earlier Codex sheet covers the same topic (`_knowledge/short_videos/facts_codex_3_physics_earth_2026-11-28.md`,
section W3); its numbers agree with this one (it used 40.00° N, this one uses Yerevan's 40.18° N).

## Verdict on the premise

**True.** Earth is nearest the Sun in early January, in the northern winter, and the two hemispheres have opposite
seasons at the same distance, so distance cannot be the cause. The cause is the 23.44° tilt of the axis, which keeps
its direction while Earth goes around the Sun. Distance is not exactly irrelevant (about 7% more sunlight reaches
Earth in January than in July), and the script says so in its doubt beat.

## Sources

- **NSSDC**: NASA, Earth Fact Sheet. https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html
- **USNO**: U.S. Naval Observatory, "Earth's Seasons and Apsides", tables for 2026 and 2027.
  https://aa.usno.navy.mil/calculated/seasons?year=2027&tz=0&tz_sign=-1&tz_label=false&dst=false&submit=Get+Data
- **SP**: NASA Space Place, "What Causes the Seasons?". https://spaceplace.nasa.gov/seasons/en/
- **NOAA-ED**: NOAA Education, "Changing seasons".
  https://www.noaa.gov/education/resource-collections/climate/changing-seasons
- **CALC**: calculations done here on 2026-12-06 (formulas below).
- **ASTRAL**: the same Yerevan values from the `astral` package 3.2 (NOAA's solar position algorithm), latitude
  40.18° N, longitude 44.51° E, time zone UTC+4, dates 21 June 2026 and 21 December 2026.

## Claims

| # | Claim (as the script uses it) | Source and what it says | Confidence |
|---|---|---|---|
| 1 | Earth is nearest the Sun at the start of January | USNO: "Perihelion 2026 January 3 17:15", "Perihelion 2027 January 3 02:33" (Universal Time; 21:15 and 06:33 in Yerevan, still 3 January). SP: "in the Northern Hemisphere, we are having winter when Earth is closest to the Sun". The date moves between about 2 and 5 January from year to year; the voice says «հունվարի սկզբին». | high |
| 2 | Farthest in early July | USNO: "Aphelion 2026 July 6 17:30", "Aphelion 2027 July 5 05:06" (UT). On screen `5 հուլիսի` with the 2027 source line. | high |
| 3 | The idea "summer = nearer the Sun" is common and wrong | SP: "Many people believe that Earth is closer to the Sun in the summer and that is why it is hotter", which it calls incorrect. | high |
| 4 | The orbit is almost a circle | NSSDC: "Orbit eccentricity 0.0167". Drawn to scale, the Sun sits 1.7% of the radius off-centre. | high |
| 5 | 147 million km in January, 152 million in July | NSSDC: "Perihelion (10^6 km) 147.095", "Aphelion (10^6 km) 152.100". | high |
| 6 | The difference is only about 3% | CALC: (152.100 - 147.095) / 149.598 = 3.3%. | high |
| 7 | If distance were the cause, the whole planet would have summer at once; when Yerevan has winter, Australia has summer | Logic plus SP: "As the poles are on opposite ends of Earth, they experience opposite timing for the seasons"; "when the South Pole tilts toward the Sun, it's winter in the Northern Hemisphere". | high |
| 8 | The axis is tilted by about 23 and a half degrees | NSSDC: "Obliquity to orbit (deg) 23.44". NOAA-ED: "The Earth is tilted 23.5 degrees on its axis". | high |
| 9 | The axis points the same way all year | SP: "As Earth orbits the Sun, its tilted axis always points in the same direction." (True on the scale of a year; it drifts over thousands of years, which the Short does not discuss.) | high |
| 10 | In June the northern hemisphere leans toward the Sun, in December the southern | SP: "It is summer in June in the Northern Hemisphere because the Sun's rays hit that part of Earth more directly"; NOAA-ED: in June "the Northern Hemisphere is angled towards the sun", in December "angled away". | high |
| 11 | Noon Sun over Yerevan: 73° in June, 26° in December | CALC: 90 - 40.18 + 23.44 = 73.26°; 90 - 40.18 - 23.44 = 26.38°. ASTRAL: 73.26° on 21 June 2026 (solar noon 13:03), 26.38° on 21 December 2026 (solar noon 13:00); 26.42° with atmospheric refraction. | high |
| 12 | The same bundle of rays is spread over more than twice the ground | CALC: footprint of a beam is its width divided by the sine of the Sun's height: 1/sin 73.26° = 1.044, 1/sin 26.38° = 2.251; ratio 2.16. Geometry at noon only, no atmosphere (the air path is also longer in winter, which weakens the light further). | high (as a noon calculation) |
| 13 | So each square metre gets less than half the light and heat | CALC: sin 26.38° / sin 73.26° = 0.464. Same limits as claim 12. | high (as a noon calculation) |
| 14 | A one-metre stick: shadow 30 cm at noon in June, 2 m in December | CALC: 1/tan 73.26° = 0.301 m; 1/tan 26.38° = 2.016 m (2.013 m with refraction). On the solstice days, at solar noon (about 13:00 Yerevan time), on level ground. | high |
| 15 | Daylight in Yerevan: 15 hours in June, a little over 9 in December | ASTRAL: sunrise 05:32, sunset 20:34 on 21 June 2026 (15 h 02 min); 08:20 and 17:38 on 21 December 2026 (9 h 18 min). CALC with NOAA's convention (Sun's centre 0.833° below the horizon): 15 h 02 min and 9 h 18 min. A flat horizon is assumed; Yerevan's hills shorten the real day a little. | high |
| 16 | In January about 7% more sunlight reaches Earth than in July | CALC from NSSDC: (152.100 / 147.095)^2 = 1.069 (light weakens with the square of the distance). | high |
| 17 | Because of the tilt, Yerevan's noon light changes by more than a factor of two | Claim 12-13: 2.16. | high (as a noon calculation) |
| 18 | "Winter Sun is not far, it is low" | Summary of claims 1 and 11. | high |

## Numbers on screen and where they come from

`3 հունվարի`, `5 հուլիսի` (2027, USNO); `147 մլն կմ`, `152 մլն կմ`, `մոտ 3%`, `23,5°`, `+7%` (NSSDC, CALC); `73°`,
`26°`, `1,04 մ`, `2,25 մ`, `×2,2`, `30 սմ`, `2 մ`, `15 ժ`, `9 ժ 18 ր`, 05:32-20:34 and 08:20-17:38 (CALC, ASTRAL).
The comparison columns of the doubt beat: 300 and 321 px (ratio 1.069), 300 and 647 px (ratio 2.155).

## Checked, not in the script

- Whole-day energy at the top of the atmosphere at Yerevan's latitude (standard daily-insolation formula, solar
  constant 1361 W/m² from NSSDC, actual distances): about 483 W/m² averaged over 24 h at the June solstice, about
  155 at the December solstice, a ratio of 3.1. Left out to keep one number per effect; it could replace «ավելի քան
  երկու անգամ» in a longer video. High as a calculation.
- On perihelion day itself (3 January 2027) the noon Sun over Yerevan stands at 27.0° and the day lasts 9 h 23 min
  (ASTRAL).
- "A Private Universe" (1987 film: Harvard graduates explaining the seasons by distance): real, but its numbers are
  not a survey (see the Codex sheet). Left out.

## Retellings to avoid

- **"Summer is when Earth is closer to the Sun."** The opposite for the northern hemisphere.
- **"The tilted hemisphere is warmer because it is closer to the Sun."** The tilt changes the angle and the length of
  the day; the difference in distance between the hemispheres is a few thousand km out of 150 million.
- **A strongly oval orbit in the drawing.** Draw it to true proportion (nearly a circle) or tag it «սխեմա».
- **"Distance has no effect at all."** About 7% (claim 16); the script says «փոխում է, բայց քիչ».
- **"Perihelion is on 3 January" as a fixed date.** It moves by a day or two: USNO gives 3 January for 2026 and
  2027 and "5 January 2028 at 12:28 UT" for 2028. The voice says «հունվարի սկզբին».
- **"Less than half the heat" as a statement about temperature or about the whole day.** It is the light on a
  horizontal square metre at noon.
- **Sunrise and sunset times without a year, place and horizon.** The source line gives the place.
- **"The axis points at the North Star" as an exact statement.** Close enough for a drawing, not said in the voice.

## Local anchor

Yerevan, 40.18° N, 44.51° E (the city's standard coordinates; the Codex sheet cites UNGEGN's 40.179° N): the noon Sun,
the shadow of a one-metre stick and the length of the day are all computed for it, and the hook's cold January is
Yerevan's.

## Open points

- Refraction and the real horizon (hills, buildings) change the shadow and the day length by a few millimetres and
  minutes; the Short shows rounded values.
- If the video is published in another year, replace the `3 հունվարի 2027` source line with that year's USNO date.
