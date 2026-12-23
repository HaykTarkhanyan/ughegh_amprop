# Short: Why Christmas is on 6 January here and on 19 January in Jerusalem (leap years) - script and plan

Rewritten on 2026-12-22 (topic C5; Aik: "do those 3 pls"), for posting around 6 January, or again before 19 January. The
version of 28 November opened with 4 -> 15 October 1582 and came to the two Christmas dates only at the end, with
pauses of 3 to 4 seconds; it is in git (commit 5de6cec and earlier). Script source: `beats.hy.json`. Drawn in Manim
(all-Manim, shared layout). Strand: "why is it so".

## The idea in one paragraph

The same church celebrates the same feast on 6 January in Armenia and on 19 January in Jerusalem. The gap of 13 days
comes from 11 minutes a year: the old calendar's year was that much too long, one day in 128 years, and by 1582 it had
slipped about 10 days, so the reform skipped 10 dates and changed the leap-year rule. The old calendar kept its
leap days in 1700, 1800 and 1900: three more days, 10 + 3 = 13. The Armenian Church changed over in 1923, the
Jerusalem patriarchate did not. In 2100 the gap grows again, and from 2101 the date there would be 20 January.

## The script (Armenian)

<!-- script:start -->

8 beats, 1,370 characters (1,626 with numbers spelled out): ~103 s of speech, ~1:45 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Հայաստանում Սուրբ Ծնունդը նշում ենք հունվարի 6-ին, իսկ Երուսաղեմի հայերը՝ հունվարի 19-ին։ Նույն եկեղեցին է, նույն տոնը, բայց արանքում 13 օր կա։ Մեղավորը տարեկան 11 րոպեն է։

**2. drift.** Հին՝ հուլյան օրացույցում տարին միջինում 365 օր ու 6 ժամ էր։ Իրականում այն մոտ 11 րոպեով կարճ է։ Մանրուք է, բայց 128 տարում մի ամբողջ օր է հավաքվում։ 16-րդ դարում օրացույցն արդեն մոտ 10 օր շեղվել էր եղանակներից։

**3. jump.** 1582-ին Հռոմի պապ Գրիգոր 13-րդը որոշեց դա շտկել։ Հոկտեմբերի 4-ին մարդիկ քնեցին, իսկ առավոտյան հոկտեմբերի 15-ն էր։ Նոր օրացույցն ընդունած երկրներում 10 ամսաթիվ ուղղակի բաց թողեցին։ Շաբաթվա օրերը չխառնվեցին. հինգշաբթիից հետո ուրբաթ էր։

**4. rule.** Որ նորից չշեղվի, փոխեցին նաև նահանջ տարվա կանոնը։ Առաջ ամեն չորրորդ տարին նահանջ էր։ Հիմա 1700-ը, 1800-ն ու 1900-ը նահանջ չեն, իսկ 2000-ը նահանջ է. հարյուրով վերջացող տարին պետք է բաժանվի նաև 400-ի։

**5. thirteen.** Իսկ հին օրացույցն այդ երեք տարում էլ մեկական օր ավելացրեց։ 10-ին գումարած 3՝ 13։ Ահա և մեր 13 օրը։

**6. jerusalem.** Հայ առաքելական եկեղեցին նոր օրացույցին անցավ 1923-ին, իսկ Երուսաղեմի հայոց պատրիարքությունը մնաց հնին։ Այնտեղ էլ Ծնունդը հունվարի 6-ին է։ Պարզապես այդ օրը մեր օրացույցն արդեն 19-ն է ցույց տալիս։

**7. future.** Նոր օրացույցն էլ կատարյալ չէ, բայց շեղվում է տարեկան ընդամենը մոտ 26 վայրկյան։ Իսկ հինը 2100-ին մի օր էլ կշեղվի։ Եթե ոչինչ չփոխվի, 2101-ից Երուսաղեմի հայերը Ծնունդը կնշեն հունվարի 20-ին։

**8. closing.** Տարեկան 11 րոպե։ Այսքան փոքր սխալն էլ բավական է, որ մի ամբողջ տոն տեղից շարժվի։

<!-- script:end -->

## New in this version (checked 2026-12-22)

- **10 + 3 = 13 and 20 January from 2101:** computed from Julian day numbers: 6 January in the old calendar falls on
  16 January (1583), 17 (1701), 18 (1801), 19 (1901 to 2100) and 20 January (2101). On screen as «հաշվարկը՝ մերը».
- **"365 days and 6 hours on average":** the Julian average of 365.25 days (USNO).

## Facts (checked)

Evidence base: `_knowledge/short_videos/facts_codex_3_physics_earth_2026-11-28.md`, C5.
All claims used below are **high confidence as qualified**. Sources are those in the sheet; no extra research,
quotation, exact historical equinox simulation or invented adoption map is used.

