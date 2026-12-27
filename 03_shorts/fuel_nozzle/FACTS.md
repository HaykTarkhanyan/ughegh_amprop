# How does a petrol nozzle know that the tank is full? Fact sheet

Checked on 2026-12-26 by Claude for Aik's request of the same day (idea 1 of the list he picked from: the fuel nozzle, "no electronics").

## Verdict on the premise

**True.** The automatic stop of an ordinary petrol nozzle is mechanical. The flowing petrol sucks air through a small hole at the end of the spout. When petrol
covers the hole, the suction has nothing to take, so it pulls up a thin sheet (diaphragm) inside the nozzle; that frees the part the lever rests on, and a spring shuts the valve.
"No sensor, no wire" is about this stop in the nozzle. The pump itself is full of electronics (it counts and shows the litres), and the script says so in its second beat.

Popular articles do not agree on what the diaphragm does (Mental Floss and Hackaday tell it differently). The script follows the patents.

## Sources

"Page text" means the text of the page was read through a reader that gave back the passages; patents through Google Patents, whose old texts have reading errors.

- **DUERR52**: US Patent 2,582,195, "Automatic shutoff dispensing nozzle valve", Leonard H. Duerr, filed 8 March 1950, granted 8 January 1952. https://patents.google.com/patent/US2582195
- **FINK87**: US Patent 4,658,987, Arthur C. Fink Jr., Husky Corp, 21 April 1987. https://patents.google.com/patent/US4658987
- **ZVA**: Elaflex, ZVA Slimline automatic nozzle, manual. https://elaflex.co.uk/dokumente/download/Manual/Manual_ZVASlimline.pdf
- **CORSON43**: US Patent 2,316,934, "Barrel filler", Richard C. Corson, filed 17 January 1942, granted 20 April 1943. https://patents.google.com/patent/US2316934A
- **MF**: Mental Floss, "How the Gas Pump Knows When to Shut Off". https://www.mentalfloss.com/article/28113/how-gas-pump-knows-when-shut
- **SG**: SlashGear, "Why The Gas Pump Keeps Stopping (Even Though Your Tank Isn't Full)". https://www.slashgear.com/1929977/why-does-the-gas-pump-keep-stopping-while-filling-tank/
- **DEWIKI**: German Wikipedia, "Zapfpistole" (second opinion only). https://de.wikipedia.org/wiki/Zapfpistole

## Claims

| # | Claim in the script | Source and the exact sentence | Confidence |
|---|---|---|---|
| 1 | The nozzle stops by itself with no wire and no sensor in it | DUERR52 and FINK87 describe a stop made only of a tube, a diaphragm, balls and springs; DEWIKI calls it purely mechanical | high for ordinary nozzles |
| 2 | A fixed sum (5000 drams) is stopped by the pump, a full tank by the nozzle | how pumps with a preset work; no source read | medium: general knowledge |
| 3 | A small hole at the end of the spout takes air in | ZVA: "Air is drawn in through the sensing port (1) at the tip of the spout"; DUERR52: the chamber "communicates with a tube 38 the open end of which is at 40 adjacent the outlet of the nozzle" | high |
| 4 | The petrol itself makes the suction, in a narrow place | DUERR52: "The suction results from flow of liquid through the main valve"; the passage "is designed to provide a Venturi effect on the diaphragm" | high |
| 5 | Petrol covers the hole, no more air, the suction grows | DUERR52: "When opening 40 is submerged, air is evacuated from the diaphragm chamber" | high |
| 6 | A palm on a vacuum cleaner's hose is pulled onto it | the same thing at home; own comparison | high |
| 7 | The diaphragm is pulled up and lifts a pin | DUERR52: "actuated upwardly by suction (or reduction in pressure) in the chamber above the diaphragm"; FINK87: covering the spout's end "will cause the diaphragm actuator 15 to raise the pin 21" | high |
| 8 | Balls round the pin hold the post under the lever; when the pin rises they roll in and the post is free | FINK87: "a plurality of detent balls 20 cooperate with a moveable tapered pin 21"; "allowing the detent balls 20 to move inwardly, providing clearance for the latch mechanism 17 to drop"; DUERR52: "a plurality of locking balls" | high; the number of balls is not said |
| 9 | The squeezed lever has nothing to rest on, a spring shuts the valve | DUERR52: the plunger's "fixed position in which the hand lever is adapted to open the main valve", "a main spring constantly urging said valve to closed position" | high |
| 10 | The click is the sound of the valve shutting | several popular pages; the script says "this is the sound you hear" about the whole snap | medium |
| 11 | It sometimes stops early because petrol splashes onto the hole | SG: fuel can "splash back onto the venturi intake", which is "an intake near the tip of the spout that looks like a tiny hole" | medium: a popular source, but it follows from 5 |
| 12 | An American is said to have got the idea of a self-closing nozzle in the toilet | MF: "it wasn't until he went to the bathroom and heard the toilet flush that the solution hit him" (Richard Corson, 1939) | low: a story, and the script says "they tell" |
| 13 | His device filled barrels and had a float | CORSON43: "Barrel filler"; a float in a chamber lets go of a valve that was held open | high |

## Left out

- The nozzle also stops when it falls or points up (ZVA: "It will also occur if the spout is pointed upwards or if the nozzle is dropped onto the ground"). True and nice, but a second idea.
- "Do not top up after the click." The warnings found (US EPA) are about vapour hoses at American pumps; nothing was read for Armenia.
- Corson as "the inventor" of today's nozzle: other shut-off nozzles were patented in the same years, and his used a float, not suction.

## Wording to watch

- Never "there is no electronics at the petrol station", only in the nozzle.
- Never "the hole sucks petrol in" as the cause: it is the missing air that lets the suction grow.
- In the picture the way inside is flattened and opened for the eye; real nozzles put the same parts round each other.
