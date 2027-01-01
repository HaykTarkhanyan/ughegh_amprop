# What is already built in 3D: look here before modelling

Picture catalogue: `parts.jpg` (every row below, numbered). How to draw: `STUDIO.md`. Import from `src/three/...`; the props are typed, the first line of each file
says what is in it.

## The kit: `studio.tsx`, `props3.tsx`, `anatomy.tsx`

People (`Toy`, `walk`, `climb`, `joints`), the mascot `BrainToy`, crowds of heads `MiniHead`, shapes (`Ball RBox Seg Lathe Tube Puff Arrow3 Swarm`), materials
(`clay gloss metal fade`), the camera `shotAt`, labels `Tag`; suitcase, backpack, escalator, tiles, paving; the head's cross-section (`HeadSection open`: with mouth, nose and throat as rooms; without `open` they are
hidden under the skin) and nerves.

## The library: `parts/`

| File | What | First used in |
|------|------|---------------|
| `eyes.tsx` | `EyePerson`: a person with big eyes that turn; `aimEyes` (look at a point; `cross` turns both to the nose, `each` winks), `Beam` (line of sight), `Ring` (round what is looked at) | train_eyes |
| `peep.tsx` | `Peep`: a second camera in a card or a round window (what one eye sees, a face beside a diagram); `eyeCam`: the camera in a person's eye | depth_two_eyes |
| `ear.tsx` | `EarSection`: the ear cut open; dots, drum, bones, arrows and tube follow from the pressures outside and inside | plane_ears |
| `plane.tsx` | `Airplane`, `Cabin` with `PlaneSeat` (tray), `Clouds`, `PASSENGER` (how to sit), `AirDots` (air at a pressure) | plane_ears |
| `person.tsx` | `Person`: the kit's person with real hands at the ends of the arms (`hands: [{dir, up, pose}]`, `palm`), things on the head or torso; `sit` | hangover |
| `globe.tsx` | `Globe`: the Earth with raised continents (real coastlines), tilt, spin, axis rod; `onGlobe` (stand a thing on it), `globeWorld` (where a place is), `Sun3`, `TILT` | seasons_tilt |
| `paint.tsx` | `Words`, `Page` (tear-off calendar page), `canvasMat`: Armenian text on 3D things; wrap the scene in `withFont` | leap_years |
| `toyhand.tsx` | `Hand`, `Cuff`, `wrists`: a real hand on the kit's people (flat, open, fist, thumb, point; warm to cold; wet) | hand_dryer |
| `bighand.tsx` | `BigHand`: a hand that fills the picture; fingertips wrinkle one by one; glassy with `HandNerves`; `HandWater` | wrinkled_fingers |
| `folk.tsx` | `Folk`: 20 to 500 simple people in a few draws; `Copies`: one shape many times with its own colour | wrinkled_fingers |
| `baby.tsx` | `Baby`, `Cot` | train_eyes |
| `air.tsx` | `Air` (ribbons of moving air), `Soft` + `vapour` (steam, mist, glow of heat), `Streaks` | hand_dryer |
| `pressure.tsx` | `Dial`, `Bulb`, `Hose`, `Stethoscope`: the old blood pressure set; `Arm` with a cuff, closed or cut open; `ArteryIn` squeezed by it, all from one `course` of two pressures; `Shake` | blood_pressure |
| `sound.tsx` | `Arcs`, `Train`, `Dash`: sound one can see, travelling along a path | snow_quiet |
| `light.tsx` | `Cone`: a lamp with its beam, for light and dark stages | stain_spotlight |
| `winter.tsx` | `Street` (pink tuff houses, bare or snowed over, thawed, frozen, day, night), `Ararat`, `Sky`, `Flakes`, `Car`, `Dog`, `Hat`, `Scarf` | snow_quiet |
| `rail.tsx` | `Land` (landscape sliding past with depth, Aragats or Ararat), `Carriage` (inside, outside), `Loco`, `Steam`, `Glass` | train_eyes |
| `bath.tsx` | `Bathroom` with a tub of foam, `soak` (the pose in it) | wrinkled_fingers |
| `things.tsx` | `Gauge` (thermometer with a scale), `Meter`, `Clock` with a sector, `Fan`, `HairDryer`, `Spoon`, `SprayBottle`, `Table`, `Bowl`, `Chair` + `seated`, `Stairs`, `Belt` (treadmill), `Tiles`, `Tick`; clothes: `Glasses`, `CoatSkirt`, `CoatFront`, `Stetho` | hand_dryer, stain_spotlight, luggage_wheels, wrinkled_fingers |
| `labels.tsx` | `Call` (a label with a line to its thing), `Stamp` (rotated rubber stamp), `Num` (plain text at a 3D point) | snow_quiet, wrinkled_fingers |
| `merge.tsx` | `build`, `Built`: many coloured parts melted into one mesh, the way to keep a big scene fast | snow_quiet |
| `vinyl.tsx` | `Player`, `Record`, `Spiral` (its groove as one line), `Groove` (a piece of the groove whose two walls follow two functions) with `rest` + `Diamond` (the needle that lies on both walls), `Line` (a wave as a line), `Gramophone`, `Coil`, `SpeakerCut` (a loudspeaker cut open), `Box` (a small speaker), `avenueGeo` (Northern Avenue, 450 m, to scale) | vinyl_player |

