# Map projections (Greenland and Africa): fact sheet

Checked on 2026-12-06 by the scriptwriting agent, for the Manim version of the Short. The script is already voiced,
so every sentence of `beats.hy.json` was checked against a source that could be read directly, or recomputed from the
Natural Earth outlines the video draws. **Result: no voiced sentence is wrong; three are softer than they sound and
are listed under "Watch points".**

## Sources

- **NE-CALC**: areas and map sizes computed on 2026-12-06 from Natural Earth outlines (the `world-atlas` 110m and
  50m files in `render/node_modules`) with d3-geo: spherical area, Mercator sheet area, and outlines moved by a rigid
  rotation on the globe and projected again. `map_projection/geo_check.mjs` reproduces the first part.
- **UN-DYB**: United Nations Demographic Yearbook 2023, Table 1 (regions, land area) and Table 3 (countries, surface
  area). https://unstats.un.org/unsd/demographic-social/products/dyb/documents/dyb2023/table01.pdf and .../table03.pdf
- **USGS**: U.S. Geological Survey, "Map Projections" poster (General Interest Publication).
  https://pubs.usgs.gov/gip/70047422/report.pdf
- **GMAPS-DEV**: Google Maps Platform, "Map and Tile Coordinates".
  https://developers.google.com/maps/documentation/javascript/coordinates
- **GMAPS-HELP**: Google Maps Help, "Use Google Maps in 3D / Globe view" (computer).
  https://support.google.com/maps/answer/3031966