- **Date change and continuing weekdays** (`hook`, `calendar_jump`): Thursday 4 October → Friday 15 October
  1582 in initial adopting jurisdictions. Ten date labels were skipped, with ordinary time and weekdays
  continuing. [USNO, Julian Date explanatory notes](https://aa.usno.navy.mil/data/JulianDate),
  [Gregory XIII, Inter gravissimas, 1582](https://en.wikisource.org/wiki/Translation:Inter_gravissimas).
- **NEW: numerical Julian drift** (`drift`): Julian average 365.25 days versus a modern approximate tropical
  year of 365.2422 days. Their rounded difference, 0.0078 day, gives approximately 11 minutes 14 seconds/year
  and one day in 128 years. Speech rounds to about 11 minutes; these are calculated comparisons, not recovered
  historical measurements. [USNO, Leap Years](https://aa.usno.navy.mil/faq/leap_years).
- **NEW: why the reform corrected ten days** (`drift`, including source line): the bull refers to about ten
  days' displacement since the Council of Nicaea. This is not all accumulated Julian error since Caesar.
  [Inter gravissimas](https://en.wikisource.org/wiki/Translation:Inter_gravissimas).
- **Gregorian rule and century examples** (`new_rule`, `centuries`, `doubt`): divisible by 4, except century
  years must also be divisible by 400; 1900 not leap, 2000 leap.
  [USNO](https://aa.usno.navy.mil/faq/leap_years).
- **NEW: approximate residual Gregorian excess** (`doubt`): 365.2425 versus 365.2422 days is calculated as about
  26 seconds/year. It establishes improvement without perfection; no inevitable future correction date is
  asserted. [USNO](https://aa.usno.navy.mil/faq/leap_years).
- **Church adoption year** (`armenian_calendar`): 1923 for the Armenian Church, with no independently checked
  decree day or civil transition claim.
  [UK and Ireland Diocese, Our Faith](https://www.armenianchurch.org.uk/our-faith).
- **Jerusalem exception** (`armenian_calendar`): Jerusalem retains the Julian calendar.
  [Official Western European church calendar explanation](https://www.armenian-church.eu/en/holidays/).
- **Combined feast and present conversion** (`christmas`): Holy Nativity and Theophany at Etchmiadzin on January
  6; Jerusalem's Julian January 6 corresponds presently to Gregorian January 19. The 2026 itinerary distinguishes
  eve and feast, January 18/19. [Mother See, January 6, 2026](https://www.armenianchurch.org/en/news/patriarchal-divine-liturgy-on-the-occasion-of-the-feast-of-the-holy-nativity-and-theophany/12110),
  [Eastern Diocese, 2026 itinerary](https://armenianchurch.us/wp-content/uploads/2025/07/HL26_011526X_43749_Armenian-Church_Chevian_005-1.pdf).
  The conversion is explicitly current, not a timeless thirteen-day rule.
- **Scope:** no British riots, perfect-calendar claim or December 25 conversion story. Historical names and
  publication years stay in `screen_small`; calendar years voiced here are the subject of the comparisons.

## Questions for Aik

- **L1:** the new opening (the two Christmas dates) instead of 4 -> 15 October 1582: OK?
- **L2:** calendar terms «նահանջ տարի», «հուլյան օրացույց» (open since November as S2): approve?
- **L3:** «Երուսաղեմի հայերը» celebrate on the 19th: enough, or name the patriarchate already in the opening?

## Animation plan (v3, 3D studio, 2026-12-23)

Aik, 23 Dec: more Shorts in the new 3D style (DECISIONS #81). Script and voice are unchanged; the `visual` fields in `beats.hy.json` still describe v2. Scene:
`render/src/three/LeapYears3D.tsx`, composition `LeapYears3D`.

Teal = the new calendar, amber = the old one, red = the error (minutes, and the days they become). The culprit is a **character**: a small clock with a red slice of 11 minutes.

- **hook**: two churches on two islands (types, not portraits), snow here and cypresses there, 6 and 19 January, 13 pages between them; the clock looks guilty.
- **drift**: a rod of 365 days and 6 hours, the real year is shorter by the red piece; 128 beads fill a jar, one a year, and make a day; ten such days by the 16th century.
- **jump**: the pope turns the calendar; a man falls asleep on the 4th and wakes on the 15th; ten pages fall into a basket; Thursday, Friday.
- **rule**: a belt of years, every fourth one amber; 1700, 1800, 1900 lose their 29 February, 2000 keeps it. **thirteen**: the old calendar kept those three: 10 + 3.
- **jerusalem**: 1922 becomes 1923 here; there the old calendar and ours hang side by side: 6 = 19. **future**: 11 minutes beside 26 seconds; 2100; 20 January.
- **closing**: the small clock pushes a whole church out of its place.

## Publishing text (draft by Claude, 23 Dec 2026, not approved)

- **When:** 5 January evening or 6 January morning.
- **Title:** «Նույն տոնը՝ 13 օր տարբերությամբ»
- **Caption:** Հայաստանում Սուրբ Ծնունդը նշում ենք հունվարի 6-ին, իսկ Երուսաղեմի հայերը՝ հունվարի 19-ին։ Նույն եկեղեցին է, նույն տոնը, բայց արանքում 13 օր կա։ Մեղավորը տարեկան 11 րոպեն է։
- **Hashtags:** #Shorts #ուղեղամպրոպ #ՍուրբԾնունդ #օրացույց #Երուսաղեմ
- **Links:** Նահանջ տարիներ (USNO) https://aa.usno.navy.mil/faq/leap_years ; Գրիգոր 13-րդի կոնդակը, 1582 https://en.wikisource.org/wiki/Translation:Inter_gravissimas ; Հայ եկեղեցու տոները և Երուսաղեմի օրացույցը https://www.armenian-church.eu/en/holidays/ ; Հայ եկեղեցին և 1923 թվականը https://www.armenianchurch.org.uk/our-faith
- **Notes:** 13 օրվա և 2101 թվականի հաշվարկը մերն է։