## Still inside one Short, but good to copy

`HandDryer.tsx`: `Dryer` with a face, `Washroom`, `Sink`, `JetDryer`. `SnowQuiet.tsx`: `Thief` (snowflake with a sack), `Lineup` (police lamp), `Ruler` (decibels), `Trace` (a
curve that draws itself), fir trees and hills. `TrainEyes.tsx`: the striped test pattern, `SawPanel`, `EyeCard`. `WrinkledFingers.tsx`: `FingerCut` (fingertip cross-section), tyre,
grape to raisin, Brandenburg Gate, museum hall. `StainSpot.tsx`: `Ring` of staring people, `Columns`. `EscalatorStop.tsx`: metro `Hall`, `Sled`, `Researcher`. `Luggage.tsx`: `Cart`,
`Balance`, `Trail`. `TwoEyes.tsx`: a wall of books, `Specs` (3D glasses), a headset, `Fish`, pens, `Sector` (an angle on the page). `PlaneEars3D.tsx`: `Bag` that swells, `Bottle` that
crumples, `Massif` with a lake and a road, otoscope, baby's bottle and dummy. `TwoCubes3D.tsx`: `Cube` that unfolds, `glyph` (Armenian letters on 3D faces), `Desk`, `Window`, `Easel`. `Hypnic.tsx`: `Bed` with a `Blanket`
computed from the body, `Cat`, `Bedroom`, a `House` cut open, `NTitle` (a title for dark walls). `SleepParalysis3D.tsx`: `Quilt` + `Sleeper` + `lie`, `Beds` (100 people), a pop-up `Book`, `Dolphin`, `Sea`.
`Doorway3D.tsx`: a flat as a doll's house, a `Door` with a face, `Shelf` (what one has in mind), `Headset`. `FearTwoRoads3D.tsx`: a pop-up `City` with a short and a long `Road`, `Lion`, `Rat`, `Balloon`, `Taxi`, `Tram`.
`MontyHall3D.tsx`: `Stage`, `Booth` (a door that opens), `Goat`, `Car`, `Host`. `Tickle.tsx`: the head as a doll's house, robots, `Dial`, `Snail`. `SoundSide.tsx`: `HeadRoom`, a big ear, `Pup`, a foam lab.
`Dessert.tsx`: `BodyCut`, `Mouse`, `Gata`, `Skewer`, a carpet. `Hangover3D.tsx`: `Khum` (the creature), a table after a party, `KhashBowl`. `LeapYears3D.tsx`: `Church`, `Guy` (a clock), `Room` + `SOFT` (light in which shadows show).
`Seasons3D.tsx`: `Square` (ground with true shadows), `Snowman`, `Umbrella`. `BrainFreeze.tsx`: `IceCream`, artery, `HEART_L`. `MintCold.tsx`: `Gate` in its membrane, `MintLeaf`, `Thermo`, exercise bike.

## By purpose: the scenes of 24 December 2026

Still inside their Short, most of them not exported: copy them, or move them into `parts/` when a second Short needs them.