- **ENG18**: Engadget, "Google Maps now zooms out to a globe instead of a flat Earth", 3 Aug 2018 (quotes Google
  Maps' own post of 2 Aug 2018). https://www.engadget.com/2018/08/03/google-maps-globe-mode/
- **GAUSS**: C. F. Gauss, "Disquisitiones generales circa superficies curvas"; English edition "General
  Investigations of Curved Surfaces of 1827 and 1825" (Project Gutenberg #36856, https://www.gutenberg.org/ebooks/36856);
  MacTutor biography, https://mathshistory.st-andrews.ac.uk/Biographies/Gauss/

## Claims, beat by beat

| Beat | Claim (as voiced) | Source and what it says | Confidence |
|---|---|---|---|
| hook | On this map Greenland is almost the size of Africa | NE-CALC: on a Mercator sheet Greenland's area is 1.06 (50m data) to 1.08 (110m) times Africa's, i.e. about the same. Greenland is inflated 16.4 times on average, Africa 1.12 times. | high |
| hook | In reality Africa is 14 times larger | Africa: 29,648 thousand km² of land (UN-DYB Table 1) to about 30.37 million km² with islands and inland waters (Britannica's figure; its page could not be opened today, 403). Greenland: 2,166,086 km² (Statistics Greenland, "Greenland in Figures 2022", read only as a search excerpt; NE-CALC gives 2.155-2.190 million). Ratios: 13.7 to 14.0; NE-CALC 13.7-13.9. "14" is a fair rounding. | high for "about 14" |
| drag_greenland | Dragged toward the equator, Greenland shrinks and is smaller even than Algeria | Algeria 2,381,741 km² (UN-DYB Table 3), Greenland 2,166,086: Greenland is 9% smaller. NE-CALC: moved rigidly to Algeria's latitude (28°N), Greenland's sheet area falls to 8% of what it was and is 0.93-0.95 of Algeria's on the same sheet. | high |
| drag_armenia | Lifted to Greenland's place, Armenia would look about six times larger in area than now | NE-CALC: Armenia's outline moved rigidly from its centroid (40.2-40.3°N) to 72°N grows 6.1 times in sheet area, 2.46 times in width and 2.47 in height. Formula check: sec²72° / sec²40.2° = 10.47 / 1.71 = 6.11. **Depends on where "Greenland's place" is:** 72°N is the middle of Greenland's latitude span (59.8°-83.6°N); at its area centroid (73.1°N) the factor is 6.9. The storyboard pins 72°N. | medium-high (true for 72°N) |
| orange | A sphere's surface cannot be flattened without distortion | USGS: "Every flat map misrepresents the surface of the Earth in some way. No map can rival a globe in truly representing the surface of the entire Earth." | high |
| orange | Gauss even proved there is no other way | GAUSS: the paper was "Presented to the Royal Society, October 8, 1827" and printed in 1828; it contains the Theorema Egregium (Gaussian curvature is unchanged by bending without stretching). A sphere has positive curvature and a plane has none, so no flat map can keep all distances. The step from the theorem to maps is the standard textbook corollary, not a sentence of Gauss's paper. Euler had already proved the special case for the sphere (paper E490, written 1775, published 1778), so Gauss was not the first; the voice does not say he was. | high for the theorem and the year; medium for "Gauss proved it" as shorthand |
| mercator | A 16th-century mapmaker, Gerardus Mercator, made his map for sailors | USGS: "Presented by Mercator in 1569"; "Used for navigation". The 1569 sheet in `assets/` carries the title "... ad usum navigantium ..." (for the use of navigators). | high |
| mercator | It keeps angles: a straight line between two ports gives a constant compass direction | USGS: "Any straight line on the map is a rhumb line (line of constant direction)"; "Map ... is conformal in that angles and shapes within any small area ... are essentially true"; "A rhumb line is a line on the surface of the Earth cutting all meridians at the same angle." Also USGS: "a rhumb line is usually not the shortest distance between points" (not voiced; do not draw it as the shortest route). | high |
| mercator | For that he stretched everything in the north in width and in height by the same amount | Conformal means the same scale in every direction at a point (USGS: "The scale factor at each point is the same in any direction"); on Mercator both are 1/cos(latitude): x2 at 60°. | high |
| stretch | The stretch grows toward the pole and the pole itself is infinitely far on the map | USGS: "Distortion increases away from Equator and is extreme in polar regions." GMAPS-DEV: "a Mercator projection has a finite width longitudinally but an infinite height latitudinally." | high |
| stretch | So square web maps are cut at about 85 degrees | GMAPS-DEV: "We cut off base map imagery utilizing the Mercator projection at approximately +/- 85 degrees to make the resulting map shape square". Computed: 2·atan(e^π) - 90° = 85.0511°. | high |
| others | Some maps keep areas but distort shapes: Africa is pulled downward | Gall-Peters is the cylindrical equal-area projection with standard parallels at 45°: x = R·λ·cos 45°, y = R·sin φ / cos 45°. At the equator the vertical scale is 1.41 and the horizontal 0.71, so shapes there are twice as tall as they are wide compared with the globe (computed from the definition; no primary source page for Gall-Peters could be opened today). | medium-high |
| others | Every map gives something up; there is no perfect flat map | USGS: a map can show "one or more -- but never all -- of the following: True directions. True distances. True areas. True shapes." | high |
| google | On a computer, switch on globe view in Google Maps and zoom all the way out; the map becomes a globe | GMAPS-HELP (read today): "Make sure globe view is enabled. Hover over the 'Layers' icon. Click More. Click the checkbox next to 'Globe view.'" Google Maps' post of 2 Aug 2018 (ENG18): "Just zoom all the way out". | high |
| google | Google added that view so that Greenland no longer looks the size of Africa | ENG18 quotes Google Maps, 2 Aug 2018: "With 3D Globe Mode on Google Maps desktop, Greenland's projection is no longer the size of Africa." That is how Google announced it; it does not say this was the reason it was built. At launch it was "only available on desktop and not mobile" (the voice says «համակարգչում»). | medium (the "so that" is our reading) |
| takeaway | Mercator's question was how not to get lost at sea; he was not asking about sizes | Interpretation of the map's purpose (rows above). | high as a summary |

## Numbers on screen and where they come from

- `×14`, the 60 px and 840 px bars: Africa to Greenland, rounded (hook row).
- `Գրենլանդիա՝ 2,17 մլն կմ²`, `Ալժիր՝ 2,38 մլն կմ²`: 2,166,086 and 2,381,741 km².
- `մակերես ×6`: 6.1 at 72°N (drag_armenia row); width and height each 2.5 times.
- `×2` and `×2` at 60°N: 1/cos 60° = 2 in each direction; `մակերես ×4` at 60°: 2 x 2; `մակերես ×1` at the equator;
  the unlabelled or `×15` circle at 75°N: 1/cos² 75° = 14.9.
- `մոտ 85°`: 85.0511°. The climbing labels 80°, 85°, 88°, 89°, 89,9°, 89,99°: on a sheet where the equator is 960 px
  long they lie 372, 478, 619, 724, 1,076 and 1,428 px above the equator (y = ln tan(45° + φ/2) x 152.8 px).
- Greenland on the Mercator sheet: 8% of its sheet area is left when it reaches 28°N.
- `Google Maps, 2018`: the globe mode post of 2 August 2018.

## Watch points (voiced text that is softer than it sounds; none needs re-voicing)

1. **"Google added that view so that Greenland ..."** (google beat). Google's post states the effect, not the motive.
   If the beat is ever re-voiced, a tighter line: «Գուգլն այդ տեսքը հենց այս օրինակով ներկայացրեց՝ Գրենլանդիան
   այլևս Աֆրիկայի չափ չէ։» Until then the on-screen tag `Google Maps, 2018` carries the source.
2. **"About six times"** (drag_armenia) is right only if Armenia is put at 72°N; the animation must use 72°N, 40°W.
3. **"Gauss even proved"** (orange): true as shorthand; Euler proved the sphere case half a century earlier. The source
   line could read `Euler, 1777 · Gauss, 1827` if Hayk wants the priority shown (question MP3 in the plan).

## Retellings to avoid

- **"Mercator made Europe big on purpose" / "the map is colonial propaganda".** The stretch follows from keeping
  angles for navigation; the script says the map answers one question.
- **"Greenland looks bigger than Africa on every map."** Only on Mercator-like maps; on the sheet it is about equal
  (1.06 times), which is what the voice says.
- **"The straight line on the map is the shortest route."** It is the constant-bearing route; the shortest is a great
  circle (USGS).
- **"Web maps stop at 85° because nothing is there."** They stop there to make the map square (GMAPS-DEV).
- **"Gall-Peters is the true map."** It keeps areas and pays in shapes; the script says every map gives something up.
- **"Boston schools switched to Gall-Peters in 2017"**: still not confirmed here; left out as before.
- **Scaling a country's outline by the area factor** when it is dragged: wrong picture (width and height grow by the
  square root, and the shape changes); always re-project the moved coordinates.
- **"Google Maps on the phone turns into a globe too"**: at launch it was desktop only; not re-checked for 2026, so the
  voice's «համակարգչում» stays.

## Open points

- Britannica's Africa figure and Statistics Greenland's leaflet could not be opened directly today (403 and 404);
  the UN tables and the Natural Earth calculation were, and they give the same picture.
- The Armenian label of the Google Maps checkbox (the Short shows «Գլոբուսի տեսք», the voice's words) was not read in
  Google's Armenian interface.
