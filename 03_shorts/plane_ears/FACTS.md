# Ears on a plane: fact sheet

Checked on 2026-12-19 in a Claude Code session, in the sources themselves (pages read, not search snippets).
Related Short: `noise_cancelling` (also a plane, but about sound waves). This one is about air pressure and does not
repeat its explanation.

## Verdict on the premise

**True.** The middle ear is an air pocket behind the eardrum, linked to the throat only by the eustachian tube, which
is usually closed and opens when you swallow or yawn. When the cabin pressure changes faster than the tube equalises,
the eardrum is pushed out (climb) or in (descent). Descent is the harder direction because the tube lets air out more
easily than in.

## Sources

- **MAYO**: Mayo Clinic, "Airplane ear" (symptoms and causes; diagnosis and treatment; read 2026-12-19): pressure in
  the middle ear and outside out of balance; the eustachian tube connects the middle ear to the back of the nose and
  throat and often can't react fast enough; swallowing and yawning open it; tips: swallow, yawn, chew gum or suck
  candy, the Valsalva move done gently (pinch the nose, close the mouth, gently blow), stay awake during takeoff and
  landing; babies: bottle or pacifier during descent.
- **WES90**: Westerman ST, Fine MB, Gilbert L. "Aerotitis: cause, prevention, and treatment." *J Am Osteopath Assoc*
  90(10):926-928, October 1990: the tube is "structured like a one-way flutter valve"; outward flow on ascent is easy
  (ascent problems are rare); on descent air can't easily get back in; "When this pressure differential exceeds 90 mm
  Hg, the eustachian tube musculature cannot open the tube."
- **MEB**: Wikipedia, "Middle ear barotrauma" (read 2026-12-19): over-pressure released passively on ascent;
  under-pressure equalised by opening the tube when swallowing or yawning; barotrauma usually on descent; warns
  against an overly strong Valsalva. https://en.wikipedia.org/wiki/Middle_ear_barotrauma
- **CFR**: US 14 CFR 25.841(a): cabin pressure altitude not more than 8,000 ft (2,438 m) in normal operation,
  "except as provided in paragraph (c)": flights into or out of airports at or above 8,000 ft may go higher.
- **CP**: Wikipedia, "Cabin pressurization" (read 2026-12-19): 787 designed for a 6,000 ft (1,829 m) cabin, A350 at or
  below 6,000 ft; older types near the 8,000 ft limit (767 about 7,000 ft). https://en.wikipedia.org/wiki/Cabin_pressurization
- **SEV**: Wikipedia, "Lake Sevan": surface 1,900.44 m (2012). **ZVA**: Wikipedia, "Zvartnots International Airport":
  elevation 865 m. **YER**: Wikipedia, "Yerevan": elevation about 990 m (the city spans roughly 865-1,390 m).

- **BAG**: Science Sparks, "Why do crisp packets puff up at high altitude?" and the Davidson Institute (Weizmann), read
  2026-12-20: a sealed bag keeps ground-level air inside; with lower cabin pressure outside it swells.
  https://www.science-sparks.com/why-do-crisp-packets-puff-up-at-high-altitude-the-science-explained/
- **BOT**: CBS Pittsburgh, "Water bottles on a plane and the pressure" (read 2026-12-20): a bottle capped at cruise
  holds thin cabin air and is squeezed as the cabin pressure rises on descent.
  https://www.cbsnews.com/pittsburgh/news/water-bottles-on-a-plane-and-the-pressure-hey-ray

## Claims

| # | Claim (as the script uses it) | Source | Confidence |
|---|---|---|---|
| 1 | Nothing gets into the ear; the cause is air pressure inside the head | MAYO | high |
| 2 | Behind the eardrum is an air pocket (middle ear), linked to the outside only by a thin tube to the throat | MAYO (tube to the back of nose and throat) | high |
| 3 | The tube is usually closed and opens when you swallow or yawn | MAYO, MEB | high |
| 4 | In flight the cabin air is thinner, as in the mountains; in some planes (the voice names the Boeing 787) about Sevan's height, in others it can be higher, up to about 2,400 m | CFR (2,438 m, a limit for normal operation, not a typical value), Boeing's own 787 page ("6,000-feet (2,000 feet lower than conventional jets)" = 1,829 m), CP (A350 at or below), SEV (1,900 m) | high |
| 5 | On the climb the air inside pushes the drum out; the extra air leaves easily through the tube | WES90, MEB | high |
| 6 | On the descent the outside air pushes the drum in; the tube lets air in with difficulty, like a valve | WES90 ("one-way flutter valve"), MEB | high |
| 7 | So ears hurt more often going down than going up | WES90 (ascent aerotitis rare), MEB (usually on descent) | high |
| 8 | The bigger the difference, the harder the tube opens; past a point swallowing does not help; act early | WES90 (over 90 mm Hg the muscles can't open the tube); MAYO tips | high |
| 9 | Swallow, yawn, chew gum; or pinch the nose, close the mouth and blow very gently and briefly, never harder if it does not work; a doctor for strong or lasting pain or hearing loss | MAYO; NIDCD (sudden hearing loss is "a medical emergency"); MedlinePlus 001064 ("gently exhale while holding the nostrils closed and the mouth shut"); MEB warns against blowing hard. Until 2026-12-20 the voice said "until your ear opens", with no stopping point | high |
| 10 | Give little ones a bottle or a pacifier during landing | MAYO | high |
| 11 | Driving from Yerevan to Sevan you climb about 900 m | YER (about 990 m) and SEV (1,900 m) | high |
| 12 | Air has weight (the closing line) | Air pressure is the weight of the air above; standard | high |
| 13 | A sealed chips bag puffs up during the flight, for the same reason the drum pushes out | BAG | high |
| 14 | An empty plastic bottle capped in flight crumples on the way down (thin plastic, capped tightly at altitude) | BOT | high |

## Numbers on screen

- `սրահում՝ մինչև 2400 մ` (claim 4; the source line gives 8000 ft = 2438 m).
- The altitude scale (v3): the plane's slice starts at Zvartnots, 865 m; Boeing 787 about 1800 m (1,829 m, CP); Sevan 1900 m; up to about 2400 m. Yerevan about 990 m.
- The dots are an illustration: the drawing lowers them to 0.62, the air pressure at 2,400 m is about 0.75 of sea level and 0.83 of Zvartnots.

## Left out

- The 90 mm Hg figure (true, but a unit nobody uses; the voice says "past a point").
- Decongestant sprays and postponing a flight with a cold (medical advice beyond a Short).