| For | Look at |
|---|---|
| One person who acts | `Man` (real hands by default, big eyes) in Simpson3D and Waiting3D; `Pal` (a whole person in two draws, for groups of 5 to 15) and `wristTo` (puts a palm on a point) in FairShare3D; `Pn` (looks at a point, blinks) in LondonBombs3D; `Laugh` (a laugh that does not read as a shock) in Waiting3D; `Tot` (a baby) and `Mum` in MamaWords3D; `Singer` in Shuffle3D |
| Crowds | `Citizens` (1,000 jointed people with faces and cards) with `seen` (skips who is off camera) in Bayes3D; `Pegs` (700 people with caps, arms and something on the head) in Simpson3D; `Guests` (hundreds in about 15 draws) in Birthday3D |
| Characters | `Khum` (the hangover) in Hangover3D; `Guy` (the clock with a guilty face) in LeapYears3D; `Worm` (earworm with headphones) in Earworm3D; `Rock` (a stone with a face) in Simpson3D; `Juke` (a jukebox with a face) in Shuffle3D; `Pup` (the dog) in Seasons3D; `Cat` in Qwerty3D and Hypnic; `Goat` in MontyHall3D; `Sheep` in Waiting3D |
| Inside a head or body | the head as a cloakroom (`Inside`) in FaceName3D; memory as a model under a dome (`Dome`, `Attic`) in CrashWord3D; the hair as the lid of a music box (`TopHead`, `Lids`) in Earworm3D; a mouth cut open with air (`Talk`, `Flow`) in MamaWords3D; the body as a house in SleepParalysis3D; a night city in the brain in FearTwoRoads3D |
| Places | `Square` (street in June and December, true shadows) in Seasons3D; `Town`, `Plaza` in Bayes3D; `Town` (a street with a shop) in CrashWord3D; `Stall` (shaurma) in FaceName3D; `Hall`, `Belt`, `Shop`, `Fair`, `Maze` in Waiting3D; `Yard`, `Shelter`, `Ops` (control room 1944) in LondonBombs3D; `Nursery` in MamaWords3D; `Theatre`, `Ward`, a big wheel in Birthday3D; `hospital`, `Rooms` in Simpson3D; a church inside, a print shop, a bedroom in LeapYears3D |
| Things | `Typewriter`, `DeskLamp`, `booksGeo` in Qwerty3D; `Coin` (գիր/ղուշ) in Shuffle3D; `Cake`, `Slice` in FairShare3D; `Medal`, `Gate` in Bayes3D; `Keys` (piano) in Earworm3D; `Beard` in Waiting3D; `Case` (suitcase with a number) in Waiting3D; `Projector` in CrashWord3D; `Curtains`, `Shaft` (searchlight) in LondonBombs3D |
| Numbers one can see | `Board` (flap display) in Bayes3D; `Saw` (a see-saw as a weighted mean), `Score` in Simpson3D; `LongCake` (probability as icing), `Threads` (every pair), `YearWall` in Birthday3D; `Squares`, `ModelTiles` (tiles that fly into columns) in LondonBombs3D; `Meterdial`, a flip-dot board in Shuffle3D |
| Light, film, labels | `Film` + `Shown` (a live scene as a picture on screens and photos) in CrashWord3D; `Beam`, `Motes`, `Grade` in Qwerty3D; `BTitle` in Bayes3D and `Headline` in Simpson3D (titles readable over a busy picture); `Rod` (stretches without filling the geometry cache) in Shuffle3D |
| Mountains, roads, slopes | all in AmberdRoad3D: `Rolled` + `rolled` (turns a whole world round the line of sight, for "the picture is crooked"), `Land` (a hillside road with hills that can sink away and the Ararat valley on the true horizon), `Zhiguli` (cabriolet, wheels that roll, gear lever), `EyeGuy` (the eye on two legs, blushes), `Mag` (horseshoe magnet with a face), `LevelTool` (spirit level with a bubble), `Place` (a real place as relief with contour lines from NASA heights: `amberd_road/measure/relief.py`), `Profile` (a real road unrolled, heights enlarged), `fortGeo` (Amberd) |
| Petrol, valves, floats | `parts/nozzle.tsx`: a petrol nozzle closed or cut open (`Nozzle`, drawn from one state `Noz`), `Tank`, `Jet`, `Splash`, `CarSide`; `Pump` (fuel dispenser with a display) and `Station`, `Toilet` (cistern with a float), `Barrel` (half a barrel being filled) in FuelNozzle3D |
| Locks and keys | `parts/lock.tsx`: a pin tumbler lock drawn from one state (`LockS`): cut along (`LockCut`), across one pin (`LockEnd`), the case with cam and bolt (`LockCase`), the plate on a door (`LockFace`); `LockKey` with any five depths, `keyGeo` for many at once. A person who unlocks a door (`AtDoor`) in DoorLock3D |
| The subscribe card over the last words | `parts/subscribe.tsx`: `card: "over"` in the StudioDef (DECISIONS #104). `MiniBrain`: the mascot with a face, arms and legs that move (look, blink, happy eyes, open mouth, wave, sit), for any SVG |
| End card, the older one | `parts/endroom.tsx`: `EndRoom` keeps the brain off the first letter of the subscribe button (first used in door_lock) |
| The heart, first aid | all in `parts/defib.tsx`, driven by one `Course` (beat, chaos, shock, flat): `Monitor` + `Trace` (a heartbeat line), `HeartToy` (with a face), `CellHeart` (a heart of cells with its node and blood), `Paddle`, `Current`, `Aed`, `Cabinet`, `Clapper`; `Boat` (four rowers and a drummer), `Megaphone`, `Lake`. An end card whose brain leaves the subscribe button's text free: `studioCompositionClear` in `StudioShortClear.tsx` |
| Money and costs one can count | in WizzAir3D: `Stack` (coins to scale, falling one by one), `Tower` (a cost cut into blocks, one pulled out, the rest pale), `Deck` (an airliner cut open from above, every seat and passenger); also `Airport` (hall with a window and a departure board), `CabinF` (a cabin row from the front) |
| A painting for a wall | `props3.tsx` `Painting` (`at` on the wall, `h`): the ogre in a pink robe in a gold frame, `public/brand/painting.jpg`; loaded by every `Studio`. Drawn by `non_essential/ogre_painting.py` since 2027-01-01, after the picture Aik likes. The older 3D version, `parts/portrait.tsx`, shows how to sculpt a head or a robe with `nets` |
| Light on a real photograph | `parts/rocklight.tsx`: `Light` (one canvas), `Rock` (a photo at night with a lamp, single stones lit, cracks, lava or a river that fills a valley; the camera leans and near things move more), `Crust` (a skin of lava from above whose cracks grow and straighten; `corner` and `cell` give the same net in TypeScript). `onPage` puts a line on the photo. The maps: `tools/non_essential/stone_assets.py`. First in stone_symphony |
| Everything in icing (2D) | `parts/icing.tsx`: red gingerbread as on Croatian licitar hearts. Piped lines `Ice`, surfaces `Flood`, `Bead`, `Flower`, `Leaf`, `Meadow`, zigzag edges `zig` / `zigRound`, `heart`, `spiral`; rigs `Stork` (stands, walks, looks up, clatters), `Flyer`, `Chick`, `Man` (arms reach for a point; `young` for other people), `Nest`, `House`, `Bucket`. No WebGL, no filters. First in storks |
| A moment before the first word | `"lead": 0.8` on the first beat of the script: the film starts that much earlier, for a sound or a movement |
| A street interview | `Mic` in `BatmanMetro3D.tsx` (`tip`: where the microphone is; the hand and the sleeve come from below). Two people side by side answer in turn, nobody is swapped |
| A metro carriage in two liveries | `Carriage` in `BatmanMetro3D.tsx`: `town` milan or yerevan (colours of the real carriages), `name`: the display over the door, `flip` turns it to a second name |
| Somebody else's recording as a beat | the clip in `<short>/audio/`, its entry in `manifest.json` with `"recorded": "<source>"`: it gets captions and word times like our voice, and `tts_gemini.py` never makes it again. `"ring_after": 2.23` on the beat: after that the next beat begins, and the rest of the clip rings on under it (batman_metro: the metro's announcer and melody) |
| Pirates and a sailing ship | `parts/pirates.tsx`: `Pirate` (a person in a coat with a `Tricorn` or a `Bandana`; `Crew` is the type of one sailor's looks), `Patch` (an eye patch on a head: `k` 0 covers the eye, 1 pushed up on the forehead), `Deck` (mast, rails, hatch), `Hold` (under the deck, with `Barrel`, `Crate`, `Chest`), `Coins`, `Portrait` (an engraved pirate for a book or a wall). First used in PiratePatch3D |
| Canal locks, ships, boat lift | `parts/canal.tsx`: a hill of three lock basins cut open (`Stairs`, all levels, gates and the ship from `climbAt(p)`), the slope that hides them (`HillFront`), a cargo ship and a small boat (`Ship`, `Boat`), the Falkirk Wheel (`Wheel`, `tubAt`), see-through `Water`. First used in ShipUphill3D |
| A social comment, a phone | `parts/comment.tsx`: `CommentScreen` (a comment under a photo in an invented app, any Studio scene as the photo), `PhoneScreen` (shrinks a whole screen onto a phone in the scene), `GlamAvatar`. First used in SnowQuiet |
| Shops, street trade | `parts/shops.tsx`: `Cart` (coffee cart with its seller, price board, blue = you, red = the rival) + `serve`, `Shop` (a shop front with any sign), `FuelStop`, `Palm`, `Promenade` (a pink stone street close up); `TownModel` + `Strip` (a street to scale with two carts and 45 people, the ground takes the colour of the nearer one); first used in rival_shops |
| The frame round a film | `parts/film.tsx`: `film(times, plan, hook, closing)` does the cuts, both titles, the loop and the end card; `stop(S)`. Used by the films of 29 December 2026. An empty `hook` draws no first title; `dimCaps` in the StudioDef makes the captions dark for a stretch (both for `brown_light`, whose black frame may hold nothing white) |
| A second name in the captions | `gloss` in the StudioDef: `{ խումհար: "պախմել" }` shows «(պախմել)» in small letters under that word, while the voice keeps the first name. List every form that the script uses. Used by `Hangover3D`. |
| Planets, coins, candles, a cooker, a map | ClosestPlanet3D: `Guy` (a planet with a face and hands), the computed solar system (`where`, `dist`); RollingCoin3D: `Coin`, `rollAt`, `strip` (an edge that bends open while a coin rolls on it); LifeExpectancy3D: `Candles` (100 in two draws), `Beard`, Khrimian Hayrik; RiceCooker3D: `Cooker`, `Inside` (cut open, with water, grains, magnet and spring), `Half` (the back half of any turned body); ArmeniaInternet3D: `Map3` (Armenia, Georgia and the Black Sea from real borders, `on3(lon, lat)`), `Spade`, a fibre cable with its layers |
| A true mirror, fur, folding paper, far lights | MirrorFlip3D: `Glass` (a real reflection: the same things again with the depth turned over); SnowmanCoat3D: `Snowman` (melts, wears a coat), `Fur` (tufts on any turned body); PaperFold3D: `Sheet` (folds in half as often as you like, to scale), `Pile`; TwinklingLights3D: `Balcony` over a night city, `Bubbles` of warm and cold air, `twk` (how a far light flickers); BankCard3D: `Card` with its coil, `Terminal`, `Rings` of a field; SmallPlaces3D: `House`, `Village`, `Podium`, dots that stack into a chart |
| Cracked rock, honeycombs, columns | `parts/cells.tsx`: `cells(name, n, w, d, steps)` cuts a rectangle into nets of cells, messy at 0 steps and even at 30; `rock` turns a net into standing columns in one mesh, `prism`, `shrunk`, `inside`, `disc`, `hexagon` (stone_symphony) |
| A real photo one can draw on | `parts/photo.tsx`: `Photo` fills the screen with a photo and moves over it (`look`: which point, how close); SVG children are drawn in the photo's own pixels and stay on the stone they were traced from, `onPhoto` gives the screen point for a label (stone_symphony) |
| A body cut open | `parts/cut.tsx`: `Half`, the back half of any turned body with its cut faces (cooker, thermos) |
| A car park, a phone as a set | in PhoneCharging3D: `Lot` (the open phone as a car park of 40 places, behind its wall a yard and a garage where the cars come from, a charging cable with light in it, barrier, booth, LED `Board`), `traffic` (cars that queue, pass the gate and park, from a list of gate times), `lada` (a closed Zhiguli), `Guard`, `Cloth` (cross-stitched tablecloth) |

## Adding a part

1. Take it over when a second Short needs it, or when it is clearly general. Move it word for word, with a first line that says what it is.
2. Add a line here and one in `src/dev/parts.tsx`; render the catalogue (commands at the top of that file).
3. Changing the kit or a part can change finished Shorts: `python kit_check.py before`, change, `python kit_check.py after` (93 frames of nine Shorts, about 5 minutes
   each time; it fails if a picture differs).
