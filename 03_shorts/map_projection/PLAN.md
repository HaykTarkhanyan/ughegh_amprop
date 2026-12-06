# Short: Map projections (why Greenland looks as big as Africa) - script and plan

Draft for Hayk's review, 2026-11-25. Script first (Q17), rendered in Remotion (DECISIONS.md #21). Since 2026-12-06 this is the Manim test Short (DECISIONS.md #42): Manim draws the picture, Remotion adds the captions, the end card and the sounds; the old Remotion draft stays for the comparison. Script source:
`beats.hy.json`. Follows the Fable batch notes (F131-F134). A strong animation candidate: almost every beat is a
moving map.

## The idea in one paragraph

On this map Greenland is nearly Africa's size; Africa is really 14 times larger. Drag Greenland to the equator and
it shrinks below Algeria; lift Armenia to Greenland's latitude and its area grows about six times. A sphere cannot be
flattened without distortion (try an orange peel; Gauss proved there is no way around it). So why draw the world
like this? Gerardus Mercator, a 16th-century mapmaker, made his map for sailors: it keeps angles, so a straight
line is a constant compass course, which forces equal stretching north-south and east-west. The stretch grows
towards the poles and the pole itself is infinitely far, so square web maps (Web Mercator) are cut near 85 degrees. Equal-area maps fix
sizes and wreck shapes; every map sacrifices something. Try it: zoom all the way out in Google Maps on a computer
and the map becomes a globe. The takeaway: a map does not lie, it answers one question, and Mercator's was how not
to get lost at sea.

## The script (Armenian)

<!-- script:start -->

