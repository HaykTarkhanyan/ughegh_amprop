# Is boredom good for you? (boredom)

Aik, 2026-12-29: "another video idea that I would like you to work on. It's Veritasium had a video about how boredom is good for you. Please make one on about it."

**One idea:** boredom is not a gift, it is a bell: it says "leave this" and does not say where to go. **One extension:** escaping it by swiping can make it worse.
The famous claim (boredom makes you creative) is told fairly and then checked; the check is the turn. Facts, limits and what was left out: FACTS.md.

## Script

<!-- script:start -->

8 beats, 1,791 characters (1,840 with numbers spelled out): ~125 s of speech, ~2:07 with pauses and the end tail (a planning estimate for the TTS voice: whole voiced scripts came within 5%, single beats up to 26% off; a human reading can differ more; the timeline gives the real length).

**1. hook.** Պետք է 15 րոպե մենակ նստես դատարկ սենյակում։ Ո՛չ հեռախոս կա, ո՛չ գիրք։ Միայն մի կոճակ։ Սեղմես՝ հոսանքը կխփի։ Կսեղմե՞ս։

**2. shock.** 42 հոգուց 18-ը սեղմեց, մեկը՝ 190 անգամ։ Իսկ մինչև փորձը բոլորն ասել էին, որ կվճարեն, միայն թե հոսանքը չխփի։ Այդքան դժվար է պարապ նստելը։ Դու էլ կոճակ ունես. վիդեոն ձանձրալի է՝ սահեցնում ես։ Բայց երբեմն հենց դրանից ավելի ես ձանձրանում։

**3. claim.** Մի հայտնի վիդեո ասում է՝ ձանձրանալն օգտակար է, գլխիդ ավելի շատ գաղափար է գալիս։ Մի փորձի ժամանակ մարդիկ 15 րոպե հեռախոսահամարներ էին արտագրում։ Հետո պետք է մտածեին, թե ինչի կարող են պետք գալ երկու սովորական բաժակները։ Ձանձրացածները միջինը 11 գաղափար գտան, մյուսները՝ 7։

**4. repeat.** Գեղեցիկ է, չէ՞։ Բայց շատ չի նշանակում լավ։ Հետո ուրիշ գիտնականներ ստուգեցին հենց գաղափարների որակը։ Մի խումբը նայեց, թե ինչպես են երկու տղամարդ լվացք կախում, մյուսը՝ ֆիլմ ծովի կենդանիների մասին։ Հետո բոլորը մտածեցին, թե ինչի է պետք փետուրը։ Որակի մեջ տարբերություն չգտնվեց։ Հույս մի դիր, որ ձանձրույթը քեզ հանճար կդարձնի։

**5. signal.** Բա ինչի՞ համար է ձանձրույթը։ Շատ գիտնականներ կարծում են, որ սա զանգ է։ Սովն ասում է՝ կեր։ Ձանձրույթն ասում է՝ այստեղ քեզ համար բան չկա, ուրիշ բան գտիր։ Բայց թե ինչ գտնես, չի ասում։ Մեկը վեր է կենում ու գիրք վերցնում, մյուսը սեղմում է հոսանքի կոճակը։

**6. swipe.** Մենք հիմա հեռախոսն ենք վերցնում։ Ուսանողների մեծ մասը կարծում էր, որ եթե վիդեոները կարողանա փոխել, քիչ կձանձրանա։ Բայց փորձի ժամանակ ստացվեց հակառակը. փոխելիս ավելի էին ձանձրանում, քան երբ մինչև վերջ մեկն էին նայում։ Տարբերությունը փոքր էր, իսկ ավելի մեծ տարիքի մարդկանց մոտ չերևաց։

**7. empty.** Իսկ եթե ոչինչ չանե՞ս։ Ուրիշ ուսանողների խնդրեցին պարզապես նստել ու մտածել, երբեմն՝ 20 րոպե։ Մեծ հաճույք չէր։ Բայց ավելի լավ անցավ, քան իրենք էին սպասում, ու լուրեր կարդացողներից վատ չզգացին։

**8. closing.** Երբ նորից ձանձրանաս, մի շտապիր կոճակը սեղմել։ Մի րոպե մտածիր, թե ինչ ես ուզում անել։ Ձանձրույթը զանգ է, իսկ դուռը դու ես բացում։

<!-- script:end -->

## Pictures

A squared notebook page and a blue ballpoint, as people draw in a dull lesson. Every line trembles (one displacement filter, four seeds, 7.5 pictures a second). A new beat pulls the page up like a swipe
in a feed. The doodles at the foot of the page grow in number while a beat lasts. All in `render/src/three/Boredom.tsx`; the look is for this Short only.
**Colours:** blue = the pen, red = the button and what it does, grey scribble = boredom (it has half-closed eyes), yellow = ideas and the open door.

| Beat | Picture |
|---|---|
| hook | The room, the man, the wire from the button to his leg; phone and book crossed out; what he imagines; his hand goes out. |
| shock | 42 men, 18 turn red; the one with 190; coins against the shock; the scribble sits on his head; the phone, and the scribble that grows with every swipe. |
| claim | A drawn video named Veritasium; phone numbers copied; two cups and four uses; 11 bulbs and 7. |
| repeat | A magnifier over the bulbs; the laundry film and the sea film; a feather and four uses; two level bars, 2,9 and 2,8; the scholar's cap falls. |
| signal | Inside the head the scribble rings a bell; hunger points to a plate, boredom to a question mark; one takes a book, one presses the button. |
| swipe | What students expected; two phones, one switching, one to the end; 3,7 and 3,3 of 7; an older man: no difference. |
| empty | The room without a button; a paper boat, and the storm he had expected; next to him a man with the news, the same face. |
| closing | The hand goes back; three things he would like to do; the scribble at the doorbell; he opens the door. |

The captions stand 60 px lower than usual (`capTop: 1380`, two lines end near y 1570), as Aik asked for the year theme; the setting is this Short's own, the others keep 1320.
The end card is the one of `defibrillator`, where the brain does not touch the button's text; the scene moves up to make room for it.

## Not done yet

The voice (the usual one, on Aik's laptop), the Armenian lint and a native read of the script, the cover, the entries in the plan board and episodes list.

## Questions for Aik

- **BR1:** The verdict goes against the Veritasium title: keep it so direct («Հույս մի դիր, որ ձանձրույթը քեզ հանճար կդարձնի»)? Pick: keep it, the 2023 result supports it.
- **BR2:** Veritasium is named only on screen, the voice says «մի հայտնի վիդեո». Should the voice name it too? Pick: only on screen.
