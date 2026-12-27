# defibrillator: what a defibrillator really does

Aik, 2026-12-27, on a list of ideas: "What were the otjer 2 ideas i approved? Work on them as well"; one of the two was the defibrillator. Facts: FACTS.md.

**The one idea:** a shock does not switch a heart on. It silences chaos, and in that silence the heart starts by itself. So a flat line gets no shock: there is nothing to silence.
**The one extension:** you need to know none of this to help. The street device reads the rhythm itself; your part is 103, the chest, and sending someone for the device.

## Script (planned, about 2:20, no voice yet)

<!-- script:start -->

9 beats, 1,972 characters (2,000 with numbers spelled out): ~137 s of speech, ~2:19 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Ուղիղ գիծ, հոսանք, ու սիրտը նորից խփում է։ Ֆիլմերում այդպես է, իրականում՝ ոչ։ Դեֆիբրիլյատորը կանգնած սիրտը չի միացնում։ Այն սիրտը մի պահ լռեցնում է։ Բայց ինչո՞ւ լռեցնել սիրտը, որ պիտի խփի։

**2. boat.** Պատկերացրու, որ սիրտը նավակ է, իսկ բջիջները՝ թիավարողներ։ Մեկը ռիթմ է տալիս, մյուսները միասին քաշում են, ու նավակն առաջ է գնում։ Սրտում ռիթմը տալիս է մի փոքրիկ հանգույց, բջիջները միասին սեղմվում են, ու արյունը գնում է ամբողջ մարմնով։

**3. chaos.** Բայց երբեմն այդ ռիթմը խառնվում է։ Ամեն մեկն իր համար է թիավարում, թիակները խփվում են իրար, ու նավակը տեղից չի շարժվում։ Սիրտն էլ է այդպես դողում, բայց արյուն չի մղում։ Մարդը մի քանի վայրկյանում կորցնում է գիտակցությունը։ Էկրանին այդ պահին ուղիղ գիծ չկա. այնտեղ խառը ալիքներ են։

**4. shock.** Հենց այս քաոսի համար է դեֆիբրիլյատորը։ Հոսանքն անցնում է սրտի միջով, ու բոլոր բջիջները միանգամից լռում են։ Ոնց որ մեկը նավակի վրա գոռա՝ «Կանգնե՛ք»։ Այդ լռության մեջ հանգույցը նորից ռիթմ է տալիս, մյուսները միանում են նրան, ու սիրտն ինքն է սկսում խփել։ Միշտ չի ստացվում, բայց հենց սա է նրա գործը։

**5. flat.** Իսկ ուղիղ գծի ժամանակ նավակում ոչ ոք չի թիավարում։ Գոռաս «Կանգնե՛ք», ի՞նչ կփոխվի. նրանք արդեն կանգնած են։ Դրա համար ուղիղ գծին հոսանք չեն տալիս։ Բայց հանձնվել էլ չեն հանձնվում. սեղմում են կրծքավանդակը, ադրենալին են ներարկում ու պատճառն են փնտրում։

**6. survey.** Ամերիկայում 170 ուսանողի ցույց են տվել սրտի երեք ռիթմ ու հարցրել, թե որի դեպքում է հոսանք պետք։ Կեսից ավելին ընտրել է հենց ուղիղ գիծը։ Ու ինչքան շատ էին բժշկական սերիալ նայում, այնքան հաճախ էին այդպես պատասխանում։

**7. street.** Լավն այն է, որ դու ռիթմերը ճանաչելու կարիք չունես։ Փողոցի դեֆիբրիլյատորը բոլորի համար է, Երևանի կենտրոնում էլ կան։ Միացնում ես, ու այն ձայնով ասում է, թե ինչ անես։ Սրտի ռիթմն ինքն է կարդում, ու եթե հոսանք պետք չէ, ուղղակի չի տալիս։

**8. help.** Եթե մարդն ընկել է, չի արձագանքում ու նորմալ չի շնչում, զանգիր 103։ Սեղմիր կրծքավանդակի մեջտեղը՝ ուժեղ ու արագ, վայրկյանում մոտ 2 անգամ։ Մեկին ուղարկիր դեֆիբրիլյատորի հետևից, բայց մի՛ սպասիր դրան։ Ամեն րոպեն թանկ է։

**9. closing.** Դեֆիբրիլյատորը սիրտը չի միացնում։ Այն լռեցնում է քաոսը, որ սիրտն ինքը սկսի։

<!-- script:end -->

## Pictures

One course of rhythm (`courseOf` in Defibrillator3D.tsx: beat, chaos, shock, flat) drives the line on the monitor, the heart with a face, the heart made of cells and its blood, so they cannot contradict each other.
The rowing boat tells the same story: the rowers are the cells, the drummer is the node, the megaphone is the shock.
**Colours:** red = the heart, its cells and its line; gold = the one who gives the rhythm; blue = the shock; green = the public device.

| Beat | Picture |
|---|---|
| hook | A monitor with a flat line, a sleeping heart, two paddles. Shock, and it beats: a clapperboard claps. Then the true version: shock on a flat line, nothing; shock on chaos, silence. A question mark. |
| boat | Four rowers and a drummer on a lake, in one rhythm. Then a heart made of cells: the wave runs from the golden node, the blood moves with each beat. |
| chaos | Everyone rows alone, the oars cross, the boat stands. The cells flicker, the blood stands. A person faints. Two screens: the flat line is crossed out, the wild line is right. |
| shock | Paddles and current through the cells: all go dark. A megaphone shouts, the oars stop; the drummer starts, the rowers join one by one. The heart beats, the paddles leave. |
| flat | The crew sleeps; the shout changes nothing. The paddles are put away. Chest compressions, a syringe, a magnifying glass. |
| survey | 170 people before three lines; more than half jump at the flat one, which then gets a cross. A viewer before a series with the wrong scene. |
| street | A tuff wall with a green cabinet. The device speaks, reads a wild line (the shock lamp lights) and a flat one (it stays off). |
| help | The call to 103, compressions at 110 a minute, someone runs for the device and comes back with it. |
| closing | The first picture: chaos, shock, silence, and the heart beats by itself. |

The number of people who jump (56%) is only a picture of "more than half": the text of the study that was read gives no exact share.

The end card is this Short's own (`three/StudioShortClear.tsx`): in the shared one the brain covers the first letter of the subscribe button. The other Shorts can take it over with one word in studio_index.tsx.

## Not done yet

The voice, the Armenian lint and a native read of the script, the cover, the entries in the plan board and episodes list.

## Questions for Aik

- **DF1:** Who records the voice?
- **DF2:** Keep the survey with the students and the series (about 15 s)?
- **DF3:** A doctor's look at the script before it goes out? It tells people what to do in an emergency.