9 beats, 1,457 characters (1,472 with numbers spelled out): ~101 s of speech, ~1:52 with pauses and the end tail, 8.5 s of them marked silent pauses (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Այս քարտեզում Գրենլանդիան գրեթե Աֆրիկայի չափ է։ Իրականում Աֆրիկան 14 անգամ մեծ է։ *[pause 1 s]*

**2. drag_greenland.** Եթե Գրենլանդիան քաշենք դեպի հասարակած, այն կծկվում է ու դառնում Ալժիրից էլ փոքր։ *[pause 2 s]*

**3. drag_armenia.** Իսկ եթե Հայաստանը բարձրացնենք Գրենլանդիայի տեղը, քարտեզին այն կերևա մակերեսով մոտ վեց անգամ ավելի մեծ, քան հիմա։ *[pause 2 s]*

**4. orange.** Գնդի մակերևույթն անհնար է հարթեցնել առանց աղավաղման։ Փորձիր նարնջի կեղևը հարթ դնել սեղանին՝ կա՛մ կպատռվի, կա՛մ կձգվի։ Մաթեմատիկոս Գաուսը նույնիսկ ապացուցեց, որ ուրիշ ճանապարհ չկա։ *[pause 1 s]*

**5. mercator.** Բայց ինչո՞ւ է մեկն աշխարհն այսպես ձգել։ Տասնվեցերորդ դարի քարտեզագիր Գերարդ Մերկատորն իր քարտեզը ծովագնացների համար էր անում։ Այն պահում է անկյունները՝ եթե երկու նավահանգիստ քարտեզի վրա ուղիղ գծով միացնես, կստանաս կողմնացույցի հաստատուն ուղղություն։ Դրա համար նա հյուսիսում ամեն ինչ ձգեց և՛ լայնությամբ, և՛ բարձրությամբ նույն չափով։

**6. stretch.** Ձգումն աճում է բևեռին մոտենալով, իսկ բևեռն ինքը քարտեզի վրա անվերջ հեռու է։ Դրա համար համացանցի քառակուսի քարտեզները կտրում են մոտ 85 աստիճանում։

**7. others.** Կան քարտեզներ, որ պահում են մակերեսները, բայց դրանք աղավաղում են ձևերը՝ Աֆրիկան ձգվում է ներքև, ինչպես հալած պանիր։ Ամեն քարտեզ ինչ-որ բան զոհում է։ Կատարյալ հարթ քարտեզ չկա։ *[pause 1.5 s]*

**8. google.** Ստուգիր ինքդ՝ համակարգչում Գուգլ քարտեզներում միացրու գլոբուսի տեսքը և հեռացիր մինչև վերջ։ Քարտեզը կդառնա գլոբուս, և Գրենլանդիան կստանա իր իսկական չափը։ Գուգլն այդ տեսքն ավելացրեց, որ Գրենլանդիան այլևս Աֆրիկայի չափ չերևա։

**9. takeaway.** Քարտեզը սուտ չի ասում, այլ պատասխանում է մի կոնկրետ հարցի։ Մերկատորի հարցն էր՝ ինչպես չմոլորվել ծովում։ Չափերի մասին նա չէր հարցնում։ *[pause 1 s]*

<!-- script:end -->

Armenian lint: 0 errors, 0 hints.

## Facts (checked)

- **Areas:** Greenland about 2.17 million km², Africa about 30.4 million km² (14.0 times); Algeria 2.38 million km²,
  so Greenland is smaller than Algeria (NPR 2026, Mental Floss, data.europa.eu guide).
- **Mercator's stretch:** linear scale sec φ, area scale sec² φ (standard). Computed here: x1.71 at Armenia's 40.2°N,
  x4.0 at 60°, x10.5 at 72°N (mid-Greenland), so Armenia moved to 72°N would look 10.47 / 1.71 = 6.1 times bigger
  than on today's Mercator map ("about six"). Web Mercator is cut at about 85.05°.
- **Why Mercator:** a conformal projection (glossary: «կոնֆորմ արտապատկերում»), made in 1569 for navigation; rhumb
  lines (constant compass bearing) are straight. Standard; the year is on the source line, not in the voice.
- **Gauss:** Theorema Egregium (1827): a sphere's curvature cannot be kept on a plane, so no flat map is free of
  distortion.
- **Google Maps:** desktop switched to a 3D globe when zoomed out, announced 2 August 2018; Google's own example was
  Greenland no longer looking as large as Africa; mobile kept the flat map (Engadget, TechCrunch, TechRadar). The
  script says «համակարգչում».
- **Left out:** the Boston schools switching to Gall-Peters (2017) was not confirmed in the search.

## Visuals

- **Real maps (Commons):** `File:Mercator 1569 world map composite.jpg` (public domain, Mercator's own),
  `File:Tissot indicatrix world map Mercator proj.svg` (CC BY-SA 4.0, Eric Gaba), `File:Gall–Peters projection
  SW.jpg` (CC BY-SA 3.0, Strebe).
- **Drawn and animated (the showcase):** Greenland's true outline sliding south and shrinking next to Algeria;
  Armenia sliding north, re-projected from its coordinates (area x6.1, each dimension x2.47; never scale the outline
  by the area factor), from Natural Earth outlines, public domain; the orange
  peel; a ship on a straight course with a fixed compass; Tissot circles swelling; a Mercator-to-Gall-Peters morph;
  a map curling into a globe. Needs d3-geo in Remotion (the projections are one line each).

## Animation plan

For the Manim version (2026-12-06). The `visual` field of every beat in `beats.hy.json` is now a storyboard tied to
the spoken words (times from the current `build/timeline.json`, 109.9 s); this section adds the layout and the
method. The voiced text is unchanged. The older "Visuals" section above describes the Remotion draft.

**Frame and zones (1080 x 1920, Remotion px).** Drawing area y 170-1180 only; the caption band below stays empty.
Title zone y 185-320. Source line at y 352 (28 px, grey; at y 340 when the map is in its window position). **The
sheet**: a mint sea card at x 60-1020, y 330-1011, holding a Mercator world from 60°S to 85,05°N with the central
meridian at 0°: x = 540 + 152,79 x longitude (in radians), y = 810 - 152,79 x ln tan(45° + latitude/2), so the
equator is at y 810. On it Greenland spans about x 345-508, y 370-609 and Africa x 493-677, y 703-910: nearly the same
size, which is the hook. **The window**: for the square web map and for every zoomed shot the picture lives in a 960
px square at x 60-1020, y 200-1160.

**Camera moves happen inside the window.** A push-in scales and moves the map group; cream rectangles drawn above it
(a mask around the window) keep everything outside x 60-1020, y 200-1160 covered, so nothing ever reaches the caption
band. Titles, chips and labels are drawn above the mask. "Frame scale 0.36" in a storyboard means the map is shown
2,8 times larger inside the window.

**Colours (one meaning each).** Pink = Greenland (the shape the map inflates). Teal = Africa (the true-size
reference). Yellow = the country being looked at (Algeria in beat 2, Armenia in beat 3) and the orange. Mint = sea.
White = other land. Dashed outline = a ghost: where a shape was, or how big it looked. Ink = grids, the ship's course
is pink (it is Mercator's answer, like Greenland is his price).

**Method: nothing is scaled by hand.** One helper in the scene file projects (longitude, latitude) arrays to sheet
coordinates for a named projection; every picture is that helper applied to Natural Earth points.

- *Moving a country* (beats 2, 3, 9): rotate its coordinates rigidly on the sphere so that its centroid follows a
  great-circle path (centroid to (0°, 0°) with one rotation, then to the target with the inverse of another: the same
  recipe `geo_check.mjs` uses with d3's `geoRotation`; in numpy it is two 3 x 3 matrices), then project to Mercator.
  A `ValueTracker` for the path position and one `always_redraw` polygon per moving shape (a few hundred points).
  Checked numbers: Greenland keeps its true area (1,0000) and its sheet area falls to 0,08; Armenia at 72°N grows
  6,1 times in sheet area, 2,46 times in width.
- *Morphs between projections* (beats 4-9): the same list of points is projected with two formulas and the positions
  are blended by a tracker, so shapes glide instead of fading. Mercator, the equirectangular rectangle, the 12 gores
  (x = gore centre + (longitude - gore centre) x cos latitude), Gall-Peters (x = longitude x cos 45°, y = sin latitude
  / cos 45°) and Robinson (its published table of 19 rows, interpolated) are a line or two each.
- *Map to globe* (beats 4, 8, 9): blend from Mercator to the orthographic view of the same points and hide points on
  the far side as the clip angle closes from 180° to 90° (the "interpolated projection" known from d3 examples). The
  cheap fallback if this looks rough: keep the blend for the near hemisphere only and let the far land slide off
  behind the limb.
- *Equal circles* (beats 5, 6, 7): circles of 5° radius computed on the sphere (36 points each) and projected like
  everything else, so they come out as circles on Mercator and ellipses on Gall-Peters without being drawn as such.
- *Coastlines in the gores*: stroke-only coastlines cut where a segment crosses a gore edge; no land fill is needed
  in that state (the orange has dimples instead).

Beat by beat (start and end from the timeline, in seconds):

1. **hook, 0.0-5.9, pause to 7.0. Frame 0 = thumbnail.** The sheet; Greenland pink, Africa teal, both with a 5 px ink
   outline, the rest of the land white with 2 px outlines. Title «Գրենլանդիան» (pink, 84 px, y 185-255) and «Աֆրիկայի
   չա՞փ է» (ink, 84 px, y 255-320; Noto, the brand font has no «՞»). 0.8 s: Greenland pulses. 2.0 s: a copy of
   Greenland's sheet shape slides down the Atlantic onto Africa (1 s), sits (0.5 s), slides back. 3.4 s: a pink line
   strikes through the title's second line. 4.4-5.4 s: ticker ×1 -> ×14 on Africa (120 px digits, white with ink
   outline), ding. Pause: two bars at y 1040-1160 from x 120: pink 60 px «Գրենլանդիա», teal 840 px «Աֆրիկա».
2. **drag_greenland, 7.0-12.6, pause to 14.7. Showcase, part 1.** 7.2 s: Greenland lifts (3% larger, soft shadow), a
   dashed pink ghost stays; a hand cursor (44 px) grabs it. 8.0-11.2 s: the great-circle drag from (42°W, 73°N) to
   (3°E, 28°N) past Iceland, Ireland and Spain, re-projected every frame; eased, slowest at the end. 10.4-11.2 s: the
   map grows to 2,8 times inside the window, centred on (545, 730), whoosh. 11.4 s: Algeria fills yellow; Greenland
   lies on it at 60% opacity. 12.2 s: chips «Գրենլանդիա՝ 2,17 մլն կմ²» (pink edge) and «Ալժիր՝ 2,38 մլն կմ²» (yellow
   edge) at y 230-320, **chime**. Pause: the hand leaves, Greenland rocks once.
3. **drag_armenia, 14.7-22.2, pause to 24.4. Showcase, part 2.** 14.8 s: back to the whole sheet (0.4 s), a yellow
   locator ring drops on Armenia. 15.2 s: the map grows to 10 times, centred on Armenia, whoosh: Armenia yellow, about
   85 px wide, label «Հայաստան» (44 px). Use the 50m outlines here (the 110m Armenia has about ten points).
   15.9-18.0 s: Armenia flies on the great circle from (45°E, 40,2°N) to (40°W, 72°N); the map streams under it so
   that Armenia stays near the window's centre; a dashed ghost stays at home and scrolls out. 18.3 s: a copy of the
   ghost (today's sheet size) slides into the lower left of the grown outline. 20.1-21.0 s: ticker «մակերես ×1» ->
   «մակերես ×6» (72 px) at y 230-310, ding. Pause: the outline breathes.
4. **orange, 24.4-37.4, pause to 38.5.** 24.4 s: back to the whole sheet and straight on into the globe (radius 300
   at (540, 640)), whoosh; it turns 20° during the beat. 26.0-27.5 s: two ink boards squash it by 12% and it springs
   back. 28.6 s: sea to orange-yellow, coastlines fade into a dot pattern (dimples every 15°), a teal leaf on top.
   29.9 s: table edge at y 1010 (a grey plank with ink outline); the peel unrolls into 12 gores, each 80 px wide at
   the equator and 480 px tall, side by side across x 60-1020, y 430-910. 31.1 s: the gaps open, a white zigzag in
   each. 32.2 s: the gores widen into one rectangle (x 60-1020, y 430-910); dimples near the top and bottom stretch
   into dashes up to six times their width. 34.1 s: source line; the peel flips torn / stretched once with the labels
   «պատռվում է» and «ձգվում է» (44 px) under it. 36.9 s: stamp «ուրիշ ճանապարհ չկա» (pink outline, tilted 4°) on
   the table at y 1040-1140, thud.
5. **mercator, 38.5-59.2.** 38.5 s: the rectangle turns into a world map (colour to mint, dimples gather into
   coastlines). 41.1-46.4 s: the 1569 map photo (`assets/mercator_1569.jpg`) as a paper sheet, 900 px wide, tilted
   3°, with a slow drift (4% zoom); source line «Mercator, 1569»; 44.5 s: the ship (60 px: ink hull, pink sail) and a
   compass (70 px) pop on its Atlantic. 46.5 s: the photo slides off left; our Mercator map shown 2 times larger on
   the North Atlantic with a 15° grid. 48.2 s: two port dots with small anchors (Europe's and America's coast, no
   names). 50.3 s: the straight pink course, 6 px. 51.5-53.5 s: the ship sails it (MoveAlongPath), the compass above
   with a fixed needle; an angle arc (pink, the same angle each time) flashes at each of three meridians; label «նույն
   անկյունը». 54.1 s: back to the whole map, which relaxes into the 12 gores with three equal circles (5° radius) on
   the gore centred on 15°W, at 0°, 45° and 60°N. 56.4 s: gores widen to the rectangle, the 60° circle becomes an ellipse
   twice as wide, double arrow «×2». 57.4 s: rows stretch upward to Mercator, the ellipse becomes a circle twice as
   tall, second arrow «×2». 58.3 s: both arrows pulse.
6. **stretch, 59.3-69.2.** 59.7-61.2 s: circles at 0°, 30°, 60°, 75°N on the 15°W meridian, bottom to top, pluck1-4;
   labels «մակերես ×1» and «մակերես ×4» (40 px) to their right. 61.8-64.4 s: the map slides down inside the window
   (the view climbs north), whoosh: parallels 80°, 85°, 88°, 89°, 89,9° arrive from the top with their labels at the
   left edge; the counter reads «89,99°» with an up arrow. 65.3 s: back to the whole world drawn from 85°S to 85°N,
   the sheet now filling the window (equator at y 680); a dashed ink square settles on the window's edge. 67.0 s: a
   blade crosses the top edge and the strip above 85° (shown for a moment as a continuation above the window) drops
   away; «մոտ 85°» (48 px) and the tag «Web Mercator» (28 px) at the top right corner of the square.
7. **others, 69.3-82.8, pause to 84.4.** 70.4-72.4 s: morph to Gall-Peters (960 x 611 px, centred on y 680); Greenland
   shrinks to its true share, the circles become equal-area ellipses, «×14» lands on Africa. 73.2 s: the map grows to
   1,7 times on Africa; a dashed ghost of Africa's true shape (orthographic view over 17°E, 3°N, scaled to the same
   area) over it. 75.4 s: the southern tip sags 12 px and three drops slide off (a cartoon touch for the simile; it springs back);
   77.1 s: cheese icon (90 px). 78.6 s:
   back out and morph to Robinson (960 x 487 px); source line at y 340. 80.9 s: three cards at y 1040-1170:
   «Մերկատոր»: «անկյուններ» check, «մակերեսներ» cross; «Գալ-Պետերս»: «մակերեսներ» check, «ձևեր» cross; «Ռոբինսոն»:
   «փոխզիջում». Pause: Robinson -> Mercator -> Gall-Peters -> Robinson, 0.5 s each, the matching card lifting.
8. **google, 84.4-99.8.** 84.5 s: cards drop; a browser window draws around the map (x 60-1020, y 250-1010: a 60 px
   top bar with three dots and an address pill; our own drawing, no logo), the map inside back to Mercator; a person
   (`Person`, casual, 260 px, feet at y 1170) leans in at the bottom right, pose point. 86.6 s: search pill and a
   round layers button (bottom left of the window). 87.7-89.2 s: an arrow cursor to the button, a menu card with the
   row «Գլոբուսի տեսք» and a checkbox, click, check mark. 89.3-90.7 s: three presses of a minus button, the map
   shrinks in three steps to 70%. 91.3-92.4 s: the map curls into a globe (radius 300, centre (540, 640), view centred
   on 35°N, 15°W), whoosh. 92.5-94.4 s: a dashed pink ghost of Greenland's sheet size shrinks onto the real Greenland,
   ding; Africa pulses. 94.7 s: tag «Google Maps, 2018» (28 px) under the window; the person nods (pose stand, face
   smile). The globe turns 15° more by the end.
9. **takeaway, 99.9-108.8, pause 1 s.** 99.9-101.3 s: the window flies off, the globe uncurls into the frame 0
   sheet. 101.6 s: screen line «Քարտեզը պատասխանում է մի կոնկրետ հարցի» (two lines, 64 px) in the title zone.
   104.1-106.9 s: ports, course and ship as in beat 5 on the whole sheet (the ship 40 px). 107.3-108.6 s: the small
   Greenland of beat 2 shows again on Algeria as a dashed pink ghost, joined to the big one by a thin dashed line;
   both pulse once. Loop: after `T.end_card + 0.2` the course fades and the hook
   title returns.

## Sound plan

14 cues, reveals only (the times are the current timeline's):

| # | Beat | Time | On | Sound |
|---|---|---|---|---|
| 1 | hook | 5.4 | ×14 lands | ding |
| 2 | drag_greenland | 10.8 | the map grows on North Africa | whoosh |
| 3 | drag_greenland | 12.2 | smaller than Algeria, into the 2 s pause | chime |
| 4 | drag_armenia | 15.4 | the map grows on Armenia | whoosh |
| 5 | drag_armenia | 21.0 | «մակերես ×6» lands | ding |
| 6 | orange | 25.0 | the map curls into a globe | whoosh |
| 7 | orange | 36.9 | the stamp on the table | thud |
| 8-11 | stretch | 59.7-61.2 | the four circles, bottom to top | pluck1, pluck2, pluck3, pluck4 |
| 12 | stretch | 62.5 | the climb toward the pole that never comes | whoosh |
| 13 | google | 91.8 | the map curls into a globe | whoosh |
| 14 | google | 94.4 | Greenland's true size | ding |

Deliberately silent: the tear and the cut at 85° (the picture is enough), the ship's three angle marks, the morphs
between projections, the return to the flat map at the end.

## Assets

- **Outlines:** Natural Earth (public domain). The repository already has them as `world-atlas` TopoJSON in
  `render/node_modules/world-atlas/` (`countries-110m.json`, `countries-50m.json`), which `geo_check.mjs` reads. A
  small export step (node, the same libraries) writes plain longitude/latitude rings to `map_projection/assets/ne/`:
  `land_110m.json` (all countries, for the world and the morphs), `greenland_50m.json`, `africa_110m.json` (the 56
  countries merged or drawn as one group), `algeria_50m.json`, `armenia_50m.json` and Armenia's neighbours at 50m for
  the close shot. If 50m Armenia looks coarse at 10 times, take `ne_10m_admin_0_countries` from naturalearthdata.com
  for that one outline. Add a row to `assets/credits.json` (Natural Earth, public domain).
- **Photo:** `assets/mercator_1569.jpg` (already there with its credit).
- **Drawn in the scene file:** the sheet and window mask, the hand cursor, chips and tickers, the boards, the orange
  (leaf, dimples), the table, the stamp, the ship, the compass, port marks, angle arcs, the blade, the three cards, the
  browser window with its menu and cursor.
- **Character (`manim/characters.py`):** one `Person` (casual) in the google beat.
- **OpenMoji:** cheese wedge `1F9C0`, into `map_projection/assets/openmoji/` with a `credits.json` row.
- **Dependencies:** none new if the projections are written in numpy (Mercator, Gall-Peters, orthographic and the
  gores are formulas; Robinson is a 19-row table). `pyproj` would also do them; adding it to the Manim environment is
  a choice for whoever builds the scene, pinned with `==`.
- **New on-screen Armenian (not in the narration or the screen fields; all linted, for Hayk's approval):**
  «Գրենլանդիան», «Աֆրիկայի չա՞փ է», «Գրենլանդիա», «Աֆրիկա», «Գրենլանդիա՝ 2,17 մլն կմ²», «Ալժիր՝ 2,38 մլն կմ²»,
  «Հայաստան», «մակերես ×1», «մակերես ×4», «մակերես ×6», «պատռվում է», «ձգվում է», «ուրիշ ճանապարհ չկա», «նույն
  անկյունը», «մոտ 85°», «Մերկատոր», «Գալ-Պետերս», «Ռոբինսոն», «անկյուններ», «մակերեսներ», «ձևեր», «փոխզիջում»,
  «Գլոբուսի տեսք». Latin on screen: «Web Mercator», «Google Maps, 2018» and the two source lines.

## Fact check for the Manim version (2026-12-06)

`FACTS.md` checks every voiced sentence against a source that was read or against the Natural Earth outlines.
**Nothing voiced is wrong, so no clip needs re-voicing.** Three sentences are softer than they sound:

- **google:** «Գուգլն այդ տեսքն ավելացրեց, որ Գրենլանդիան այլևս Աֆրիկայի չափ չերևա»: Google's post of 2 August 2018
  says "With 3D Globe Mode on Google Maps desktop, Greenland's projection is no longer the size of Africa", which is
  how it announced the view, not a statement of why it built it. Medium. The storyboard adds the tag «Google Maps,
  2018»; a tighter line for a future re-voice is in `FACTS.md`.
- **drag_armenia:** "about six times" holds for 72°N (6,1); at Greenland's area centroid, 73,1°N, it would be 6,9.
  The animation pins 72°N, 40°W.
- **orange:** Gauss's theorem (presented 8 October 1827) does prove it; Euler had proved the sphere's case about fifty
  years earlier. The voice does not say Gauss was first.

Also recomputed: on the Mercator sheet Greenland's area is 1,06 times Africa's, so «գրեթե Աֆրիկայի չափ» is, if
anything, modest; Africa to Greenland in true area is 13,7 to 14,0 depending on the source, so «14 անգամ» stands.

**After this edit the timeline must be refreshed.** Only the `visual` fields of `beats.hy.json` changed, but
`build/timeline.json` records a hash of the whole file, so `validate_episode.py --stage timeline` now reports a
mismatch. Before the Manim work: `python tools/build_timeline.py map_projection` (about 2 s, no paid call: the audio
clips match the unchanged texts) and `python render/sync_short.py map_projection`. Not run here (they write outside
the plan and script).

## After the Fable review (FABLE_REVIEW_2.md, applied 2026-11-25)

- **F201** Mercator introduced («Տասնվեցերորդ դարի քարտեզագիր Գերարդ Մերկատորը»). **F205** one question at the turn
  («Բայց ինչո՞ւ է մեկն աշխարհն այսպես ձգել») and the stretch beat leads with the pole; ×4 at 60° is a label.
- **F202 / F226** the screen line is the voiced thought («Քարտեզը պատասխանում է մի կոնկրետ հարցի»).
- **F203** the drag beat split in two with 2 s each, 1 s on the orange, 1.5 s on the morph: 8.5 s of pauses.
- **F204** the Google beat is now something to try, no spoken year. **F206** «քարտեզագրական պրոյեկցիաներ» on
  screen once (U-ccc). **F228** «Պատճառը պարզ է» cut. **F229** «14 անգամ», «85 աստիճանում» as digits.

## Questions for Hayk (review points)

- **U-ccc, the term:** «քարտեզագրական պրոյեկցիա» is in the glossary as «պրոյեկցիա»; the script avoids the word and
  says «քարտեզ». Name it once?
- **U-ddd, «Գուգլ քարտեզները»** in the voice: fine, or «Google Maps» on screen only?
- U-a («դու» vs «դուք») applies here too.

Added with the Manim storyboards (2026-12-06):

- **MP1, the orange's colour:** the paper look has no orange; the storyboard uses its yellow. Allow one extra colour
  for the fruit (the flag orange `#F2A800`), or keep the palette?
- **MP2, the google sentence** («Գուգլն այդ տեսքն ավելացրեց, որ ...»): Google announced globe mode with exactly this
  example but did not say it was the reason. Leave the voiced line (the tag «Google Maps, 2018» is added on screen),
  or re-voice the beat with «Գուգլն այդ տեսքը հենց այս օրինակով ներկայացրեց՝ Գրենլանդիան այլևս Աֆրիկայի չափ չէ։»
  (a few cents)?
- **MP3, Euler on the source line:** show `Euler, 1777 · Gauss, 1827` in the orange beat (Euler proved the sphere's
  case first), or keep Gauss alone as voiced?
- **MP4, new labels:** «պատռվում է» / «ձգվում է», «նույն անկյունը», «փոխզիջում», «Գլոբուսի տեսք» and the title
  «Գրենլանդիան Աֆրիկայի չա՞փ է»: any you would word differently?
- **MP5, the ports:** two unnamed ports on the Atlantic coasts. Name them (for example «Լիսաբոն» and «Նյու Յորք»), or
  leave them as anchors?

## After the Codex review (2026-11-26)

Fixes by finding ID (CODEX_REVIEW.md):

- **X48:** "about six times" is an area ratio (sec² 72° / sec² 40.2° ≈ 6.1); each dimension grows about 2.47x. The
  voice now says «մակերեսով», and the storyboard tells the animator to re-project Armenia's coordinates rather than
  scale the outline by the area factor. The Tissot labels are marked as area. The 85° cutoff is named as Web
  Mercator's (square web tiles), not every Mercator map's. The try-it step says to switch on globe view first, which
  Google's help requires (https://support.google.com/maps/answer/3031966), instead of promising every desktop does it
  automatically.
